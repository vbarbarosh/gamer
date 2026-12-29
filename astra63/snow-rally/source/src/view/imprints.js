import * as T from '../../lib/three.module.js';
import {TRACK,WHEEL_BASE} from '../core/vehicle.js';
import {nearby} from '../core/course.js';

// The moving window is represented in distance along the road, not camera
// space. Front and rear contact patches can take different paths in a slide.
// 16 samples/m, with one texel of soft edge on each side of the tread.
const NX=384, NY=2048, PPM=16;
export function imprints(world) {
    const {track}=world, stamps=new Uint8Array(NX*NY);
    const map=new T.DataTexture(stamps,NX,NY,T.RedFormat);
    map.magFilter=map.minFilter=T.LinearFilter;
    map.wrapT=T.RepeatWrapping;
    map.needsUpdate=true;
    const shadows=Array.from({length:6},()=>new T.Vector4(-10000,0,1,0));
    const previous=Array.from({length:24},()=>({x:0,y:0,valid:false}));
    let start=null,dirty=false;
    const mark=world.marks={map,shadows,root:{value:0}};
    function clear(row) {
        const a=(row & (NY-1))*NX;
        stamps.fill(0,a,a+NX);
        dirty=true;
    }
    function stamp(x,y,dark) {
        const u=Math.floor(x),v=Math.floor(y);
        for (let j=v-2;j<=v+2;j++) {
            const base=(j&(NY-1))*NX;
            const dy=(j+.5-y)**2;
            for (let i=u-2;i<=u+2;i++) {
                const f=(i+.5-x)**2+dy;
                if (f>=5.2) continue;
                const ink=dark*Math.min(1,(5.2-f)*.32);
                if (ink>stamps[base+i]) stamps[base+i]=ink;
            }
        }
        dirty=true;
    }
    function update(race) {
        const s=race.cars[0].s;
        mark.root.value=s;
        const low=Math.floor((s-42)*PPM);
        if (start===null || Math.abs(low-start)>=NY) {
            stamps.fill(0);
            start=low;
            dirty=true;
        }
        while(start<low) clear(start++);
        while(start>low) clear(--start);
        for (const c of race.cars) {
            const cs=Math.cos(c.yaw),sn=Math.sin(c.yaw);
            shadows[c.id].set(c.d,c.s,cs,sn);
            const row=nearby(track,c.s);
            const valid=c.s>s-39 && c.s<s+80 && c.heave<.19;
            for (let i=0;i<4;i++) {
                const prev=previous[c.id*4+i];
                if (!valid) {prev.valid=false;continue;}
                const fore=WHEEL_BASE*(i<2?.5:-.5),side=TRACK*(i%2?.5:-.5);
                const x=NX/2+(c.d+cs*side+sn*fore)*PPM;
                const y=(c.s+(cs*fore-sn*side)/(1-c.d*row.bend))*PPM;
                const dx=x-prev.x,dy=y-prev.y,steps=Math.hypot(dx,dy);
                if (prev.valid && steps<.72) continue;
                if (prev.valid && steps<PPM*5 && Math.abs(c.u)>.15) {
                    const n=Math.ceil(steps);
                    const dark=155+67*c.skid+28*c.loose;
                    for (let j=1;j<=n;j++) stamp(prev.x+dx*j/n,prev.y+dy*j/n,dark);
                }
                prev.valid=true;
                prev.x=x;prev.y=y;
            }
        }
        if (dirty) {map.needsUpdate=true;dirty=false;}
    }
    return {update,dispose:()=>map.dispose()};
}
