// Rear liftgate, engine bay closure, wraparound bumpers, rally lamps and
// the two-element wing. These anchors are also used by the world effects.
import {FRONT,BACK,side,add,by,center,finish,darken,TAU} from './panels.js';
import {enamel,band,edge,flank,hatch,nose,BLACK,UNDER,PLASTIC,RUBBER,STEEL,SEAM,DULL,ICE,DARK_RED,RED,AMBER,LIGHT,HONEY,HOT,SNOW,GRID,MARK} from './finish.js';
import {at,atlas,random} from './paint.js';
import {belt,shoulder,shell,hoodY,TAIL,LEAD} from './body.js';

export const CAR_LAMPS={
    exhaust:[-.518,.198,2.074],
    headlights:[[-.594,.625,-1.983],[.594,.625,-1.983]],
    spots:[[-.361,.638,-2.085],[-.122,.654,-2.085],[.122,.654,-2.085],[.361,.638,-2.085]],
    stop:[[-.605,.674,2.003],[.605,.674,2.003]],
};

function plate(b,f,tex,x,y,z,w,h,sign=1) {
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]];
    b.face(f,points.map(([u,v])=>[x+sign*u*w*.5,y+v*h*.5,z]),[0,0,sign],
        tex?points.map(([u,v])=>at(tex,.5+u*.5,.5-v*.5)):null);
}
function lens(b,f,x,y,z,w,h,s=1) {
    plate(b,f,atlas.tail,x,y,z,w,h,s);
}
function surround(b,f,x,y,z,w,h,corner,depth) {
    const shape=[
        [-w/2,-h/2+corner],[-w/2+corner,-h/2],[w/2-corner,-h/2],[w/2,-h/2+corner],
        [w/2,h/2-corner],[w/2-corner,h/2],[-w/2+corner,h/2],[-w/2,h/2-corner],
    ].map(([a,r])=>[x+a,y+r,z]);
    b.press(f,shape,z>0?BACK:FRONT,depth,BLACK);
}

function endWall(b,q,s) {
    const rear=s>0, z=rear?TAIL:LEAD, w=shell(z), top=shoulder(z);
    const y=belt(z), out=[0,0,s], f=rear?hatch:nose;
    const rows=[
        [.191,w-.026],[.363,w],[y-.037,w],[y-.016,w-.006],
        [y+.004,top+.026],[y+.011,top],
    ];
    const n=q===2?14:6;
    let last;
    for(let i=0;i<rows.length;i++) {
        const [h,r]=rows[i];
        const pts=Array.from({length:n+1},(_,j)=>{
            const t=j*2/n-1;
            const y=i===rows.length-1?(rear?h+.006*(1-t*t):hoodY(t*r,z)):h;
            return [r*t,y,z];
        });
        if(last)for(let j=1;j<=n;j++)b.face(f,[last[j-1],last[j],pts[j],pts[j-1]],out);
        last=pts;
    }
}

const REAR_PROFILE=[
        [.172,.804,2.008,UNDER],[.196,.842,2.036,BLACK],
        [.242,.864,2.054,hatch],[.331,.87,2.057,hatch],
        [.342,.872,2.061,BLACK],[.384,.872,2.06,PLASTIC],
        [.392,.867,2.051,BLACK],[.443,.86,2.022,hatch],
        [.459,.831,1.976,hatch],[.458,.754,1.944,RUBBER],
    ];

function bumper(b,q,s) {
    const rear=s>0, paint=rear?hatch:nose;
    const rows=rear?REAR_PROFILE:[
        [.168,.819,2.043,UNDER],[.185,.855,2.067,BLACK],
        [.201,.861,2.053,PLASTIC],[.259,.851,2.028,paint],
        [.369,.854,2.035,paint],[.398,.849,2.049,paint],
        [.423,.851,2.052,BLACK],[.471,.849,2.047,PLASTIC],
        [.486,.836,2.018,BLACK],[.501,.792,1.928,paint],
    ];
    const cuts=q===2?[0,.357,.672,.804,.891,.947,.985,1]:[0,.817,.968,1];
    let last;
    for(let i=0;i<rows.length;i++){
        const [y,w,d,f]=rows[i],drop=rear?.137:.151;
        const arc=(a,k)=>[k*a*w,y,s*(d-drop*Math.max(0,(a-.793)*4.83)**3)];
        const pts=[...cuts.slice(1).reverse().map(t=>arc(t,-1)),...cuts.map(t=>arc(t,1))];
        if(last) {
            for(let j=1;j<pts.length;j++){
                const v=(pts[j][0]+pts[j-1][0])*.5;
                const aim=[v*Math.abs(v)**2,(rows[i-1][2]-d)*5,s];
                b.face(f,[last[j-1],last[j],pts[j],pts[j-1]],aim);
            }
            for(const k of [-1,1]){
                const j=k<0?0:pts.length-1,p=pts[j],a=last[j];
                b.face(f===paint?flank(k):f,[a,p,[p[0],p[1],1.713*s],[a[0],a[1],1.713*s]],side(k));
            }
        }
        last=pts;
    }
    if(!q)return;
    for(const k of [-1,1]){
        if(rear) {
            surround(b,BLACK,.686*k,.282,2.063,.149,.062,.015,.07);
            lens(b,DARK_RED,k*.687,.282,2.067,.123,.039);
        } else {
            surround(b,BLACK,.628*k,.322,-2.042,.231,.105,.021,.081);
            plate(b,GRID,atlas.grille,.628*k,.323,-2.043,.201,.081,-1);
        }
    }
    if(!rear) {
        surround(b,BLACK,0,.309,-2.039,.819,.149,.014,.032);
        plate(b,GRID,atlas.grille,0,.307,-2.041,.789,.133,-1);
        if(q===2)for(let i=-5;i<=5;i++)b.box(DULL,i*.067,.306,-2.047,.008,.127,.013);
    }
}

function taillights(b,q) {
    for(const [x,y,z] of CAR_LAMPS.stop) {
        const k=Math.sign(x);
        // One black gasket, one pressed lip, four separate prismatic lenses.
        surround(b,BLACK,x,y,z-.016,.411,.202,.028,.041);
        surround(b,DARK_RED,x,y,z-.009,.388,.173,.016,.018);
        lens(b,RED,x-.002*k,y+.013,z,.206,.115);
        lens(b,AMBER,x+.143*k,y+.013,z-.001,.064,.115);
        lens(b,ICE,x-.146*k,y+.013,z-.001,.066,.115);
        lens(b,RED,x,y-.062,z-.001,.35,.022);
        if(q) {
            for(const a of [-.107,.106])b.box(BLACK,x+k*a,y+.012,z+.001,.007,.123,.008,'xXyzZY');
            for(const h of [-.046,.01,.067]){
                b.box(h<0?DARK_RED:BLACK,x,y+h,z+.001,.363,h<0?.009:.004,.007,'xXYZ');
            }
            if(q===2){
                for(let j=-4;j<=4;j++)b.box(RED,x+j*.022,y+.032,z+.004,.01,.008,.004,'Z');
                for(const a of [-.182,.182])b.tube(DULL,[x+k*a,y,z-.008],[x+k*a,y,z-.001],.005,6);
            }
        }
    }
    // Cream rally plate sits in a small embossed steel panel.
    surround(b,BLACK,-.036,.636,1.987,.496,.267,.023,.049);
    surround(b,DULL,-.036,.636,1.994,.465,.235,.011,.014);
    plate(b,MARK,atlas.number,-.036,.636,1.996,.446,.223);
    surround(b,BLACK,-.036,.801,1.979,.375,.073,.017,.024);
    plate(b,MARK,atlas.badge,-.036,.803,1.981,.294,.053);
    if(!q)return;
    for(const k of [-1,1]){
        const a=t=>[k*t[0],t[1],t[2]||1.966];
        b.pipe(SEAM,[[.308,.473],[.416,.487],[.45,.541],[.452,.579],
            [.413,.598],[.402,.743],[.445,.781],[.634,.787],[.702,.852],[.709,.915]].map(a),.004,5,false);
        b.tube(BLACK,[k*.644,.91,1.954],[k*.703,.936,1.814],.006,6);
        b.box(HONEY,-.036+k*.148,.764,1.98,.034,.008,.021,'yZ');
        b.tube(PLASTIC,[-.036+k*.216,.637,1.985],[-.036+k*.216,.637,1.999],.0065,6);
    }
    b.box(SEAM,0,.471,1.969,.622,.008,.012,'Z');
    b.box(PLASTIC,0,.876,1.978,1.402,.031,.067,'xXyYZ');
}

function headlights(b,q) {
    // The strips immediately beside the lamps are indicators.
    surround(b,BLACK,0,.623,-1.968,1.514,.257,.034,.052);
    plate(b,GRID,atlas.grille,0,.62,-1.972,.813,.226,-1);
    for(const [x,y,z] of CAR_LAMPS.headlights) {
        const k=Math.sign(x);
        surround(b,DULL,x,y,z+.004,.344,.208,.021,.022);
        lens(b,LIGHT,x-.016*k,y,z,.281,.173,-1);
        lens(b,AMBER,x+.141*k,y,z,.041,.17,-1);
        if(q) {
            b.box(BLACK,x+.119*k,y,z-.003,.009,.193,.008);
            b.box(PLASTIC,x-.014*k,y-.003,z-.006,.007,.164,.009);
            b.box(BLACK,x,y+.095,z-.004,.334,.012,.008);
            if(q===2) {
                b.box(AMBER,k*.819,.648,-1.787,.039,.037,.087);
                for(const d of [-.156,.156])b.tube(STEEL,[x+d,y,z+.004],[x+d,y,z-.004],.006,6);
            }
        }
    }
    b.box(BLACK,0,.492,-1.995,.954,.043,.115);
    const n=q===2?22:q?12:7;
    for(const p of CAR_LAMPS.spots) {
        const r=Math.abs(p[0])<.2?.112:.104;
        if(q) {
            b.turned(BLACK,p,FRONT,[[-.128,r*.6],[-.088,r*.957],[-.035,r*1.01]],n,false);
            b.turned(STEEL,p,FRONT,[[-.035,r*1.01],[-.014,r],[-.007,r*.906]],n,false);
            b.tube(DULL,add(p,[0,-.074,.042]),add(p,[0,-.165,.079]),.019,6);
        }
        const ring=Array.from({length:n},(_,i)=>[Math.cos(TAU*i/n),Math.sin(TAU*i/n)]);
        b.face(LIGHT,ring.map(([a,c])=>add(p,[a*r*.914,c*r*.914,.005])),FRONT,
            ring.map(([a,c])=>at(atlas.spot,.5-.5*a,.5-.5*c)));
        if(q===2) {
            for(const v of [-1,1]){
                const end=add(p,[v*r*.972,.012,.016]);
                b.turned(DULL,end,FRONT,[[-.011,.008],[.011,.008]],7);
            }
        }
    }
}

function outlet(b,q) {
    const p=CAR_LAMPS.exhaust,n=q===2?18:q?10:7;
    b.turned(DULL,p,BACK,[[-.389,.042],[-.211,.057],[-.048,.057]],n,false);
    b.turned(STEEL,p,BACK,[[-.049,.057],[-.007,.057],[0,.054],[0,.046]],n,false);
    b.turned(BLACK,p,BACK,[[0,.046],[-.016,.044]],n,false);
    b.turned(HOT,p,BACK,[[-.018,.044],[-.015,.043]],n);
    if(q===2) {
        b.tube(PLASTIC,[-.53,.22,1.942],[-.543,.375,1.922],.021,6);
        // A forged tow eye recessed into the diffuser.
        const ring=Array.from({length:13},(_,i)=>[.424+.045*Math.cos(i*TAU/12),.158+.041*Math.sin(i*TAU/12),2.017]);
        b.pipe(enamel,ring,.011,7,false);
        b.tube(BLACK,[.424,.196,2.016],[.424,.158,1.884],.02,6);
    }
}

export function ends(b,q) {
    for(const s of [-1,1]){
        endWall(b,q,s);
        bumper(b,q,s);
    }
    taillights(b,q);
    headlights(b,q);
    outlet(b,q);
}
function wingElement(b,x,y,z,width,chord,thick,finish) {
    const foil=(a)=>[
        [x+a,y,z],[x+a,y+.042*chord,z+.077*chord],[x+a,y+.036*chord,z+.49*chord],
        [x+a,y+.103*chord,z+chord],[x+a,y+.096*chord-thick*.487,z+chord],
        [x+a,y-.814*thick,z+.43*chord],[x+a,y-.773*thick,z+.128*chord],
    ];
    const l=foil(-width/2),r=foil(width/2);
    b.bridge(finish,l,r,[x,y-.35*thick,z+.455*chord]);
    for(const [k,row] of [[-1,l],[1,r]]) {
        const c=center(row);
        for(let i=0;i<row.length;i++)b.face(BLACK,[c,row[i],row[(i+1)%row.length]],side(k));
    }
}

export function wing(b,q) {
    wingElement(b,0,1.432,1.386,1.668,.285,.044,BLACK);
    wingElement(b,0,1.326,1.412,1.665,.254,.038,PLASTIC);
    b.box(BLACK,0,1.459,1.67,1.671,.024,.016);
    for(const k of [-1,1]) {
        const fin=[[1.344,1.463],[1.432,1.481],[1.684,1.48],[1.711,1.446],[1.684,1.284],
            [1.546,1.276],[1.411,1.309]].map(([z,y])=>[k*.842,y,z]);
        b.press(PLASTIC,fin,side(k),.022,BLACK,true);
        const outer=[[1.258,1.339],[1.309,1.446],[1.523,1.439],[1.533,1.31],
            [1.524,1.18],[1.492,1.176]].map(([z,y])=>[k*.616,y,z]);
        b.press(BLACK,outer,side(k),.024,PLASTIC,true);
        b.tube(BLACK,[k*.617,1.169,1.486],[k*.612,1.327,1.551],.021,5);
        if(q) {
            b.box(BLACK,k*.337,1.379,1.555,.012,.124,.085);
            b.box(edge,k*.795,1.455,1.68,.041,.016,.005,'Z');
            for(const z of [1.456,1.619]) {
                const end=[k*.841,z>1.5?1.339:1.425,z];
                b.tube(STEEL,end,add(end,[k*.008,0,0]),.009,7);
            }
            if(q===2){
                b.box(band,k*.589,1.457,1.679,.299,.011,.003,'Z');
                b.tube(PLASTIC,[k*.616,1.181,1.497],[k*.606,1.345,1.258],.021,6);
            }
        }
    }
}

function bumperSurface(x,y) {
    let n=1;
    while(n<REAR_PROFILE.length-2&&REAR_PROFILE[n][0]<y)n++;
    const [a,w,d]=REAR_PROFILE[n-1], [c,v,r]=REAR_PROFILE[n];
    const t=Math.max(0,Math.min(1,(y-a)/(c-a)));
    const width=w+(v-w)*t;
    const turn=Math.max(0,(Math.abs(x)/width-.793)*4.83);
    return d+(r-d)*t-.137*turn**3;
}

export function accretion(b,q) {
    if(!q)return;
    const r=random(121429), snow=[SNOW,darken(SNOW,.772),darken(SNOW,.866),darken(SNOW,.934)];
    const amount=q===2?76:9;
    for(const k of [-1,1]){
        for(let i=0;i<amount;i++){
            const t=r(),ym=Math.max(0,1-t*t*1.52),y=.203+ym*r()**1.36*.224;
            const x=k*(.758-.367*t);
            if(y<.285&&Math.abs(x+.518)<.101)continue;
            if(y<.241&&Math.abs(x-.424)<.076)continue;
            if(Math.abs(y-.282)<.042&&Math.abs(Math.abs(x)-.686)<.09)continue;
            const rad=.006+.021*r()**1.63, f=snow[Math.floor(r()*snow.length)];
            const chips=Array.from({length:6},(_,j)=>{
                const a=j*TAU/6;
                const u=x+Math.cos(a)*rad*(1.104+r()*.655),v=y+Math.sin(a)*rad*(.44+r()*.67);
                return [u,v,bumperSurface(u,v)-.002];
            });
            const c=[x,y,bumperSurface(x,y)+.002+rad*.331];
            for(let j=0;j<chips.length;j++)b.face(f,[c,chips[j],chips[(j+1)%chips.length]],BACK);
        }
        if(q===2){
            for(const z of [-1.24,1.24]){
                for(let i=0;i<12;i++){
                    const d=.392+r()*.056,w=.011+.028*r();
                    const x=k*(.715+r()*.154),p=[x,.226+.154*r(),z+d];
                    b.oval(snow[Math.floor(r()*snow.length)],p,[w*1.28,w*.81,w],5,3);
                }
            }
        }
    }
}
