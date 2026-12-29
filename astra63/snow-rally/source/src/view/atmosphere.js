import * as T from '../../lib/three.module.js';
import {TAU,fbm,noise,random,mix,smooth,clamp} from '../core/math.js';
import {geometry} from './assets.js';

const SKY = [
    {fog:0xc2ccdb, low:0xf8e8d5, high:0x4272a9, sun:0xffe6c1, top:0xc3dcff,bounce:0x9ca7c5,sky:1.55,direct:4.15,fill:.78,density:.0037},
    {fog:0xb8c3ce, low:0xd9e4ed, high:0x586982, sun:0xfff0de, top:0xe1ecfc,bounce:0x9aa7bf,sky:1.7,direct:2.35,fill:.56,density:.0052},
    {fog:0x8e92b5, low:0xfba583, high:0x243766, sun:0xffbc85, top:0xa7bef3,bounce:0x787c9d,sky:1.12,direct:3.41,fill:.35,density:.004},
];

function dome(world) {
    const {sun,theme,snow,stage}=world;
    const shader=new T.ShaderMaterial({
        uniforms:{
            light:{value:sun},lower:{value:new T.Color(theme.low)},upper:{value:new T.Color(theme.high)},
            mist:{value:new T.Color(theme.fog)},tex:{value:snow},weather:{value:stage.id},clock:{value:0},
        },
        side:T.BackSide,depthWrite:false,depthTest:false,
        vertexShader:`
            varying vec3 ray;
            void main(){
                ray=position;
                gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
            }`,
        fragmentShader:`
            varying vec3 ray;
            uniform vec3 light,upper,lower,mist;
            uniform float clock,weather;
            uniform sampler2D tex;
            float layer(vec2 p){return texture2D(tex,p).b;}
            void main(){
                vec3 r=normalize(ray);
                float y=max(.0,r.y);
                float a=length(r-light);
                float sunGlow=exp(-a*3.4);
                vec3 col=mix(lower,upper,1.-exp(-y*3.36));
                vec2 p=r.xz/(y+.07)*.095;
                p.x+=clock*.00087;
                float n=layer(p)*.54+layer(p*2.35)*.27+layer(p*5.1)*.14+layer(p*10.4)*.05;
                float v=smoothstep(.43,.69,n+(weather==1.?.16:0.));
                vec3 dawn=mix(mist,vec3(1.,.945,.84),.5+sunGlow*.48);
                if(weather==2.) dawn=mix(mist,vec3(1.,.43,.25),.32+sunGlow);
                col=mix(col,dawn*(1.15-.54*n),v*.8);
                col+=vec3(1.,.73,.46)*sunGlow*(weather==1.?.2:.58);
                col+=vec3(1.,.89,.63)*(pow(max(0.,dot(r,light)),175.)*.75+(1.-smoothstep(.018,.028,a))*1.6);
                col=mix(mist,col,smoothstep(-.072,.047,y+.02));
                gl_FragColor=vec4(col,1.);
                #include <colorspace_fragment>
            }`,
    });
    const mesh=new T.Mesh(new T.SphereGeometry(1600,48,20),shader);
    mesh.renderOrder=-300;
    return mesh;
}

// Ridges in world space. Tall crags interrupt the horizon above lower
// slopes, with wind-blown snow accumulating on upward-facing surfaces.
function mountains(world) {
    const {sun,stage,theme}=world,seed=stage.seed;
    const rng=random(seed+98), n=810, m=72, vertices=[],tri=[];
    const peaks=[];
    for (let i=0;i<34;i++) {
        const a=i/34*TAU+(rng()-.5)*.24;
        peaks.push({a,pow:.58+.52*rng(),radius:570+rng()*790,slope:1.05+rng()*.52});
    }
    for (let i=0;i<=n;i++) {
        const a=i/n*TAU,ca=Math.cos(a),sa=Math.sin(a);
        for (let j=0;j<=m;j++) {
            const d=226+20*j;
            const x=d*sa,z=-d*ca;
            let peak=0;
            const vein=fbm(x*.0033+seed,z*.0036,4);
            for (const p of peaks) {
                const f=Math.cos(a-p.a);
                if (f<.62) continue;
                const r=Math.sqrt(d*d+p.radius*p.radius-2*d*p.radius*f);
                peak=Math.max(peak,p.radius*(.191*p.pow+.071)-r*.71*p.slope);
            }
            const striation=Math.abs(fbm(200+seed+x*.012,z*.009,4));
            const face=1-Math.abs(vein)*.72;
            const low=83+fbm(x*.005,z*.008,3)*105;
            const y=-64+smooth(210,534,d)*(.75*low+(peak+.043*d)*face+vein*31-striation*43);
            vertices.push(x,y,z);
            if(i && j) {
                const k=i*(m+1)+j;
                tri.push(k-m-2,k-m-1,k,k-m-2,k,k-1);
            }
        }
    }
    const geo=geometry(vertices,tri);
    const normals=geo.getAttribute('normal'),colours=[];
    const haze=new T.Color(theme.fog),shade=new T.Color(0x7889a7),faceLit=new T.Color(0xffead5);
    const colour=new T.Color(),stone=new T.Color();
    for(let i=0;i<normals.count;i++){
        const j=i*3,x=vertices[j],y=vertices[j+1],z=vertices[j+2];
        const turn=normals.getY(i)<0?-1:1;
        const nx=normals.getX(i)*turn, ny=normals.getY(i)*turn,nz=normals.getZ(i)*turn;
        const lit=clamp((nx*sun.x+ny*sun.y+nz*sun.z)*1.2+.22,0,1);
        const snow=smooth(.41,.82,ny+fbm(x*.031,z*.037,4)*.68+smooth(40,188,y)*.22-.19);
        const iceline=smooth(7,135,y+60*fbm(x*.018,z*.018,3));
        colour.copy(shade).lerp(faceLit,lit*.95);
        stone.set(0x24334d).lerp(new T.Color(0x695f61),lit);
        colour.lerp(stone,1-snow*iceline);
        if(stage.id===2) colour.multiply(new T.Color(0xb3a7bc));
        const scatter=clamp(.24+.00026*Math.hypot(x,z)+.39*(1-iceline),.25,.84);
        colour.lerp(haze,scatter*.79);
        colours.push(colour.r,colour.g,colour.b);
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colours,3));
    const material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false});
    material.onBeforeCompile=shader=>{
        shader.uniforms.stoneMap={value:world.snow};
        shader.vertexShader='varying vec3 vCrag;\n'+shader.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\n vCrag=position;');
        shader.fragmentShader='varying vec3 vCrag; uniform sampler2D stoneMap;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
            #include <color_fragment>
            vec2 uvRock=vec2(vCrag.x+vCrag.z*.63+vCrag.y*.23,vCrag.y*.73+vCrag.z*.34);
            vec4 fleck=texture2D(stoneMap,uvRock*.0092);
            float top=smoothstep(0.,180.,vCrag.y);
            diffuseColor.rgb*=1.+((fleck.r-fleck.g)*.43+(fleck.b-.51)*.49)*top;
        `);
    };
    const mountain=new T.Mesh(geo,material);
    mountain.renderOrder=-200;
    return mountain;
}

export function atmosphere(world) {
    const {scene,stage,settings}=world;
    const theme=world.theme=SKY[stage.id];
    const sun=world.sun=new T.Vector3(...stage.sun).normalize();
    const mist=new T.Color(theme.fog);
    scene.background=mist;
    scene.fog=new T.FogExp2(mist,theme.density);
    const sky=dome(world),mountain=mountains(world);
    const hemi=new T.HemisphereLight(theme.top,theme.bounce,theme.sky);
    const light=new T.DirectionalLight(theme.sun,theme.direct);
    const rebound=new T.DirectionalLight(0xc0d8ff,theme.fill);
    rebound.position.set(-5,9,4);
    light.castShadow=settings.shadows;
    light.shadow.mapSize.setScalar(settings.shadowSize);
    light.shadow.normalBias=.035;
    light.shadow.bias=-.00032;
    light.shadow.radius=2;
    const s=light.shadow.camera;
    Object.assign(s,{left:-38,right:38,top:26,bottom:-26,near:.5,far:240});
    s.updateProjectionMatrix();
    scene.add(sky,mountain,hemi,light,light.target,rebound);
    world.directional=light;
    return function paint(camera,dt,follow) {
        sky.position.copy(camera.position);
        sky.material.uniforms.clock.value+=dt;
        mountain.position.copy(camera.position).multiplyScalar(.935);
        mountain.position.y=camera.position.y-2;
        const f=light.target.position;
        f.copy(follow);
        f.x=Math.round(f.x*20)/20;f.z=Math.round(f.z*20)/20;
        light.position.copy(f).addScaledVector(sun,118);
    };
}
