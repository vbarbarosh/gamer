// Snow fences, spectators and course-side lanterns. All apparent motion
// comes from the same clock, so replay seeks return to the same poses.
import {random,TAU} from '../../core/math.js';
import {Frame,surface,plus} from './joinery.js';
import {bank,verge} from './layout.js';
import {RED,TEAL,BLUE,BAND,CHECKS,NET} from './textures.js';

const WOOD=0x6a462f,IRON=0x292a32,SNOW=0xeaf0f9,BRASS=0xb57d45;
const ECRU=0xffefcb,BOOTS=0x24222b;
const COATS=[0xda2c20,0xd94716,0xefaf17,0x134e8c,0x0d73a9,0x16614e,0x0c8278,0x9a2631,0x46356a,0x253349,0xdddfd8];
const CAPS=[0xffd041,0xe33827,0xd95818,0x226cad,0x0c625a,0x24304c,0x73223e,ECRU];
const LEGS=[0x24314b,0x2d2839,0x324760,0x303738,0x4c3b39];
const SKIN=[0xe9a17c,0xecb695,0xd99c74,0xcf8e66,0xe9ae8c,0x965c42];
const pick=(a,rnd)=>a[Math.floor(rnd()*a.length)];

function viewer(f,rnd,pose) {
    const coat=pick(COATS,rnd),hat=pick(CAPS,rnd),scarf=hat===coat?ECRU:hat;
    const glove=pick([0x242436,0x33262b,hat],rnd),pants=pick(LEGS,rnd),skin=pick(SKIN,rnd);
    const stripe=hat===ECRU?0xe23922:ECRU;
    const phase=.11+TAU*rnd(),wiggle=.38+.66*rnd();
    const [ox,oy,oz]=f.at(0,0,0);
    for(const k of [-1,1]){
        const spread=k*(.126+rnd()*.062),z=k*.068;
        f.box(BOOTS,spread,.063,z-.043,.161,.183,.327,'lrftn');
        f.tube(pants,[spread,.113,z],[k*.114,.918,0],.083,5,.119,false);
    }
    // A zipped parka with a broad padded hem and a scarf over the collar.
    f.ring(coat,0,0,.726,.247,.184,.565,.259,.166,8,false);
    f.ring(coat,0,0,1.291,.264,.169,.138,.169,.126,8,false);
    f.ring(pants,0,0,.746,.251,.189,.045,.253,.189,8,false);
    f.wall(0x282639,0,1.074,-.187,.018,.559);
    f.wall(ECRU,.143,1.193,-.155,.07,.046);
    f.ring(skin,0,-.013,1.396,.123,.119,.264,.137,.134,8,false);
    f.ring(scarf,0,-.002,1.354,.181,.173,.124,.154,.144,8,false);
    f.face(scarf,[[-.133,1.436,-.131],[-.038,1.399,-.163],[-.006,1.086,-.194],[-.116,1.06,-.197]]);
    f.wall(stripe,-.062,1.109,-.202,.101,.023);
    if(rnd()<.42) {
        f.box(0x222334,0,1.556,-.134,.204,.059,.039,'flr');
        f.wall(0x6a728a,0,1.563,-.155,.162,.014);
    }else{
        for(const k of [-1,1])f.wall(0x3e231d,k*.051,1.56,-.138,.025,.019);
    }
    f.face(0xc78257,[[-.021,1.512,-.142],[.032,1.512,-.142],[0,1.558,-.137]]);
    f.ring(hat,0,-.006,1.606,.152,.151,.078,.147,.152,8,false);
    f.ring(stripe,0,-.006,1.654,.155,.156,.024,.154,.155,8,false);
    f.ring(hat,0,-.006,1.674,.146,.149,.114,.066,.071,8);
    if(rnd()<.8)f.ring(stripe,0,-.016,1.778,.073,.075,.086,.038,.045,6);
    for(const k of [-1,1]){
        const raised=pose===0||k===pose,photo=pose===2;
        const shoulder=[k*.211,1.287,0];
        const elbow=photo?[k*.314,1.161,-.214]:
            raised?[k*(.343+.14*rnd()),1.416+rnd()*.163,-.039-rnd()*.125]:[k*.338,1.018,-.054];
        const hand=photo?[k*.096,1.498,-.223]:
            raised?[k*(.269+rnd()*.27),elbow[1]+.291,-.128-rnd()*.112]:[k*.265,.857,-.231];
        const joint=hand.map((u,i)=>u*.834+elbow[i]*.166);
        if(raised){
            f.shake=(x,y,z)=>{
                const side=((x-ox)*f.c+(z-oz)*f.v)/f.scale**2;
                const run=(y-oy)/f.scale;
                const tilt=(run-1.287)*.297*wiggle;
                return [-tilt*f.c,(side-k*.211)*.297*wiggle*f.scale,-tilt*f.v,phase+k*.313+.33];
            };
        }
        const past=elbow.map((v,i)=>v+.117*(v-shoulder[i]));
        const cuff=elbow.map((v,i)=>v-.094*(hand[i]-v));
        f.tube(coat,shoulder,past,.123,6,.095);
        f.tube(coat,cuff,hand,.103,6,.074,false);
        f.tube(stripe,joint,hand,.09,6,.079,false);
        const top=hand.map((v,i)=>v+(v-elbow[i])*.29);
        f.tube(glove,hand,top,.078,6,.058);
        f.shake=null;
    }
    if(pose===2){
        f.box(0x151520,0,1.523,-.239,.237,.126,.103);
        f.tube(0x343542,[0,1.52,-.271],[0,1.52,-.39],.062,7);
    }
}

function pennant(f,tint,rnd) {
    const height=3.56+.64*rnd(),length=.973+.222*rnd(),h=1.39+.798*rnd();
    const phase=.32+4.18*rnd();
    const base=height-.123;
    f.tube(IRON,[0,-.46,0],[0,height,0],.039,6,.024);
    f.ring(BRASS,0,0,height-.007,.058,.058,.09,.037,.037,5);
    const fabric=surface(0xffffff,tint,.072);
    const offset=(u,y)=>[length*u+.023,base-y*h-.172*u,.137*Math.sin(u*6.28+.5*y)*u];
    const axis=f.at(.023,0,0);
    f.shake=(x,y,z)=>{
        const u=Math.hypot(x-axis[0],z-axis[2])/length;
        return [-f.v*.219*u,.032*u,f.c*.219*u,phase+1.91*u];
    };
    for(let i=0;i<6;i++)for(let row=0;row<2;row++){
        const a=i/6,b=(i+1)/6,v=row/2,w=v+.5;
        const uv=[[a,w],[b,w],[b,v],[a,v]];
        f.face(fabric,uv.map(([u,t])=>offset(u,t)),uv);
    }
    f.shake=null;
}

function rails(batch,track,k,x,end,tint,rnd) {
    const mesh=rnd()<.48;
    const count=Math.ceil((end-x)/2.376);
    const gap=(end-x)/count;
    let last;
    const card=surface(0xffffff,tint===RED?CHECKS:BAND,.09);
    const lattice=surface(0xffffff,NET,.12);
    for(let i=0;i<=count;i++) {
        const p=bank(track,x+gap*i,k,2.738);
        const f=new Frame(batch,p);
        f.box(mesh?IRON:WOOD,0,.32,0,.112,1.518,.117);
        f.box(SNOW,0,1.102,0,.159,.087,.164,'flrnt');
        const point=[p.x,p.y,p.z];
        if(last) {
            const beam=(mat,y,w,h)=>{
                const a=[0,y,0];
                new Frame(batch,{x:0,y:0,z:0}).beam(mat,plus(last,a),plus(point,a),w,h,false);
            };
            const span=(mat,y0,y1)=>{
                const u=[0,y0,0],v=[0,y1,0];
                batch.face(mat,[plus(last,u),plus(point,u),plus(point,v),plus(last,v)]);
            };
            if(mesh) {
                span(i%4===0?card:lattice,.151,.92);
                beam(0xdc4323,.968,.078,.074);
            } else {
                beam(WOOD,.336,.086,.129);
                beam(WOOD,.924,.117,.15);
                beam(SNOW,1.019,.133,.066);
                if(i%3===2)span(card,.401,.861);
            }
        }
        last=point;
    }
}

export function crowd(batch,people,track,air,plot) {
    const {s,k,length,seed}=plot,rnd=random(seed);
    const x=s-length*.5,end=s+length*.5;
    const tint=pick([RED,RED,TEAL,BLUE],rnd);
    rails(batch,track,k,x,end,tint,rnd);
    for(const [a,d] of [[x+.175,1],[end-.175,-1]]){
        if(d>0||rnd()<.51){
            const f=new Frame(batch,verge(track,a,k,3.535,k===d?0:Math.PI));
            pennant(f,tint,rnd);
        }
    }
    const count=Math.max(2,Math.floor((length-1.78)/(1.11+rnd()*.46)));
    for(let i=0;i<count;i++){
        const u=x+1.12+(i+.36+rnd()*.235)*(length-2.24)/count;
        const phase=rnd();
        const off=rnd()<.25?4.688:3.72+rnd()*.233;
        const f=new Frame(people,verge(track,u,k,off,-k*(.48+rnd()*.63)),.865+rnd()*.203);
        air.shadow(track,u,k,off);
        viewer(f,rnd,phase<.26?0:phase<.43?2:rnd()<.5?-1:1);
    }
}

export function lantern(batch,track,air,plot) {
    const {s,k,seed}=plot,rnd=random(seed);
    const f=new Frame(batch,verge(track,s,k,5.93));
    const h=4.26+rnd()*.68;
    f.tube(WOOD,[0,-.62,0],[0,h,0],.122,8,.086);
    f.tube(IRON,[0,-.16,0],[0,.925,0],.142,8,.128);
    for(const y of [.873,h-1.186,h-.456,h-.088])f.tube(IRON,[0,y,0],[0,y+.078,0],.112,8);
    f.ring(SNOW,0,0,h,.14,.133,.166,.078,.078,7);
    f.box(IRON,0,h-.286,-.489,.122,.125,1.487);
    f.box(SNOW,0,h-.193,-.493,.154,.078,1.513,'lrfnt');
    f.beam(IRON,[0,h-1.159,0],[0,h-.311,-.771],.079,.077);
    const lamp=f.frame(0,h-.72,-1.067);
    lamp.box(IRON,0,.364,0,.05,.203,.062);
    lamp.box(surface(0xffcc63,0,2.34),0,0,0,.311,.475,.311);
    for(const i of [-1,1])for(const j of [-1,1])lamp.box(IRON,i*.153,0,j*.153,.029,.482,.029,'lrfn');
    lamp.box(IRON,0,-.239,0,.364,.062,.364);
    lamp.box(IRON,0,.234,0,.481,.069,.481);
    lamp.box(SNOW,0,.29,0,.515,.061,.512,'lrfnt');
    air.glow(lamp.at(0,0,0),2.02,true);
    air.pool(track,s,k,plot.start,plot.end);
}
