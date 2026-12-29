import {haze} from './sun.js';
import {markers} from './markers.js';
import {banks} from './edges.js';
import {Batch} from '../village/joinery.js';
import {paint} from './signs.js';
import {START,gantry,flag,timingLines} from './timing.js';

export function wayside(world) {
    const {track}=world;
    const time={value:0},ink=paint(world,time);
    const groups=new Map();
    function at(s) {
        const station=Math.floor(s/98)*98+49;
        if(!groups.has(station))groups.set(station,new Batch());
        return groups.get(station);
    }
    const gates=[START,...track.gates];
    for(const [index,s] of gates.entries()){
        gantry(at(s),track,s,index);
        for(const k of [-1,1])for(const step of [-8,8]){
            const u=s+step;
            flag(at(u),track,u,k,(step<0)===(k<0)?'navy':'red',index===0||index===4);
        }
    }
    banks(track,at,gates);
    markers(track,at,gates);
    timingLines(world);
    haze(world);
    for(const [s,batch] of groups){
        if(!batch.p.length)continue;
        world.add(batch.mesh(ink,'Course equipment '+s),s,381,128);
    }
    return (elapsed,dt,playerS)=>{time.value=elapsed;};
}
