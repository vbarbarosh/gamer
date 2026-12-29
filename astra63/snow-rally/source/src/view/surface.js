import * as T from '../../lib/three.module.js';

// Each vertex carries road distance and lateral offset, independent of the
// world position. Pressed wheel lines turn with the road. Loose snow and
// rock detail stay in world space, avoiding stretching at the hairpins.
const varyings=`
    varying vec4 vLane;
    varying vec3 vCrust;
    varying vec3 vGround;
`;

const relief=`
    uniform sampler2D snowMap;
    uniform vec4 headlights;
    uniform vec4 fleet[6];
    uniform sampler2D imprints;
    uniform float home;
    uniform float strength;
    const vec3 blue=vec3(.39,.46,.58);
    float band(float a,float b,float x) {return 1.-smoothstep(a,b,x);}

    // Unploughed ridges accumulate along the sides of each pass.
    // Return the compression, raised edge and its cross slope.
    vec3 grooves(float axis,float side,float halfWidth,float fade,float jitter) {
        float centre=abs(axis)-.764;
        float dx=abs(centre);
        float w=halfWidth+jitter;
        float low=band(w*.48,w+.038+fade*.036,dx);
        float high=band(.014,.073+jitter*.5,abs(dx-w-.048));
        float dir=sign(centre*axis);
        return vec3(low,high,dir*(low*band(.0,w,abs(dx-w))-.48*high))*side;
    }
`;

const colour=`
    float d=vLane.x;
    float s=vLane.y;
    float w=vLane.z;
    float frost=vLane.w;
    float ambient=vCrust.x;
    float pathAngle=vCrust.y;
    float slope=vCrust.z;
    vec2 p=vGround.xz;
    float fade=smoothstep(18.,77.,length(vViewPosition));
    vec4 flakes=texture2D(snowMap,p*.85);
    vec4 broken=texture2D(snowMap,vec2(d*.375,s*.135));
    vec4 fleck=texture2D(snowMap,p*.202);
    vec4 field=texture2D(snowMap,p*.053);
    vec4 streak=texture2D(snowMap,vec2(.21*d,s*.011));
    float lumpy=(field.b-.5)*.8+(fleck.b-.5)*.66+(flakes.b-.5)*.39;
    float shoulder=smoothstep(w-.95,w+.27,abs(d)+lumpy*.67);
    float worn=1.-smoothstep(w-2.36,w-.12,abs(d)+.78*lumpy);
    float ice=frost*(1.-shoulder)*clamp(.65+2.*(field.b-.39)+.31*(fleck.b-.5),0.,1.);
    float sweep=.29*sin(.038*s+.063*sin(s*.043))+.14*cos(s*.11)+.34*(streak.b-.5);
    float rough=(broken.b-.5)*.081+(flakes.b-.5)*.033;
    float axis=d-sweep+rough;
    vec3 rut=grooves(axis-2.05,1.,.139,fade,rough)+
             grooves(axis+2.05+.19*sin(s*.042),.94,.137,fade,rough*.72);
    rut+=grooves(axis-.43*cos(.056*s+1.),.56,.116,fade,rough);
    rut+=grooves(axis+1.23*sin(.012*s)-1.9*sin(.032*s+2.),.38,.115,fade,rough);
    float nearWheel=band(64.,80.,s-home)*smoothstep(-39.,-25.,s-home)*band(10.,11.5,abs(d));
    vec2 printUV=vec2(d/24.+.5,s/128.);
    float packedSnow=texture2D(imprints,printUV).r*nearWheel;
    float groove=texture2D(imprints,printUV+vec2(.0026,0.)).r-texture2D(imprints,printUV-vec2(.0026,0.)).r;
    float press=clamp(rut.x+packedSnow*.92,0.,1.)*(1.-fade*.45);
    float edge=clamp(rut.y,0.,1.)*(1.-fade);
    float streaks=texture2D(snowMap,vec2(d*1.6,s*.023)).b-.47;
    float rubble=(.6-broken.b)*(.64+.36*streak.g);
    vec3 soft=vec3(.946,.962,.99)*(1.02+lumpy*.24);
    vec3 hard=mix(vec3(.66,.695,.76),vec3(.44,.486,.565),streak.b);
    hard*=1.+streaks*.32+(fleck.b-.5)*.28+(flakes.a-.5)*.135;
    vec3 track=mix(hard,vec3(.26,.32,.412)+.16*field.b,ice*.85);
    track=mix(track,vec3(.124,.163,.216)*(1.+.65*broken.b),press*.77);
    track+=vec3(.28,.29,.315)*edge+vec3(.11)*rubble;
    float pass=clamp(.3+worn*.72+(streak.b-.5)*.56,0.,1.)*(1.-shoulder);
    vec3 base=mix(soft,track,pass);
    float cliff=smoothstep(.35,.76,slope+.77*lumpy)*(1.-pass);
    base=mix(base,vec3(.08,.091,.114)*(.62+field.b+flakes.b*.26),cliff*.9);
    base=mix(base,base*vec3(.39,.46,.54),packedSnow*.94);
    // A soft underbody occlusion with four smaller contact shadows, also
    // present when the directional shadow map is disabled.
    float occlusion=0.;
    for (int i=0;i<6;i++) {
        vec4 f=fleet[i];
        vec2 delta=vLane.xy-f.xy;
        if (dot(delta,delta)<14.) {
            vec2 local=abs(vec2(dot(f.zw,vec2(delta.x,-delta.y)),dot(f.wz,delta)));
            vec2 edge=max(local-vec2(.69,1.58),vec2(0.));
            float cloud=exp(-dot(edge,edge)*2.12);
            vec2 treadContact=(local-vec2(.765,1.24))*vec2(4.4,2.4);
            occlusion=max(occlusion,cloud*.81+.18*exp(-dot(treadContact,treadContact)));
        }
    }
    diffuseColor.rgb=base*mix(blue,vec3(1.),ambient)*mix(vec3(1.),vec3(.035,.058,.094),occlusion);
    // Two low lamps illuminate actual geometry, including the snowbank.
    vec2 toLight=p-headlights.xy;
    float F=dot(toLight,headlights.zw);
    float L=dot(toLight,vec2(-headlights.w,headlights.z));
    float head=band(.25,1.,abs(abs(L)-.72)/max(.21,1.+F*.215))*
        smoothstep(.2,3.,F)*band(5.,33.,F);
    totalEmissiveRadiance+=vec3(1.,.86,.64)*head*strength*sqrt(max(base,vec3(.01)));
`;

const sculpt=`
    vec2 noise1=(flakes.rg-.5)*.112+(fleck.rg-.5)*.19+(field.rg-.5)*.1;
    vec2 right=vec2(cos(pathAngle),sin(pathAngle));
    float cut=rut.z*.245*(1.-fade)+.065*streaks+groove*.18*nearWheel;
    vec2 micro=noise1*mix(1.,.4,ice)*(1.15-.32*pass)+right*cut;
    vec3 N=mat3(viewMatrix)*vec3(micro.x,0.,micro.y);
    normal=normalize(normal+N);
`;

export function powder(world) {
    const m=new T.MeshStandardMaterial({roughness:.8,metalness:.012});
    world.lampDirection=new T.Vector4(0,0,0,-1);
    world.lampPower={value:0};
    m.onBeforeCompile=shader=>{
        shader.uniforms.snowMap={value:world.snow};
        shader.uniforms.headlights={value:world.lampDirection};
        shader.uniforms.strength=world.lampPower;
        shader.uniforms.fleet={value:world.marks.shadows};
        shader.uniforms.imprints={value:world.marks.map};
        shader.uniforms.home=world.marks.root;
        shader.vertexShader=varyings+'attribute vec4 lane;\nattribute vec3 crust;\n'+
            shader.vertexShader.replace('#include <begin_vertex>',`
                #include <begin_vertex>
                vLane=lane;
                vCrust=crust;
                vGround=position;
            `);
        shader.fragmentShader=varyings+relief+shader.fragmentShader
            .replace('#include <map_fragment>',colour)
            .replace('#include <roughnessmap_fragment>',`
                float roughnessFactor=mix(.92,.56,pass)-.157*press-.31*ice+.15*lumpy;
                roughnessFactor=clamp(roughnessFactor,.176,.95);
            `)
            .replace('#include <normal_fragment_maps>',sculpt)
            .replace('#include <opaque_fragment>',`
                outgoingLight*=1.-.39*occlusion;
                vec3 burn=max(outgoingLight-vec3(.62),vec3(0.));
                outgoingLight-=burn*burn/(burn+vec3(.38));
                #include <opaque_fragment>
            `);
    };
    return m;
}
