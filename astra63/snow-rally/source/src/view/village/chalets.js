// Timber chalets on stone plinths, low storage sheds and clock houses.
// Layout has already fitted the roof and the porch to the road bend.
import {random,TAU} from '../../core/math.js';
import {Frame,surface} from './joinery.js';
import {BOARD,PLANK,LIME,STONE,BRICK,COLD,GOLD,HONEY,LACE,DOOR,BARN,
    SHUTTER,CARVING,ROSETTE,BALCONY,CLOCK,LOUVRE,SNOW} from './textures.js';

const WOODS=[
    [0x955831,0x542f21,0x9e2c1f],[0x9f6b41,0x553229,0x28514a],
    [0x724a37,0x422823,0x884331],[0x8c4a2d,0x533027,0x1a524b],
    [0xb37a4d,0x572d1c,0x294663],[0x784132,0x352325,0x416443],
];
const PLASTER=[0xc9bbab,0xe4d9b8,0xe8c78b,0xd4c0af,0xe9bc81];
const ICING=surface(0xffffff,SNOW),FROST=0xe0edf8,IRON=0x333139;
const GLASS=0xedeeff,SLATE=surface(0x897d75,STONE),WICK=surface(0xffad48,0,2.1);
const choose=(arr,rnd)=>arr[Math.floor(arr.length*rnd())];

function windowFrame(f,h,x,y,w,height,shutters,deep) {
    const {rnd,stage,trim,paint}=h;
    const warm=rnd()<[.43,.57,.918][stage];
    const tile=warm?choose([GOLD,HONEY,LACE,GOLD],rnd):COLD;
    const intensity=warm?(.48+rnd()*.36)*(stage===2?1.57:1):0;
    f.box(trim,x,y,-.041,w+.14,height+.13,.103,'flrtb');
    f.wall(surface(GLASS,tile,intensity),x,y,-.098,w,height);
    if(shutters)for(const k of [-1,1]){
        f.wall(surface(paint,SHUTTER),x+k*(w*.678+.076),y,-.032,w*.352,height+.075);
    }
    const sill=y-height/2-.078;
    f.box(trim,x,sill,-.13,w+.28,.107,.253,'blrf');
    f.box(FROST,x,sill+.066,-.14,w+.3,.077,.256,'tlrf');
    if(deep){
        f.box(trim,x,y+.5*height+.117,-.129,w+.33,.081,.31,'blrf');
        f.box(FROST,x,y+.5*height+.18,-.129,w+.36,.079,.32,'tlrf');
    }
}

function door(f,h,x) {
    const y=1.056;
    f.box(h.trim,x,y,-.066,1.24,2.158,.173,'lrf');
    f.wall(surface(0xffffff,DOOR,.19),x,y,-.163,1.078,2.045);
    for(let i=0;i<3;i++){
        const z=-.726+i*.213,v=-.26+.124*i,w=1.74-i*.104;
        f.box(SLATE,x,v-.27,z,w,.53,.556,'lrf');
        f.box(FROST,x,v,z,w+.023,.064,.566,'lrft');
    }
    const p=f.frame(x+.86,1.724,-.259);
    p.box(IRON,0,.147,.122,.043,.049,.336);
    p.box(WICK,0,0,0,.152,.227,.157);
    p.box(IRON,0,.13,0,.226,.055,.229);
    p.box(IRON,0,-.116,0,.184,.044,.18);
    h.air.glow(p.at(0,0,-.146),.83);
}

function porch(f,h,w) {
    const rail=w*.422,y=h.storey+.052;
    const trim=h.trim;
    f.box(trim,0,y,-.567,rail*2+.278,.21,1.216,'lrftb');
    f.box(FROST,0,y+.147,-.569,rail*2+.311,.094,1.257,'lrft');
    for(const k of [-1,1]){
        const v=rail*k;
        f.box(trim,v,y-.93,-1.048,.163,3.98,.166,'lrfnt');
        f.beam(trim,[v,y-.77,-1.042],[v,y-.11,-.29],.106,.108,false);
        f.beam(trim,[v,y-.77,-1.042],[v*.814,y-.112,-1.042],.12,.122,false);
        f.tube(FROST,[v,y+1.046,-1.036],[v,y+1.174,-1.036],.172,6,.099);
        const side=f.frame(v,0,-.54,k*Math.PI/2);
        side.wall(surface(h.wood,BALCONY),0,y+.586,0,1.047,.847);
        side.box(trim,0,y+.988,0,1.138,.108,.13);
        side.box(FROST,0,y+1.066,0,1.177,.075,.166,'tlrf');
    }
    const bars=surface(h.wood,BALCONY);
    for(const k of [-1,1]) {
        f.wall(bars,k*rail*.5,y+.59,-1.047,rail,.837);
        f.box(trim,k*rail*.724,y+.53,-1.061,.12,1.055,.128);
    }
    f.box(trim,0,y+1.009,-1.061,rail*2+.185,.113,.154,'fbtlr');
    f.box(FROST,0,y+1.089,-1.061,rail*2+.197,.095,.173,'ftlr');
    f.wall(surface(0xffffff,CARVING),0,y-.012,-1.188,rail*2+.06,.167);
}

function logStack(f,h,x,width) {
    const rack=f.frame(x,0,-.408);
    const logRadius=.106, pitch=logRadius*2+.01;
    const count=Math.floor(width/pitch);
    rack.box(0x462e2a,0,.326,0,width,.89,.651,'flrt');
    for(const k of [-1,1])rack.box(h.trim,k*width/2,.319,0,.081,1.025,.698,'flrt');
    for(let j=0;j<4;j++)for(let i=0;i<count-j%2;i++){
        const a=(i-(count-1-j%2)/2)*pitch,y=.136+.182*j;
        const radius=logRadius*(.78+h.rnd()*.225),z=-.329-h.rnd()*.067;
        const pts=Array.from({length:7},(_,k)=>[a+radius*Math.cos(k*TAU/7),y+radius*Math.sin(k*TAU/7),z]);
        rack.face(choose([0xd7ac7c,0xcc965c,0xe1b178,0xbd8457],h.rnd),pts);
    }
    rack.box(h.trim,0,.847,0,width+.268,.084,.886,'lrtf');
    rack.box(FROST,0,.934,0,width+.298,.138,.921,'lrtf');
}

function cladding(f,h,w,front) {
    const {rnd,type,tall,storey,height,trim,wood}=h;
    const n=front&&w>7.47?3:2;
    const blank=surface(wood,PLANK);
    f.wall(surface(trim,CARVING),0,height-.194,-.018,w-.035,.187);
    for(const k of [-1,1])f.box(trim,k*(w*.5-.089),height/2,-.024,.173,height,.123,'flr');
    if(type==='barn'){
        if(front) {
            f.box(trim,0,1.061,-.053,w*.68,2.18,.168,'flrt');
            f.wall(surface(0xb28158,BARN),0,1.055,-.146,w*.628,2.1);
        } else {
            const y=height*.53;
            f.wall(blank,0,y,-.016,w*.862,height*.821);
            f.box(trim,0,y+.69,-.042,w*.89,.159,.119,'flt');
            f.beam(trim,[-.42*w,.19,-.107],[.4*w,y+.67,-.107],.14,.097);
            f.wall(surface(0x84644e,LOUVRE),-.214*w,y+.29,-.19,.926,.819);
            logStack(f,h,w*.14,w*.431);
        }
        return;
    }
    const hasTower=front&&type==='tower';
    if(front&&!hasTower) {
        door(f,h,0);
        if(h.awning&&(!tall||!h.balcony)){
            f.box(trim,0,2.284,-.529,1.837,.148,1.188);
            f.box(FROST,0,2.393,-.529,1.894,.125,1.204,'flrt');
            for(const k of [-1,1])f.beam(trim,[k*.773,1.758,-.033],[k*.773,2.26,-.982],.116,.118);
        }
        const spacing=w*(h.cross?.323:.302);
        for(const k of [-1,1]){
            windowFrame(f,h,k*spacing,1.354,h.cross?1.328:1.054,1.196,!h.cross,!tall);
        }
    } else if(!hasTower){
        for(const k of [-1,1])windowFrame(f,h,k*w*.237,1.431,1.082,1.167,true,false);
        if(h.stack){logStack(f,h,0,w*.486);h.stack=false;}
    } else {
        for(const k of [-1,1])windowFrame(f,h,k*w*.348,1.4,1.074,1.219,false,true);
    }
    if(!tall)return;
    const high=storey+1.233;
    f.box(trim,0,storey-.014,-.044,w+.034,.185,.126,'flrb');
    for(let i=0;i<n;i++){
        const x=(i-(n-1)*.5)*w/n*.928;
        if(!hasTower||Math.abs(x)>1.84)windowFrame(f,h,x,high,1.036,1.316,true,false);
        if(i<n-1){
            const u=x+w/n*.464;
            f.box(trim,u,storey+(height-storey)*.5,-.048,.117,height-storey,.113,'flr');
        }
    }
    if(front&&!hasTower&&h.balcony)porch(f,h,w);
    if((!front&&h.cross)||(front&&!hasTower&&!h.balcony)) {
        const a=w*.462,b=w*.238;
        for(const k of [-1,1]){
            f.beam(trim,[a*k,height-.367,-.11],[b*k,height-.367,-.11],.148,.109);
            f.beam(trim,[a*k,height-.367,-.11],[a*k,storey+.052,-.11],.148,.107);
            f.beam(trim,[a*k,storey+.052,-.11],[b*k,storey+.464,-.11],.119,.094);
        }
    }
}

function rooftop(f,h,w,d) {
    const {height,rise,trim,wood,rnd}=h;
    const ridge=height+rise,half=w*.5,edge=half+.726,end=d*.5+.646;
    const eave=height-.391,coating=.239+rnd()*.211;
    const gable=height;
    const finish=surface(wood,PLANK);
    for(const k of [-1,1]){
        const slab=(i,j)=>[[0,ridge+i,-end-j],[k*edge,eave+i,-end-j],[k*edge,eave+i,end+j],[0,ridge+i,end+j]];
        const under=slab(-.13,0),top=slab(.09,0),snow=slab(.09+coating,.054);
        f.face(trim,under);
        f.face(ICING,snow);
        for(let i=0;i<3;i++){
            f.face(trim,[under[i],under[i+1],top[i+1],top[i]]);
            if(i!==1)f.face(FROST,[top[i],top[i+1],snow[i+1],snow[i]]);
        }
        f.box(0x484248,k*(edge-.012),eave-.084,0,.15,.135,2*end+.12,'rfnb');
        // The soft lip sags irregularly below the straight roof board.
        let prior;
        for(let i=0;i<=11;i++){
            const t=i/11,l=i>0&&i<11;
            const sag=l?.072+.074*rnd():.058;
            const extension=l?.076+.038*Math.cos(t*18):.008;
            const z=end*(2*t-1);
            const row=[[k*edge,eave+.09,z],[k*(edge+extension),eave+.136-sag,z],
                [k*edge,eave+.09+coating,z+(2*t-1)*.054]];
            if(prior)for(let j=1;j<3;j++)
                f.face(FROST,[prior[j-1],row[j-1],row[j],prior[j]]);
            prior=row;
        }
        for(const side of [-1,1]){
            const z=side*d*.5;
            if(k===1){
                f.face(finish,[[-half,gable,z],[half,gable,z],[0,ridge,z]],[[0,1],[1,1],[.5,0]]);
                f.box(trim,0,height,z,.999*w,.181,.199,'fbn');
                if(!h.sideways&&h.type==='tower'&&side<0)continue;
                const c=f.frame(0,height+rise*.344,z,side>0?Math.PI:0);
                if(h.type==='barn')c.wall(surface(0x593b2b,LOUVRE),0,0,-.049,.838,.661);
                else windowFrame(c,h,0,0,.798,.964,true,false);
                c.wall(surface(0xffffff,ROSETTE),0,rise*.336,-.04,.421,.421);
            }
            const out=k*half;
            f.beam(trim,[out*.935,height-.019,z],[out*.488,height+.458*rise,z],.122,.13,false);
        }
        // A short row of icicles below the cold edge.
        for(let i=0;i<4;i++){
            const z=(rnd()-.5)*d,y=eave-.091;
            f.face(0xd0e1fc,[[k*edge,y,z-.06],[k*edge,y,z+.055],[k*edge,y-.16-rnd()*.24,z+.013]]);
        }
    }
    h.coating=coating;
    if(h.type==='barn')return;
    const u=-.232*w,z=(rnd()*.187+.116)*d;
    const top=ridge+.745+rnd()*.39;
    f.box(surface(0xa26047,BRICK),u,(top+height)*.5,z,.619,top-height,.71,'flrn');
    f.box(0x4d4647,u,top+.042,z,.818,.137,.883);
    f.box(FROST,u,top+.156,z,.868,.149,.932,'ftlrn');
    f.tube(IRON,[u,top+.213,z],[u,top+.553,z],.221,7);
    if(rnd()<.84)h.air.smoke(f.at(u,top+.563,z),rnd());
}

function dormer(f,h,x) {
    const {trim,height,depth,rise}=h;
    const frame=f.frame(x,0,-depth*.5+.132);
    const base=height+.14,top=base+1.359+h.coating;
    const point=top+.758,end=depth*.452;
    const tint=surface(h.wood,PLANK);
    frame.box(tint,0,(base+top)/2,end*.5,1.68,top-base,end,'flr');
    frame.face(tint,[[-.84,top,0],[.84,top,0],[0,point,0]],[[0,1],[1,1],[.5,0]]);
    frame.box(trim,0,top-.038,0,1.742,.135,.138,'flrb');
    windowFrame(frame,h,0,top-.586,.769,.793,false,false);
    for(const k of [-1,1]) {
        const slab=(i,z)=>[[0,point+i,z],[k*1.013,top-.114+i,z]];
        const [l,r]=slab(0,-.176),[a,b]=slab(.207,-.189),[p,q]=slab(.207,end);
        frame.face(FROST,[l,r,b,a]);
        frame.face(ICING,[a,b,q,p]);
        frame.face(trim,[r,b,q,slab(0,end)[1]]);
        frame.beam(trim,l,r,.108,.104);
    }
}

function clockhouse(f,h) {
    const w=2.67,t=h.height+h.rise+.719,z=-h.depth*.5+.521;
    const tower=f.frame(0,0,z);
    tower.box(surface(0xf6e3bc,LIME),0,t*.5,0,w,t,w,'lrf');
    tower.box(surface(0xb89779,STONE),0,-.899,0,w+.022,1.825,w+.016,'lrf');
    door(tower.frame(0,0,-w/2),h,0);
    for(const a of [0,-Math.PI/2,Math.PI/2]){
        const wall=tower.frame(0,0,0,a).frame(0,0,-w*.5);
        for(const k of [-1,1])wall.box(h.trim,k*1.231,t*.5,-.046,.137,t,.094,'lrf');
        wall.wall(surface(0xffffff,CLOCK,h.stage===2?.73:.18),0,t-1.11,-.033,1.514,1.514);
        wall.wall(surface(h.trim,LOUVRE),0,t+.494,-.054,1.447,.806);
        if(!a)wall.wall(surface(0xffffff,ROSETTE),0,t-.411*h.rise-2.057,-.037,.839,.839);
    }
    tower.box(h.trim,0,t+.475,0,w-.017,.983,w-.017,'lrfn');
    for(const y of [t-2.223,t,t+1.006]){
        tower.box(h.trim,0,y,0,w+.356,.22,w+.356);
        tower.box(FROST,0,y+.131,0,w+.417,.086,w+.417,'lrftn');
    }
    const v=t+1.057,pinnacle=v+3.696;
    for(let i=0;i<4;i++){
        const a=i*Math.PI/2;
        const r=tower.frame(0,0,0,a);
        r.face(i%3?ICING:0xa1b7ca,[[-1.794,v,-1.794],[1.794,v,-1.794],[0,pinnacle,0]]);
        r.beam(IRON,[1.812,v,-1.812],[0,pinnacle+.023,0],.07,.08,false);
    }
    tower.box(IRON,0,v-.096,0,3.64,.211,3.64);
    tower.tube(IRON,[0,pinnacle-.147,0],[0,pinnacle+.768,0],.046,5);
    tower.ring(0xe59d41,0,0,pinnacle+.438,.174,.174,.216,.105,.105,7);
}

export function build(batch,air,p,stage) {
    const rnd=random(p.seed),tall=p.type!=='barn'&&(p.type!=='house'||rnd()>.28);
    const f=new Frame(batch,p);
    const [wood,trim,paint]=choose(WOODS,rnd);
    const height=tall?5.15+rnd()*.26:2.79+rnd()*.33;
    const storey=tall?2.63:height;
    const w=p.width,d=p.depth;
    const sideways=p.type==='lodge'||(p.type==='house'&&rnd()<.217);
    const rise=(sideways?d:w)*(.351+rnd()*.119);
    const h={...p,wood,trim,paint,storey,height,tall,sideways,rise,rnd,stage,air,stack:rnd()<.55,
        balcony:p.seed%4!==1, cross:p.seed%5===2, awning:p.seed%3===0};
    const lower=p.type==='barn'?surface(wood,PLANK):surface(choose(PLASTER,rnd),LIME);
    const base=p.low-p.y;
    f.box(SLATE,0,(base+.188)*.5,0,w+.14,.188-base,d+.14,'lrftn');
    f.box(lower,0,storey*.5,0,w,storey,d,'lrfn');
    if(tall)f.box(surface(wood,BOARD),0,(storey+height)*.5,0,w,height-storey,d,'lrfn');
    cladding(f.frame(0,0,-d*.5),h,w,true);
    for(const k of [-1,1])cladding(f.frame(k*w*.5,0,0,k*Math.PI/2),h,d,false);
    if(sideways)rooftop(f.frame(0,0,0,Math.PI/2),h,d,w);
    else rooftop(f,h,w,d);
    if(sideways&&p.seed%3!==2) {
        if(w>8.4)for(const k of [-1,1])dormer(f,h,k*w*.247);
        else dormer(f,h,0);
    }
    if(p.type==='tower')clockhouse(f,h);
}
