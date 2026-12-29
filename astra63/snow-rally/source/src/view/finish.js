import * as T from '../../lib/three.module.js';

// All HUD text is drawn later. The blur follows the apparent motion of
// the road and stays clear of the player's vehicle and the visual centre.
export function finishPass(world) {
    const {settings,renderer,camera,scene,sun,stage}=world;
    if (settings.quality===0) return {paint:()=>renderer.render(scene,camera),dispose(){}};
    const target=new T.WebGLRenderTarget(1,1,{
        type:T.UnsignedByteType,colorSpace:T.SRGBColorSpace,
        samples:settings.quality===2?4:2,depthBuffer:true,stencilBuffer:false,
        minFilter:T.LinearFilter,magFilter:T.LinearFilter,
    });
    target.texture.name='Snow Rally scenery';
    const uniforms={
        frame:{value:target.texture},stretch:{value:0},ratio:{value:1},axis:{value:new T.Vector2()},
        sun:{value:new T.Vector3()},light:{value:new T.Color(stage.id===2?0xff9764:0xffe6c1)},
        sunPower:{value:[.19,.025,.22][stage.id]},cockpit:{value:0},
    };
    const effect=new T.ShaderMaterial({
        uniforms,depthTest:false,depthWrite:false,toneMapped:false,
        vertexShader:`
            varying vec2 where;
            void main(){
                where=uv;
                gl_Position=vec4(position.xy,0.,1.);
            }`,
        fragmentShader:`
            varying vec2 where;
            uniform sampler2D frame;
            uniform vec2 axis;
            uniform vec3 light,sun;
            uniform float stretch,ratio,sunPower,cockpit;
            void main(){
                vec2 scale=vec2(ratio,1.);
                vec2 dir=where-axis;
                vec2 framePos=dir*scale;
                float laterals=smoothstep(.22,.62,abs(framePos.x));
                float underfoot=smoothstep(.43,.64,-framePos.y);
                float rate=stretch*max(laterals,underfoot)*(.36+.64*smoothstep(-.1,.38,-dir.y));
                rate*=1.-cockpit*(1.-smoothstep(.085,.20,where.y));
                vec3 rgb=texture2D(frame,where).rgb;
                if (rate>.0001) {
                    vec2 path=dir*rate;
                    vec3 trail=vec3(0.);
                    for (int i=1;i<=5;i++) {
                        float t=float(i)*.19;
                        vec2 v=path*t;
                        trail+=texture2D(frame,where-v).rgb+texture2D(frame,where+v).rgb;
                    }
                    rgb=.1666667*rgb+.08333333*trail;
                }
                float luma=dot(rgb,vec3(.2126,.7152,.0722));
                vec2 dist=(sun.xy-where)*scale;
                float haze=sunPower*sun.z*exp(-3.2*length(dist))*(.48+.52*luma);
                vec3 shade=mix(vec3(.989,.992,1.04),vec3(1.026,1.004,.978),smoothstep(.19,.84,luma));
                rgb*=shade;
                rgb=mix(vec3(luma),rgb,1.034);
                rgb+=haze*light*(1.-rgb);
                vec2 edge=where-.5;
                rgb*=1.-smoothstep(.14,.55,dot(edge,edge))*.157;
                gl_FragColor=vec4(rgb,1.);
                #include <colorspace_fragment>
            }`,
    });
    const pass=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
    const quad=new T.Mesh(new T.PlaneGeometry(2,2),effect);
    quad.frustumCulled=false;
    pass.add(quad);
    const size=new T.Vector2(),pos=new T.Vector3();
    function paint(speed,mode) {
        renderer.getDrawingBufferSize(size);
        target.setSize(size.x,size.y);
        uniforms.ratio.value=camera.aspect;
        uniforms.stretch.value=settings.motion?Math.max(0,Math.min(.039,(speed-13)*.00146)):0;
        uniforms.cockpit.value=mode===2?1:0;
        uniforms.axis.value.set(.5-.5*camera.projectionMatrix.elements[8],.637-.5*camera.projectionMatrix.elements[9]);
        const ahead=-pos.copy(sun).transformDirection(camera.matrixWorldInverse).z;
        pos.copy(camera.position).addScaledVector(sun,800).project(camera);
        uniforms.sun.value.set(.5*pos.x+.5,.5*pos.y+.5,Math.min(1,Math.max(0,ahead*2)));
        const old=renderer.getRenderTarget();
        renderer.setRenderTarget(target);
        renderer.render(scene,camera);
        renderer.setRenderTarget(old);
        renderer.render(pass,lens);
    }
    function dispose() {
        quad.geometry.dispose();
        effect.dispose();
        target.dispose();
    }
    return {paint,dispose};
}
