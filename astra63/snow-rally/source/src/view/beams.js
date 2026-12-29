import * as T from '../../lib/three.module.js';

// Integrate the low beams through the air in the car's own frame. Enter
// through the near face of a box. Opaque wheels, bonnet and scenery
// already in the depth buffer occlude the light.
export function beams(world,car) {
    if (world.settings.quality===0 || world.stage.id===0) return ()=>{};
    const eye=new T.Vector3();
    const material=new T.ShaderMaterial({
        uniforms:{eye:{value:eye},mist:{value:world.stage.id===2?.077:.027}},
        vertexShader:`
            varying vec3 local;
            void main(){
                local=position;
                gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
            }`,
        fragmentShader:`
            uniform vec3 eye;
            uniform float mist;
            varying vec3 local;
            void main() {
                vec3 ray=normalize(local-eye);
                vec3 far=vec3(3.55,1.30,9.)*sign(ray);
                vec3 span=(far-local)/(ray+vec3(.000001));
                float stepSize=min(span.x,min(span.y,span.z))*.1;
                float sum=0.;
                for(int i=0;i<10;i++) {
                    vec3 p=local+ray*stepSize*(float(i)+.5);
                    float d=9.-p.z;
                    vec2 q=vec2(abs(p.x)-.59,p.y+d*.028)/vec2(.21+.175*d,.104+.061*d);
                    sum+=pow(max(0.,1.-dot(q,q)),2.)*smoothstep(.0,.48,d)*(1.-smoothstep(3.,18.,d))/(1.+.39*d);
                }
                gl_FragColor=vec4(1.,.839,.55,clamp(sum*stepSize*mist,0.,.31));
                #include <colorspace_fragment>
            }`,
        transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    });
    const volume=new T.Mesh(new T.BoxGeometry(7.1,2.60,18),material);
    volume.name='Headlights in flurries';
    volume.position.set(0,.625,-11.06);
    volume.renderOrder=10;
    volume.onBeforeRender=(renderer,scene,camera)=>{
        eye.copy(camera.position);
        volume.worldToLocal(eye);
    };
    car.root.add(volume);
    return display=>{volume.visible=!display;};
}
