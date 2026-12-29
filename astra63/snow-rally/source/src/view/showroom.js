import * as T from '../../lib/three.module.js';

// Frame the car inside the open area of the start screen. The illustrated
// bounds taper above the waist and across the end caps. Refit during
// the slow camera orbit as well as after an orientation change.
const hull=[];
for (const side of [-1,1]) {
    for (const [x,y,z] of [[.85,.16,-2.14],[.92,.76,-1.92],[.71,1.52,-.65],
        [.77,1.53,1.93],[.91,1.48,2.1],[.93,.11,2.06],[.96,.04,-1.27],[.96,.04,1.29]])
        hull.push(new T.Vector3(x*side,y,z));
}
const p=new T.Vector3();
export function frameCar(camera,car,portrait) {
    camera.updateMatrixWorld();
    car.updateWorldMatrix(true,false);
    let xmin=1e3,xmax=-1e3,ymin=1e3,ymax=-1e3;
    for (const spot of hull) {
        p.copy(spot).applyMatrix4(car.matrixWorld).project(camera);
        xmin=Math.min(xmin,p.x);xmax=Math.max(xmax,p.x);
        ymin=Math.min(ymin,p.y);ymax=Math.max(ymax,p.y);
    }
    const compact=innerHeight<=620;
    const narrow=innerWidth<1030 && !portrait;
    const left=portrait?-.85:compact && narrow?.014:narrow?-.011:-.158;
    const right=portrait?.85:.912;
    const mid=portrait?.35:compact?-.025:-.104;
    const height=portrait?.50:compact?.74:.858;
    const zoom=Math.min((right-left)/(xmax-xmin),height/(ymax-ymin));
    const a=camera.projectionMatrix.elements;
    a[0]*=zoom;a[5]*=zoom;
    a[8]=(xmin+xmax)*zoom*.5-(left+right)*.5;
    a[9]=(ymin+ymax)*zoom*.5-mid;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
