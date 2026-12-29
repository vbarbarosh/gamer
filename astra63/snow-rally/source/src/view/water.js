import * as T from '../../lib/three.module.js';
import {nearby} from '../core/course.js';
import {geometry} from './assets.js';

// The two high bridges outside the lake basin have separate meltwater
// channels. Their ice lines must stay below the deck, even on a descent.
export function basins(track) {
    const [a,b]=track.stage.lake;
    const lakes=[{a:a-50,b:b+50,h:track.water}];
    for (const [from,to] of track.stage.bridges) {
        if (from>=a && to<=b) continue;
        const level=nearby(track,(to+from)*.5).y-(track.stage.id===1?10:7);
        lakes.push({a:from-55,b:to+55,h:level});
    }
    for (const lake of lakes) Object.assign(lake,{p:[],tri:[]});
    for (const r of track.rows) r.pool=lakes.find(lake=>r.s>=lake.a && r.s<=lake.b);
    return lakes;
}

export function iceTile(row,x,z,step,dist) {
    const pool=row.pool;
    if (!pool || dist>164 || row.y<pool.h+.5) return;
    const {p,tri,h}=pool,a=step*.5,n=p.length/3;
    p.push(x-a,h,z-a,x-a,h,z+a,x+a,h,z+a,x+a,h,z-a);
    tri.push(n,n+1,n+2,n,n+2,n+3);
}

// Project the view reflected in the horizontal ice plane. Give the
// projection an oblique near face to clip geometry under that plane.
function mirrorView(camera,mirror,level) {
    mirror.position.copy(camera.position);
    mirror.position.y=2*level-camera.position.y;
    const target=camera.getWorldDirection(new T.Vector3());
    target.y=-target.y;
    target.add(mirror.position);
    mirror.up.set(0,1,0).applyQuaternion(camera.quaternion);
    mirror.up.set(-mirror.up.x,mirror.up.y,-mirror.up.z);
    mirror.lookAt(target);
    mirror.updateMatrixWorld();
    mirror.near=camera.near;
    mirror.far=camera.far;
    mirror.projectionMatrix.copy(camera.projectionMatrix);
    const plane=new T.Plane(new T.Vector3(0,1,0),-level-.015);
    plane.applyMatrix4(mirror.matrixWorldInverse);
    const clip=new T.Vector4(...plane.normal.toArray(),plane.constant);
    const m=mirror.projectionMatrix.elements;
    const far=new T.Vector4((Math.sign(clip.x)+m[8])/m[0],(Math.sign(clip.y)+m[9])/m[5],-1,(1+m[10])/m[14]);
    clip.multiplyScalar(2/clip.dot(far));
    m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w;
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
}

export function ice(world,lakes) {
    const {scene,renderer,settings,theme}=world;
    const capture=new T.WebGLRenderTarget(624,352,{depthBuffer:true});
    const mirror=new T.PerspectiveCamera();
    const matrix=new T.Matrix4(),valid={value:0};
    const ice=new T.ShaderMaterial({
        uniforms:{
            reflection:{value:capture.texture},projection:{value:matrix},activeMirror:valid,
            frosted:{value:world.snow},mist:{value:new T.Color(theme.fog)},sunDir:{value:world.sun},
            beam:{value:new T.Color(theme.sun)},
        },
        vertexShader:`
            varying vec3 vPlace;
            varying vec4 vGlass;
            uniform mat4 projection;
            void main() {
                vPlace=position;
                vGlass=projection*vec4(position,1.);
                gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
            }`,
        fragmentShader:`
            uniform sampler2D reflection,frosted;
            uniform vec3 mist,sunDir,beam;
            uniform float activeMirror;
            varying vec3 vPlace;
            varying vec4 vGlass;
            void main(){
                vec3 ray=vPlace-cameraPosition;
                vec3 view=normalize(ray);
                vec2 q=vPlace.xz;
                vec4 rough=texture2D(frosted,q*.025);
                vec4 bits=texture2D(frosted,q*.139);
                vec4 broad=texture2D(frosted,q*.009);
                vec3 n=normalize(vec3((rough.r-.5)*.043,1.,(bits.g-.5)*.038));
                vec3 sheen=reflect(view,n);
                float low=pow(1.-clamp(-dot(view,n),0.,1.),4.);
                float powder=smoothstep(.57,.74,.55*broad.b+.33*rough.b+.12*bits.b);
                float streak=abs(texture2D(frosted,q*vec2(.064,.002)).b-.51);
                float vein=(1.-smoothstep(.0,.022,streak))*.14;
                vec3 base=mix(vec3(.048,.116,.16),vec3(.11,.205,.28),rough.b)+vein;
                vec3 env=mix(mist,vec3(.14,.28,.45),clamp(sheen.y*3.,0.,1.));
                if (activeMirror>.5) {
                    vec2 uv=vGlass.xy/(2.*max(.0001,vGlass.w))+.5;
                    uv+=.003*(rough.rg-.5)+.0018*(bits.rg-.5);
                    float cut=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
                    vec3 image=texture2D(reflection,uv).rgb;
                    env=mix(env,image,smoothstep(.001,.036,cut));
                }
                vec3 colour=mix(base,env,.34+low*.54);
                colour+=beam*(1.-powder)*1.3*pow(max(.0,dot(sheen,sunDir)),220.);
                colour=mix(colour,mist*(.93+.26*rough.b),powder*.88);
                colour=mix(colour,mist,smoothstep(45.,232.,length(ray))*.88);
                gl_FragColor=vec4(colour,1.);
                #include <colorspace_fragment>
            }`,
    });
    for (const lake of lakes) {
        const mesh=lake.mesh=new T.Mesh(geometry(lake.p,lake.tri),ice);
        mesh.name='Frozen water';
        scene.add(mesh);
        delete lake.p;delete lake.tri;
    }
    let previous=null,interval=0;
    function frame(s,dt) {
        const current=lakes.find(l=>s>l.a-170 && s<l.b+65);
        for (const l of lakes) l.mesh.visible=l===current;
        if (!current || !settings.reflections || world.camera.position.y<=current.h) {
            valid.value=0;
            return;
        }
        interval+=dt;
        if (current===previous && dt>0 && interval<.034 && valid.value) return;
        interval=0;
        previous=current;
        const {camera}=world;
        mirrorView(camera,mirror,current.h);
        matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
        const old=renderer.getRenderTarget(),shadows=renderer.shadowMap.autoUpdate;
        current.mesh.visible=false;
        try {
            renderer.shadowMap.autoUpdate=false;
            renderer.setRenderTarget(capture);
            renderer.render(scene,mirror);
        } finally {
            renderer.setRenderTarget(old);
            renderer.shadowMap.autoUpdate=shadows;
            current.mesh.visible=true;
        }
        valid.value=1;
    }
    return {frame,dispose:()=>capture.dispose()};
}
