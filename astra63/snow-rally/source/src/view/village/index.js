// No race state is read or written during rendering. Absolute time drives
// chimney smoke, fabric and cheering arms for deterministic replays.
import {Batch} from './joinery.js';
import {paintwork} from './textures.js';
import {layout} from './layout.js';
import {build} from './chalets.js';
import {crowd,lantern} from './fans.js';
import {Air,glowMaterial} from './air.js';

export function villages(world) {
    const {track,stage}=world;
    const time={value:0}, material=paintwork(time), glow=glowMaterial(world,time);
    let houses,people,air,first,last;
    function finish() {
        if(!houses)return;
        const centre=(last+first)/2,half=(last-first)/2;
        if(houses.p.length)world.add(houses.mesh(material,'Village at '+Math.floor(centre)),centre,388+half,106+half);
        if(people.p.length)world.add(people.mesh(material,'Spectators'),centre,181+half,68+half);
        if(air.position.length)world.add(air.mesh(glow),centre,195+half,82+half);
    }
    for(const p of layout(track)){
        if(!houses||p.s>first+83){
            finish();
            first=p.s;
            houses=new Batch();
            people=new Batch();
            air=new Air(stage.id);
        }
        last=p.s;
        if(p.type==='light')lantern(houses,track,air,p);
        else if(p.type==='fans')crowd(houses,people,track,air,p);
        else build(houses,air,p,stage.id);
    }
    finish();
    return (elapsed,dt,playerS)=>{time.value=elapsed;};
}
