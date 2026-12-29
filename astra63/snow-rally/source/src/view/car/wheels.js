// 15 inch wells, a white shallow-dish rally rim and directional snow tread.
import {TAU,add,normal,side,finish} from './panels.js';
import {BLACK,DULL,PLASTIC,RUBBER,STEEL} from './finish.js';
import {at,atlas} from './paint.js';

const TYRE=finish(0xffffff,.845,.026,.067);
const WALL=finish(0xffffff,.747,.017,.066);
const DISH=finish(0xffffff,.318,.183,.47);
const BLOCK=finish(0x2a2e36,.812,.019,.056);
const POCKET=finish(0x141721,.792,.043,.039);

function tread(b,k,count) {
    // Each sipe changes direction across the centreline. The shoulders
    // are a little narrower, leaving two continuous circumferential grooves.
    const point=(x,t,r)=>[k*x,Math.cos(t)*r,Math.sin(t)*r];
    for(let i=0;i<count;i++)for(let lane=0;lane<4;lane++){
        const s=lane<2?-1:1,outer=lane===0||lane===3;
        const x=s*(outer?.054:.005),z=s*(outer?.096:.047);
        const a=(i+(lane%2)*.437)*TAU/count,c=a+TAU/count*.771,d=.095*k*(outer?.684:1);
        const tile=r=>[point(x,a,r),point(x,c,r),point(z,c+d,r),point(z,a+d,r)];
        const p=tile(.325),q=tile(.315);
        b.face(BLOCK,p,[0,Math.cos(a+.1),Math.sin(a+.1)]);
        b.face(POCKET,[p[0],p[1],q[1],q[0]],side(-k*s));
        b.face(PLASTIC,[p[2],p[3],q[3],q[2]],side(k*s));
        b.face(RUBBER,[p[1],p[2],q[2],q[1]],[0,-Math.sin(c),Math.cos(c)]);
        b.face(RUBBER,[p[0],p[3],q[3],q[0]],[0,Math.sin(a),-Math.cos(a)]);
    }
}
export function wheel(b,q,k,place=[0,0,0]) {
    const n=q===2?44:q?20:12;
    const pos=(x,r,t)=>[place[0]+x*k,place[1]+r*Math.cos(t),place[2]+r*Math.sin(t)];
    const tex=([x,y,z])=>at(atlas.wheel,.5-k*(z-place[2])/.65,.5-(y-place[1])/.65);
    const circles=q===2?[
        [-.103,.196],[-.117,.252],[-.118,.287],[-.091,.318],
        [.091,.318],[.111,.309],[.118,.286],[.121,.262],[.114,.227],
        [.111,.218],[.121,.212],[.12,.204],[.099,.196],[.093,.165],[.086,.092],[.108,.066],
    ]:q?[
        [-.105,.223],[-.111,.283],[-.084,.325],[.088,.325],
        [.114,.297],[.118,.248],[.11,.22],[.111,.198],[.092,.106],
    ]:[[-.102,.281],[-.094,.325],[.091,.325],[.114,.288],[.113,.069]];
    const rings=circles.map(([x,r])=>Array.from({length:n},(_,i)=>pos(x,r,TAU*i/n)));
    b.face(BLACK,rings[0],side(-k));
    for(let i=1;i<circles.length;i++) {
        const [x0,r0]=circles[i-1],[x1,r1]=circles[i],a=rings[i-1],d=rings[i];
        const radius=(r0+r1)*.5;
        const rolling=x0<0&&x1>0, dark=x1<0;
        const mat=rolling?TYRE:dark?RUBBER:radius>.221?WALL:DISH;
        for(let j=0;j<n;j++){
            const l=(j+1)%n,p=[a[j],a[l],d[l],d[j]];
            const outward=t=>normal([k*(r0-r1),Math.cos(t)*(x1-x0),Math.sin(t)*(x1-x0)]);
            const m=outward(TAU*j/n),u=outward(TAU*l/n);
            const repeats=q>1?11:Math.round(n/3),v=(j%repeats)/repeats,w=v+1/repeats;
            const uv=rolling?[at(atlas.rubber,0,v),at(atlas.rubber,0,w),at(atlas.rubber,1,w),at(atlas.rubber,1,v)]:dark?null:p.map(tex);
            b.face(mat,p,m,uv,[m,u,u,m]);
        }
    }
    const last=rings[rings.length-1];
    b.face(DISH,last,side(k),last.map(tex));
    if(q!==2)return;
    tread(b,k,31);
    // Five sunk nuts, a central hub cover and valve.
    const hub=[k*.109,0,0];
    b.turned(DULL,hub,side(k),[[0,.039],[.009,.038],[.016,.031]],14);
    const cap=Array.from({length:14},(_,j)=>pos(.126,.031,TAU*j/14));
    b.face(DISH,cap,side(k),cap.map(tex));
    for(let i=0;i<5;i++){
        const t=TAU*i/5,a=pos(.099,.054,t);
        b.turned(BLACK,a,side(k),[[0,.017],[.009,.016]],8);
        b.turned(STEEL,a,side(k),[[.009,.011],[.018,.011]],6);
    }
    const valve=pos(.112,.203,1.832);
    b.tube(BLACK,valve,add(valve,[k*.017,.006,0]),.004,5);
}
