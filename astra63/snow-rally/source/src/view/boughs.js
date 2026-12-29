import * as T from '../../lib/three.module.js';
import {canvas} from './assets.js';
import {random,mix,clamp,smooth,TAU} from '../core/math.js';

function brush(c,rnd) {
    c.lineCap=c.lineJoin='round';
    function line(x,y,u,v,size,col) {
        c.strokeStyle=col;
        c.lineWidth=size;
        c.beginPath();
        c.moveTo(x,y);
        c.lineTo(u,v);
        c.stroke();
    }
    function trunk(x,y,h,diameter,colour) {
        c.fillStyle=colour;
        c.beginPath();
        c.moveTo(x-.63*diameter,y);
        c.lineTo(x-1,y-h);
        c.lineTo(x+1.4,y-h);
        c.lineTo(x+.58*diameter,y);
        c.fill();
    }
    // Draw the twiglets as several paths at different depths. The
    // clusters taper towards the tip and collect snow on their top side.
    function branch(x,y,w,h,near,level,ice,light) {
        const d=Math.sign(w);
        const length=Math.hypot(w,h);
        const bough=clamp(.19*length,4,36);
        const arc=(.16+rnd()*.23)*bough;
        const size=Math.max(2.6,.19*bough);
        const pos=(t)=>[x+w*t,y+h*t+Math.sin(Math.PI*t)*arc];
        const pine=new Path2D(),dark=new Path2D(),shoots=new Path2D(),needles=new Path2D();
        const pale=new Path2D(),clumps=new Path2D(),white=new Path2D();
        pine.moveTo(x,y);
        pine.quadraticCurveTo(x+w*.6,y+h*.68+1.65*arc,x+w,y+h);
        const count=4+Math.floor(length*.095);
        for (let i=0;i<=count;i++) {
            const t=clamp((i+.76*rnd())/(count+1),.065,1);
            const [px,py]=pos(t);
            const sway=(.45+rnd()*.9)*(.28+.86*(1-t*t))*bough;
            const fall=level*.62+.4+rnd()*.83;
            let tx=px+d*sway*.36,ty=py+sway*fall;
            dark.moveTo(px,py);
            dark.quadraticCurveTo(tx+d*.32*sway,py+1,tx,ty);
            const high=rnd()>.27;
            if (high) {
                tx=px+d*(.85+rnd()*.4)*sway;
                ty=py-sway*(.18+rnd()*.5)*(1-level*.64);
                shoots.moveTo(px,py);
                shoots.lineTo(tx,ty);
            }
            const n=4+Math.floor(sway*.23);
            for(let j=0;j<n;j++){
                const k=rnd();
                const a=mix(px,tx,k),b=mix(py,ty,k);
                const r=(.45+.56*rnd())*(.2+.49*(1-k))*sway+1;
                needles.moveTo(a,b);
                needles.lineTo(a+d*r*(rnd()*1.7-.41),b+r*(rnd()*1.88-.76));
            }
            if (rnd()<ice*.83+.16) {
                const snow=clamp(sway*.27,1.3,9.3)*(.34+.68*ice);
                const a=px-d*size*.48,b=py-size*.53;
                const end=high?tx:px+d*.35*sway,lift=high?ty:py;
                pale.moveTo(a,b);
                pale.lineTo(end,lift);
                for (let o=0;o<4;o++) {
                    const f=o*.25+.16*rnd(),r=snow*(.55+.67*rnd());
                    const sx=mix(a,end,f)+d*r*.44,sy=mix(b,lift,f)-r*(.55+.3*rnd());
                    clumps.moveTo(sx-r,sy);
                    clumps.bezierCurveTo(sx-r*1.1,sy-r*1.53,sx+r*1.5,sy-r,sx+r,sy+.6);
                    clumps.bezierCurveTo(sx+r,sy+r*1.38,sx-r,sy+r,sx-r,sy);
                    if (o===2 || rnd()<.5) {
                        white.moveTo(sx-.6*r,sy-.41*r);
                        white.lineTo(sx+.59*r,sy-.72*r);
                    }
                }
            }
        }
        const stroke=(path,size,colour)=>{
            c.strokeStyle=colour;
            c.lineWidth=size;
            c.stroke(path);
        };
        stroke(pine,size*1.04,'#1a262a');
        stroke(dark,.68*size,near?'#172929':'#101d23');
        stroke(shoots,size*.72,near?'#2a4340':'#1c2b2e');
        stroke(needles,1.48+size*.095,near?(light?'#3e5549':'#29413d'):'#1b3030');
        const shade=near?(light?'#bdcad5':'#8296a7'):'#596c83';
        stroke(pale,size*.9,shade);
        c.fillStyle=shade;
        c.fill(clumps);
        stroke(white,Math.max(1,size*.39),near?(light?'#fff5dc':'#c3d3de'):'#869bb0');
    }

    function conifer(kind) {
        const wide=[1.05,.8,1,.85,1.08,.97][kind];
        const ice=[.92,.52,.78,.26,1,.6][kind];
        const end=[.91,.79,.96,.62,.94,.81][kind];
        const tall=kind===3 || kind===5;
        const trunkX=258;
        const spine=t=>trunkX+Math.sin(t*7+kind)*4+Math.sin(t*19)*1.3;
        trunk(trunkX,1024,996,tall?26:19,'#2c2523');
        trunk(trunkX-2,1024,946,tall?18:11,'#645547');
        trunk(trunkX+3,1024,986,tall?13:9,'#292327');
        for (let i=0;i<97;i++) {
            const y=rnd()*900+87,x=trunkX+rnd()*14-8;
            line(x,y,x-1,y+2+rnd()*14,rnd()*2+.45,rnd()>.5?'#5c4c43':'#191f24');
        }
        for (let k=0;k<11;k++) {
            const y=610+rnd()*341;
            const dir=rnd()<.5?-1:1;
            const r=rnd()*72;
            line(trunkX,y,trunkX+dir*r,y+r*.25,1.5+rnd()*1.9,'#2a292c');
        }
        const branches=[];
        let orbit=.4;
        for (let i=0;i<33;i++) {
            const t=(i+1)/34;
            const y=22+931*end*t;
            const breadth=wide*(12+201*Math.pow(t,.77))*(tall?Math.sin(.19+t*2)*.49+.51:1);
            orbit+=1.28+rnd()*.73;
            const count=4+Math.round(rnd()*3);
            for (let j=0;j<count;j++) {
                const angle=orbit+TAU*(j+rnd()*.42)/count;
                const depth=Math.cos(angle);
                let width=breadth*(.69+rnd()*.34);
                const x=Math.sin(angle);
                let drop=width*(.02+.32*t+rnd()*.28-.15)+Math.sin(t*32)*.063*breadth;
                if (kind===3) drop*=.49;
                branches.push({x:spine(t)+x*3,y:y+t*(rnd()-.5)*53,w:x*width,h:drop+depth*width*.16,t,depth});
            }
        }
        branches.sort((a,b)=>a.depth-b.depth);
        for (const b of branches) {
            branch(b.x,b.y,b.w,b.h,b.depth>-.23,b.t,ice*(.82+.31*rnd()),b.w>0 && rnd()>.25 || rnd()<.14);
        }
        for (let i=0;i<14;i++) {
            const h=i*2.7;
            line(trunkX,23+h,trunkX+(rnd()-.5)*(h+8),5+h+rnd()*8,1.3,i%3?'#293831':'#d6e0e5');
        }
    }

    function aspen(kind) {
        const lean=kind===6?-1:1;
        function fork(x,y,a,l,r,n) {
            const u=x+l*Math.sin(a),v=y-l*Math.cos(a);
            const kx=mix(x,u,.57)+rnd()*l*.18-l*.09,ky=mix(y,v,.58)+rnd()*3;
            const wood=n>4?'#494447':'#3e3939';
            line(x,y,kx,ky,r,wood);line(kx,ky,u,v,r*.8,wood);
            if (n>1) {
                line(x+r*.26,y,kx+r*.17,ky-r*.1,r*.48,n>4?'#d1d2cb':'#aaa497');
                line(kx+r*.17,ky-r*.1,u+.8,v-.3,r*.4,'#c7c7bf');
            }
            if (n>3) for(let j=0;j<7;j++) {
                const t=rnd();
                const p=mix(x,kx,t),q=mix(y,ky,t);
                line(p-r*.38,q,p+.16*r,q+rnd()*2,r*.18,'#2e2f30');
            }
            if (n<=0) return;
            const q=clamp(a*.94+(rnd()-.5)*.49,-1.7,1.7);
            fork(u,v,q,l*(.69+.19*rnd()),r*.74,n-1);
            const b=q+(rnd()>.5?1:-1)*(.38+rnd()*.57);
            fork(kx,ky,b,l*(.47+.31*rnd()),r*.49,n-1);
            if (rnd()<.44) fork(u,v,q*.22+(rnd()-.5)*1.56,l*.69,Math.max(.95,r*.45),n-1);
        }
        trunk(256,1024,576,31,'#645852');
        fork(256,1024,.037*lean,219,31,9);
        for (let i=0;i<14;i++) {
            const u=256+lean*rnd()*21;
            const v=756-i*31;
            line(256,v+34,u,v,13-i*.74,'#acaaa3');
            fork(u,v,(i%2?1:-1)*(.24+rnd()*.74),70+rnd()*42,4+rnd()*4,5);
        }
    }
    return i=>i<6?conifer(i):aspen(i);
}

export function paintTrees() {
    const atlas=canvas(2048,2048,c=>{
        const draw=brush(c,random(17198));
        for (let i=0;i<8;i++) {
            c.save();
            c.translate((i%4)*512,Math.floor(i/4)*1024);
            c.beginPath();
            c.rect(3,3,506,1018);
            c.clip();
            draw(i);
            c.restore();
        }
    });
    atlas.anisotropy=2;
    atlas.userData.persistent=true;
    return atlas;
}
