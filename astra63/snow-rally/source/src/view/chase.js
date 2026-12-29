import {sample} from '../core/course.js';
import {clamp} from '../core/math.js';

// Keep the sight line from the snowbank to the rear window inside the
// roadway on a drift. Use the actual curved corridor, not just its tangent.
export function chaseSide(track,s,center,eye,distance) {
    const row={};
    for (const t of [1,.68,.44]) {
        const x=center.x+(eye.x-center.x)*t,z=center.z+(eye.z-center.z)*t;
        let station=s-distance*t;
        for (let i=0;i<2;i++) {
            sample(track,station,row);
            station+=(x-row.x)*Math.sin(row.a)-(z-row.z)*Math.cos(row.a);
        }
        sample(track,station,row);
        const cx=Math.cos(row.a),cz=Math.sin(row.a);
        const d=(x-row.x)*cx+(z-row.z)*cz;
        const low=-Math.min(row.left-.58,row.width+.68);
        const high=Math.min(row.right-.58,row.width+.68);
        const shift=(clamp(d,low,high)-d)/t;
        eye.x+=cx*shift;
        eye.z+=cz*shift;
    }
}
