// The steel shell, separate wheel returns, opening sills and glasshouse.
// Axles at ±1.24 m leave room for the full steering and spring travel.
import {UP,FRONT,BACK,side,unit,add,sub,mix,center,darken,finish} from './panels.js';
import {enamel,flank,bonnet,hatch,BLACK,UNDER,PLASTIC,RUBBER,STEEL,SEAM,DULL,GLASS,TINT,DARK_GLASS,MIRROR,MARK} from './finish.js';
import {at,atlas} from './paint.js';

const AXLE=1.24, A=-.86, B=.364, C=1.81;
export const TAIL=1.961, LEAD=-1.946;
export const belt=z=>.858+.026*z;
export const shoulder=z=>.791-.034*(z/2)**2;
export const shell=z=>{
    const f=unit((.695-Math.abs(Math.abs(z)-AXLE))/.305);
    const edge=unit((Math.abs(z)-1.602)/.36);
    return .835+.043*f-.058*edge*edge;
};
const waist=z=>belt(z)-.037;
const cheek=(z,y)=>shell(z)-.023*unit((.353-y)/.154);
const skin=(k,y,z,push=.009)=>[k*(cheek(z,y)+push),y,z];
const trim=(tint,k)=>darken(tint,1-(1-k)*.28);
const DARKENED=darken(UNDER,.38);

// The edge of the opening has a pressed, painted lip, a narrow black
// seal and a darker return that disappears into the liner.
function arch(b,quality,k,hub) {
    const near=quality===2,n=near?20:quality?11:7;
    const profile=(x0,rx,ry)=>{
        const list=[[k*x0,.201,hub-rx-.012]];
        for(let i=0;i<=n;i++){
            const t=Math.PI*(1-i/n),x=x0-.012*Math.abs(Math.cos(t));
            list.push([k*x,.351+ry*Math.sin(t),hub+rx*Math.cos(t)]);
        }
        list.push([k*x0,.201,hub+rx+.012]);
        return list;
    };
    const rim=profile(.896,.412,.427), lip=profile(.888,.399,.421), inside=profile(.548,.393,.414);
    const outer=profile(.87,.449,.433).map(([x,y,z])=>skin(k,y,z,0));
    const paint=flank(k);
    const out=side(k), c=[k*.589,.331,hub];
    for(let i=1;i<rim.length;i++) {
        const panel=(a,r)=>[a[i-1],r[i-1],r[i],a[i]];
        b.face(paint,panel(outer,rim),out);
        b.face(near?PLASTIC:BLACK,panel(rim,lip),out);
        b.face(DARKENED,panel(lip,inside),sub(c,inside[i]));
    }
    for(let i=0;i<inside.length;i++) {
        b.face(DARKENED,[[k*.548,.311,hub],inside[i],inside[(i+1)%inside.length]],out);
    }
    return outer;
}
function sidewalls(b,q,k) {
    const wing=flank(k), out=side(k);
    const lower=z=>skin(k,.201,z,0);
    const between=q===2?[-.748,-.659,-.493,-.323,-.057,.154,.354,.573,.688,.744]:[-.689,-.394,.293,.693];
    const list=[lower(LEAD),lower(-1.819),...arch(b,q,k,-AXLE),...between.map(lower),
        ...arch(b,q,k,AXLE),lower(1.806),lower(TAIL)];
    const rows=q===2?[0,.22,.79,1]:[0,1];
    let last;
    for(const p of list) {
        const z=p[2], x=shell(z), w=shoulder(z), y=belt(z);
        const row=rows.map(t=>skin(k,p[1]+t*(waist(z)-p[1]),z,0));
        row.push([k*(x-.006),y-.016,z],[k*(w+.026),y+.004,z],[k*w,y+.011,z]);
        if(last)for(let i=1;i<row.length;i++){
            const face=i<rows.length?out:[k*.532,.774,0];
            const f=i===1&&row[0][1]<.37&&q===2?trim(wing,.58):wing;
            b.face(f,[last[i-1],row[i-1],row[i],last[i]],face);
        }
        last=row;
    }
    if(!q)return;
    const sill=[[-.779,.24],[-.772,.208],[.781,.208],[.777,.24]].map(([z,y])=>[k*.859,y,z]);
    b.press(BLACK,sill,out,.097);
    const step=[[-.778,.257],[-.77,.219],[.777,.219],[.765,.257]].map(([z,y])=>[k*.866,y,z]);
    b.press(wing,step,out,.068);
    const seam=(way,r=.004)=>b.pipe(SEAM,way.map(([z,y])=>skin(k,y,z,.004)),r,5,false);
    // Door shut lines follow the swell of the front and rear wings.
    seam([[-.729,.748],[-.724,.616],[-.68,.478],[-.652,.322],[-.611,.27],[-.33,.266],
        [.222,.266],[.379,.269],[.433,.317],[.466,.463],[.47,.828]],.0057);
    for(const [a,d] of [[-.757,-.632],[-.63,-.43],[-.43,.388],[.388,.672],[.672,.751]]) {
        const strip=(y,h,f,v)=>b.press(f,[skin(k,y,a,v),skin(k,y,d,v),skin(k,y+h,d,v),skin(k,y+h,a,v)],out,.012);
        strip(.305,.023,BLACK,.014);
        if(q===2)strip(.323,.006,PLASTIC,.016);
    }
    // A flush paddle inside its recessed mounting.
    const handle=(z0,z1,y,h,p,f)=>b.press(f,[
        skin(k,y,z0,p),skin(k,y,z1,p),skin(k,y+h,z1,p),skin(k,y+h,z0,p)],out,.023);
    handle(.225,.399,.733,.047,.016,UNDER);
    handle(.244,.386,.751,.022,.028,PLASTIC);
    if(q===2){
        b.tube(STEEL,skin(k,.719,.37,.017),skin(k,.719,.37,.022),.0105,8);
        b.tube(DULL,skin(k,.719,.37,.022),skin(k,.719,.37,.024),.006,6);
        for(let i=0;i<4;i++){
            const a=.582+.048*i;
            handle(a,a+.022,.422,.096,.008,SEAM);
        }
    }
}

export function hoodY(x,z) {
    const w=shoulder(z), t=unit((z-LEAD)/(A-LEAD));
    const r=unit(Math.abs(x)/w);
    return belt(z)+.011+(.026+.034*t)*(1-r**5)+.011*Math.sin(Math.PI*t)*(1-r);
}
function hood(b,q) {
    const zed=q===2?[LEAD,-1.873,-1.66,-1.441,-1.197,-1.003,A]:[LEAD,-1.414,A];
    const fractions=q===2?[-1,-.925,-.805,-.718,-.413,0,.413,.718,.805,.925,1]:[-1,-.781,0,.781,1];
    let last;
    for(const z of zed){
        const row=fractions.map(t=>{
            const x=t*shoulder(z);
            return [x,hoodY(x,z),z];
        });
        if(last)for(let i=1;i<row.length;i++)b.face(bonnet,[last[i-1],last[i],row[i],row[i-1]],UP);
        last=row;
    }
    if(!q)return;
    const point=(x,z,v=.005)=>[x,hoodY(x,z)+v,z];
    for(const sign of [-1,1]){
        const x=sign*.571;
        b.pipe(SEAM,zed.map(z=>point(x,z)),.0052,5,false);
        const p=point(sign*.511,-1.788,.008);
        b.turned(STEEL,p,UP,[[0,.034],[.009,.034]],10);
        b.turned(BLACK,p,UP,[[.009,.018],[.014,.014]],8);
        if(q===2){
            b.pipe(STEEL,[add(p,[0,.019,0]),point(sign*.486,-1.849,.026),point(sign*.489,-1.914,.005)],.004,5);
            for(let i=0;i<4;i++) {
                const z=-1.119-.039*i;
                const line=(u,y,v)=>point(u*sign,z+v,y);
                b.face(UNDER,[line(.316,.004,0),line(.502,.004,0),line(.501,.012,.023),line(.315,.012,.023)],UP);
                b.face(PLASTIC,[line(.316,.012,.022),line(.502,.012,.022),line(.501,.006,.035),line(.315,.006,.035)],UP);
            }
        }
    }
    const l=point(-.569,-1.929),r=point(.569,-1.929);
    b.tube(SEAM,l,r,.005,5,false);
}

const crown=(z,k)=>[k*(.67-.017*Math.abs(z-.48)),1.349+.016*Math.sin((z+.263)*2.12),z];
const upper=(z,k)=>{
    const joint=B-.043;
    const a=z<joint?roofStart:joint, b=z<joint?joint:roofEnd;
    return mix(crown(a,k),crown(b,k),(z-a)/(b-a));
};
const lower=(z,k)=>[k*shoulder(z),belt(z)+.011,z];
const roofStart=-.269, roofEnd=1.273;
const raised=(a,b,t,v)=>add(mix(a,b,t),v);
const outward=(k,n=.004)=>[k*n,n*.42,0];
function surround(b,f,p,q,out) {
    for(let i=0;i<p.length;i++){
        const j=(i+1)%p.length;
        b.face(f,[p[i],p[j],q[j],q[i]],out);
    }
}
// The door glass and rear quarter lights have distinct radii and rails.
// Explicit apertures allow a through view of cage, seats and both helmets.
function windows(b,glass,q,k) {
    const sill=lower(A,k),mid=lower(B,k),tail=lower(C,k);
    const high=upper(roofStart,k),post=upper(B-.043,k),end=upper(roofEnd,k);
    const pane=(outer,uv,back)=>{
        const out=[k,.289,0];
        const point=([s,t])=>mix(mix(outer[0],outer[1],s),mix(outer[3],outer[2],s),t);
        const gasket=uv.map(point);
        const centre=center(gasket);
        const seal=gasket.map(p=>add(mix(p,centre,.076),outward(k,.003)));
        const inset=seal.map(p=>add(mix(p,centre,.022),outward(k,-.012)));
        surround(b,flank(k),outer,gasket,out);
        surround(b,BLACK,gasket,seal,out);
        surround(b,PLASTIC,seal,inset,out);
        glass.face(q?(back?TINT:GLASS):DARK_GLASS,inset,out);
        if(q===2){
            b.pipe(RUBBER,[...seal,seal[0]],.006,5,false);
            if(!back) {
                const l=mix(inset[0],inset[1],.223), h=mix(inset[3],inset[2],.062);
                b.tube(BLACK,l,h,.012,6);
            }
        }
        return inset;
    };
    // A folded ledge closes the gap between each straight glass rail
    // and the small outward bow of the shoulder underneath.
    for(const [a,d] of [[sill,mid],[mid,tail]]) {
        const row=[a];
        for(let i=1;i<8;i++){
            const t=i/8,p=mix(a,d,t);
            row.push(lower(p[2],k));
        }
        row.push(d);
        b.face(flank(k),row,UP);
    }
    const door=pane([sill,mid,post,high],[[.075,.114],[.978,.113],[.97,.931],[.072,.909]],false);
    const quarter=pane([mid,tail,end,post],[[.044,.111],[.747,.097],[.798,.89],[.045,.92]],true);
    b.face(BLACK,[door[1],quarter[0],quarter[3],door[2]],[k,.23,0]);
    if(q===2){
        for(let i=0;i<3;i++){
            const t=.218+.097*i;
            const a=raised(tail,end,t,outward(k,.011));
            const z=raised(quarter[1],quarter[2],t,outward(k,.011));
            b.tube(PLASTIC,mix(z,a,.248),mix(z,a,.803),.013,5);
        }
    }
}

function topY(x,z) {
    const w=upper(z,1)[0], r=unit(Math.abs(x/w));
    return upper(z,1)[1]+.057*(1-r**6)+.009*(1-r);
}
function roof(b,q) {
    const rows=q===2?[roofStart,-.154,.221,B-.043,.631,.99,1.199,roofEnd]:[roofStart,B-.043,roofEnd];
    const t=q===2?[-1,-.977,-.918,-.814,-.601,0,.601,.814,.918,.977,1]:[-1,-.837,0,.837,1];
    let last;
    for(const z of rows){
        const list=t.map(k=>[k*upper(z,1)[0],topY(k*upper(z,1)[0],z),z]);
        if(last)for(let i=1;i<list.length;i++)b.face(bonnet,[last[i-1],last[i],list[i],list[i-1]],UP);
        last=list;
    }
    if(!q)return;
    for (const k of [-1,1]) {
        const at=z=>add(upper(z,k),[k*.003,.007,0]);
        const line=[add(lower(A,k),outward(k)),...rows.map(at),add(lower(C,k),outward(k))];
        b.pipe(BLACK,line,.009,5,false);
    }
    // The intake faces forward. A folded lip shields the open throat.
    const section=(z,w,h)=>[[-w,.002],[-w*.916,h-.009],[-w*.733,h],[w*.733,h],[w*.916,h-.009],[w,.002]]
        .map(([x,y])=>[x,topY(x,z)+y-.013,z]);
    const front=section(-.141,.186,.068), back=section(.154,.123,.025);
    b.bridge(enamel,front,back,[0,1.396,0],false);
    for (const [row,f,out] of [[front,BLACK,FRONT],[back,enamel,BACK]]) {
        const c=center(row);
        for(let i=0;i<row.length;i++)b.face(f,[c,row[i],row[(i+1)%row.length]],out);
    }
    if(q===2) {
        b.pipe(enamel,front,.0095,6);
        for (const x of [-.082,0,.082])b.box(PLASTIC,x,1.441,-.146,.008,.036,.009);
    }
}
function screenPoint(k,u,t,d=0) {
    const z=k<0?A:C, h=k<0?roofStart:roofEnd;
    const x0=u*shoulder(z), x1=u*upper(h,1)[0];
    const y0=k<0?hoodY(x0,z):belt(z)+.011+.027*(1-u**6);
    const p=mix([x0,y0,z],[x1,topY(x1,h),h],t);
    const bow=.018*4*t*(1-t)*(1-u*u)+d;
    return add(p,[0,.714*bow,k*.7*bow]);
}
function screen(b,glass,q,k) {
    const out=[0,.723,k*.69], count=q===2?14:q?7:4, back=k>0;
    const paint=back?hatch:bonnet;
    const lo=back?.114:.048,hi=back?.895:.955;
    const left=back?.853:.914;
    function pane(dst,f,a,c,v,w,lift=0,n=count,uv=null) {
        const point=(u,t)=>screenPoint(k,a+u*(c-a),v+t*(w-v),lift);
        for(let i=0;i<n;i++){
            const l=i/n,r=(i+1)/n;
            const face=[point(l,0),point(r,0),point(r,1),point(l,1)];
            const tex=uv?[at(uv,1-l,1),at(uv,1-r,1),at(uv,1-r,0),at(uv,1-l,0)]:null;
            dst.face(f,face,out,tex);
        }
    }
    for(const s of [-1,1]){
        pane(b,paint,s*left,s,0,1,0,4);
        pane(b,BLACK,s*(left-.026),s*left,lo,hi,.001,1);
    }
    pane(b,paint,-left,left,0,lo);
    pane(b,paint,-left,left,hi,1);
    pane(b,BLACK,-left,left,lo,lo+.033,.002);
    pane(b,BLACK,-left,left,hi-.031,hi,.002);
    const a=left-.026,low=lo+.033,high=hi-.031;
    pane(glass,q?(back?TINT:GLASS):DARK_GLASS,-a,a,low,high);
    if(!back) {
        pane(b,MARK,-a,a,.766,high,.009,count,atlas.banner);
        if(q)for(const x of [-.314,.311]){
            const at=(d,t)=>screenPoint(k,x+d,t,.018);
            b.tube(BLACK,at(.027,.047),at(-.108,.145),.009,6);
            b.tube(BLACK,at(-.333,.122),at(.268,.183),.011,6);
        }
    } else {
        if(q===2){
            for(let i=0;i<8;i++){
                const v=.23+i*.077;
                pane(glass,HEATER,-a,a,v,v+.0028,.006);
            }
        }
        // Hatch sill between the glass and the upright lamp panel.
        let prior;
        for(let i=0;i<=count;i++) {
            const t=i/count*2-1;
            const row=[screenPoint(k,t,0),
                [t*shoulder(TAIL),belt(TAIL)+.011+.006*(1-t*t),TAIL]];
            if(prior)b.face(hatch,[prior[0],row[0],row[1],prior[1]],UP);
            prior=row;
        }
    }
}
const HEATER=finish(0x513829,.38,.28,.196);
export const WIPER_BASE=screenPoint(1,.071,.135,.038);
export function rearWiper(b) {
    // At rest it lies along the bottom of the glass, in the local XY plane.
    b.turned(PLASTIC,[0,0,0],BACK,[[-.018,.032],[.019,.032],[.025,.022]],10);
    b.tube(BLACK,[0,0,.014],[-.244,.053,.025],.013,7);
    b.tube(PLASTIC,[-.244,.053,.025],[-.31,.061,.012],.011,6);
    b.pipe(BLACK,[[-.546,.074,-.019],[-.403,.064,.006],[-.176,.062,.007],[-.079,.062,-.018]],.006,5);
    b.tube(RUBBER,[-.553,.074,-.023],[-.069,.061,-.023],.008,6);
}

function mirrors(b,q,k) {
    const a=skin(k,.851,-.625,-.073);
    b.tube(BLACK,a,[k*.874,.939,-.586],.035,q===2?8:5);
    const profile=(x0,x1,z,y,h)=>[
        [x0,y-h*.33],[x0+.013,y-h*.5],[x1-.017,y-h*.5],[x1,y-h*.28],
        [x1-.002,y+h*.34],[x1-.02,y+h*.5],[x0+.022,y+h*.5],[x0,y+h*.32],
    ].map(([x,y])=>[k*x,y,z-.21*(x-.867)]);
    const cap=profile(.855,.964,-.641,.982,.075),rim=profile(.816,.979,-.568,.977,.116);
    b.bridge(BLACK,cap,rim,[k*.894,.978,-.573]);
    b.face(BLACK,cap,FRONT);
    b.face(BLACK,rim,BACK);
    if(q===2){
        const edge=profile(.829,.968,-.564,.978,.09);
        b.face(MIRROR,edge,BACK);
    }
}

// Rubber skirts shield the front edge of the sills and the rear bumper.
function flaps(b,q,k,z) {
    const row=(v,y,inset)=>[[k*(.636+inset),y,v],[k*(.889-inset),y,v]];
    const upper=row(z+.387,.354,0), lip=row(z+.42,.179,0), foot=row(z+.458,.094,.009);
    for(const [a,d] of [[upper,lip],[lip,foot]]){
        const face=[...a,d[1],d[0]];
        b.press(RUBBER,face,BACK,.014,RUBBER,true);
    }
    if(q===2) {
        b.box(PLASTIC,k*.763,.18,z+.421,.252,.017,.024);
        for(const x of [.66,.766,.865])b.box(STEEL,k*x,.18,z+.435,.014,.011,.003,'Z');
        b.face(enamel,[[k*.664,.132,z+.447],[k*.784,.132,z+.447],[k*.865,.112,z+.455],[k*.703,.112,z+.455]],BACK);
    }
}
export function body(b,windowsBatch,q) {
    const glass=q?windowsBatch:b;
    // Black floor and inner wheel housings remain behind the outer shell.
    b.box(UNDER,0,.352,.014,1.116,.346,3.763);
    b.box(UNDER,0,.427,0,1.616,.439,1.566);
    if(q){
        for(const k of [-1,1]) {
            b.box(BLACK,k*.643,.192,0,.291,.073,1.614);
            for(const z of [-1.24,1.24])flaps(b,q,k,z);
        }
    }
    for(const k of [-1,1]) {
        sidewalls(b,q,k);
        windows(b,glass,q,k);
        if(q)mirrors(b,q,k);
    }
    hood(b,q);
    roof(b,q);
    screen(b,glass,q,-1);
    screen(b,glass,q,1);
}
