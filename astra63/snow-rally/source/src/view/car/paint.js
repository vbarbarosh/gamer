// Original liveries for the Vantor RT4. The same local paint masks fit
// three levels of bodywork. They never depend on network fonts or images.
import * as T from '../../../lib/three.module.js';
import {unit} from './panels.js';

export const PAINTS=[
    ['#f33712','#fff1cf','#0b2241'],
    ['#166db6','#e8f4fa','#f24821'],
    ['#ffb317','#172b47','#fff7db'],
    ['#117059','#fff0cd','#f07d22'],
    ['#f6ead7','#e83d23','#194985'],
];
const RIVALS=[
    ['#178ca3','#fff8e0','#203e62'],
    ['#f6b717','#191f33','#fdf7df'],
    ['#2d408a','#e9edfa','#db4a27'],
    ['#428233','#f7f1cf','#243338'],
    ['#e8e5ce','#214570','#f74817'],
];
const NUMBERS=['27','08','43','11','62','95'];
const BLUE='#14273d', PAPER='#fff7e2', INK='#142033', HONEY='#ffc343';
export const atlas={
    left:[8,8,1440,448],right:[8,472,1440,448],
    wheel:[1464,8,576,576],rubber:[1464,594,576,236],banner:[1464,842,576,78],
    top:[8,936,724,1104],back:[744,936,924,598],front:[744,1546,924,494],
    spot:[1684,941,356,356],tail:[1684,1310,356,136],grille:[1684,1458,356,138],
    number:[1684,1610,356,182],badge:[1684,1806,356,72],
    base:[1684,1900,76,136],band:[1776,1900,76,136],edge:[1868,1900,76,136],white:[1960,1900,80,136],
};
export function at(rect,u,v) {
    return [(rect[0]+rect[2]*unit(u))/2048,1-(rect[1]+rect[3]*unit(v))/2048];
}
export const UV={
    side:k=>([x,y,z])=>at(k<0?atlas.left:atlas.right,.5-k*z/4.2,(1.49-y)/1.35),
    top:([x,y,z])=>at(atlas.top,.5+x/1.86,.5+z/4.2),
    rear:([x,y])=>at(atlas.back,.5+x/1.86,(1.49-y)/1.35),
    front:([x,y])=>at(atlas.front,.5-x/1.86,(1.024-y)/.9),
    constant:key=>()=>at(atlas[key],.5,.5),
};
export function palette(index,paint) {
    const n=1+(Math.abs(index)-1)%RIVALS.length;
    return index?RIVALS[n-1]:PAINTS[Math.abs(paint)%PAINTS.length];
}
export function random(seed) {
    let v=seed|0;
    return ()=>((v=Math.imul(v,1664525)+1013904223|0)>>>0)/4294967296;
}

function text(g,s,x,y,w,h,colour,bold=true,slant=0) {
    g.save();
    g.translate(x,y);
    g.font=(bold?'900 ':'600 ')+'100px Arial, sans-serif';
    const width=g.measureText(s).width;
    g.transform(w/width,0,-slant*h/72,h/72,0,0);
    g.textBaseline='alphabetic';
    g.textAlign='center';
    g.fillStyle=colour;
    g.fillText(s,-slant*36*width/72*h/w,36);
    g.restore();
}
function poly(g,c,...points) {
    g.fillStyle=c;
    g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    g.closePath();
    g.fill();
}
function circle(g,x,y,r,c) {
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
}
function plaque(g,x,y,w,h,r,c) {
    const a=x-w/2,b=x+w/2,d=y-h/2,e=y+h/2;
    g.fillStyle=c;
    g.beginPath();g.moveTo(a+r,d);
    g.arcTo(b,d,b,e,r);g.arcTo(b,e,a,e,r);
    g.arcTo(a,e,a,d,r);g.arcTo(a,d,b,d,r);
    g.closePath();g.fill();
}
// An offset compass and summit, repeated on the hood, glass and mudflaps.
function mark(g,x,y,w,h,a,b) {
    g.save();g.translate(x,y);g.scale(w,h);
    poly(g,a,[-.5,.41],[.087,-.5],[.467,.41],[.208,.41],[.045,-.088],[-.261,.41]);
    poly(g,b,[-.4,-.157],[-.192,-.157],[-.08,.099],[-.235,.314]);
    poly(g,b,[-.157,.454],[.099,.084],[.178,.454]);
    g.restore();
}

function raceNumber(g,x,y,w,h,number,tilt) {
    g.save();
    g.translate(x,y);g.rotate(tilt);
    plaque(g,0,0,w,h,w*.048,BLUE);
    plaque(g,0,h*.059,w*.976,h*.86,w*.035,PAPER);
    text(g,'NORDARC',-w*.066,-h*.414,w*.517,h*.084,PAPER,true,.2);
    mark(g,w*.358,-h*.411,w*.099,h*.099,HONEY,PAPER);
    text(g,number,0,h*.049,w*.816,h*.716,INK,true,.123);
    g.restore();
}

// Paste fine grit over the broad, semi-translucent streaks. The bare areas
// between patches matter as much as the white at the wake of a tyre.
function slush(g,random,x,y,w,h,dx,dy,many=630) {
    const colors=['#d0d5d9','#9ea6ae','#e8eaec','#b2bbc5','#f5f8fb','#c6d1de'];
    g.save();
    g.translate(x,y);
    for(let i=0;i<many;i++){
        const big=i<many*.12, v=random()**1.95;
        const u=(random()+random()-1)*(.51+v*.49);
        const a=u*w+dx*v,b=dy*v+Math.sin(u*19)*h*.16+(random()-.5)*h*(v+.78);
        const size=(big?.013:.0022)+random()**3*(big?.042:.014)*(1.09-v*.55);
        const tint=colors[Math.floor(random()*colors.length)];
        if(big) {
            // Frozen grit gathers in torn streaks, with a damp edge
            // under the irregular crust and grains along the wake.
            const skew=dx*.49, spots=[];
            for(let j=0;j<9;j++){
                const t=2*Math.PI*j/9;
                const u=Math.cos(t)*size*(1.14+random()*.66),v=Math.sin(t)*size*(.42+.55*random());
                spots.push([a+u+skew*v,b+v]);
            }
            g.globalAlpha=.16;
            poly(g,'#495d72',...spots.map(([u,v])=>[u+.002,v+.004]));
            g.globalAlpha=.21+.44*random();
            poly(g,tint,...spots);
            g.fillStyle='#e3eef9';
            for(const [u,v] of spots) {
                const f=.002+random()*.003;
                g.fillRect(u,v,f,f*.56);
            }
        } else {
            g.globalAlpha=.26+random()*.68;
            g.fillStyle=tint;
            g.beginPath();
            g.ellipse(a,b,size,size*(.37+random()*.71),random()*.81-.415,0,Math.PI*2);
            g.fill();
        }
    }
    g.restore();
}
function side(g,k,p,number,rand) {
    const [paint,cream,navy]=p, z=t=>2.1-k*t;
    g.fillStyle=paint;g.fillRect(0,0,4.2,1.35);
    // The scarf stripes sweep up over the rear haunches. The darker rail
    // remains on the low side of the cream stripe on both flanks.
    function stripe(c,y,d) {
        const points=[[-2.15,1.136],[-.27,1.088],[.395,1.047],[1.29,.715],[2.12,.686]];
        poly(g,c,...points.map(([a,b])=>[z(a),b+y]),...points.slice().reverse().map(([a,b])=>[z(a),b+y+d]));
    }
    stripe(navy,-.044,.239);
    stripe(cream,-.036,.15);
    stripe(cream,.219,.024);
    stripe(cream,-.079,.014);
    const x=z(-.131);
    raceNumber(g,x,.878,.536,.517,number,0);
    const a=z(.642),b=z(-.507);
    mark(g,a,.692,.153,.102,PAPER,navy);
    text(g,'VANTOR',a,.782,.274,.049,PAPER,true,.144);
    text(g,'SPORT',a,.839,.164,.033,PAPER,true,.203);
    plaque(g,b,.681,.216,.087,.013,HONEY);
    text(g,'SUMMIT',b,.681,.19,.042,BLUE);
    plaque(g,b,.794,.208,.082,.01,PAPER);
    text(g,'A8',b,.794,.149,.061,INK,true,.226);
    plaque(g,b,.911,.211,.071,.008,INK);
    text(g,'Z E N I T',b,.911,.175,.038,PAPER);
    if(k<0)text(g,'FOUR',z(1.661),.754,.203,.04,navy,true,.244);
    else{
        const x=z(1.692),y=.762;
        circle(g,x,y,.059,'#151826');
        circle(g,x,y,.053,'#bec1bc');
        circle(g,x,y,.047,'#454857');
        circle(g,x,y,.031,'#061025');
        circle(g,x,y,.024,'#939ca7');
        plaque(g,x,y,.034,.013,.004,'#101627');
        for(let i=0;i<6;i++) {
            const a=i*Math.PI/3;
            circle(g,x+.04*Math.cos(a),y+.04*Math.sin(a),.004,'#e1e4dc');
        }
    }
    text(g,'TURBO',z(-1.594),.742,.184,.043,PAPER,true,.206);
    g.fillStyle='#06102566';g.fillRect(.024,1.244,4.151,.095);
    for(const hub of [-1.24,1.24]){
        slush(g,rand,z(hub+.46),1.223,.233,.123,-k*.428,-.295,920);
        slush(g,rand,z(hub+.467),1.291,.244,.092,-k*.346,-.152,444);
    }
    slush(g,rand,2.1,1.274,.877,.086,-k*.31,-.137,1130);
}
function ribbon(g,p) {
    const [,cream,navy]=p;
    g.fillStyle=cream;g.fillRect(1.103,-.2,.254,5.1);
    g.fillStyle=navy;g.fillRect(1.279,-.2,.097,5.1);
    g.fillStyle=cream;g.fillRect(1.396,-.2,.021,5.1);
    g.fillStyle=navy;g.fillRect(1.069,-.2,.012,5.1);
}
function roof(g,p,number) {
    g.fillStyle=p[0];g.fillRect(0,0,1.86,4.2);
    ribbon(g,p);
    g.save();g.translate(.774,.679);g.rotate(Math.PI);
    raceNumber(g,0,0,.427,.368,number,-.051);
    g.restore();
    g.save();g.translate(.753,2.481);g.rotate(Math.PI);
    raceNumber(g,0,0,.652,.603,number,.016);
    g.restore();
    for(const k of [-1,1]){
        g.save();g.translate(.93+k*.588,.58);g.rotate(-k*Math.PI/2);
        text(g,'VANTOR',0,0,.461,.089,PAPER,true,.189);g.restore();
    }
}
function rear(g,p,rand) {
    g.fillStyle=p[0];g.fillRect(0,0,1.86,1.35);
    ribbon(g,p);

    text(g,'RT4',.373,.912,.182,.047,PAPER,true,.153);
    text(g,'4×4',1.489,.919,.153,.045,PAPER,true,.11);
    for(const k of [-1,1]){
        const a=.93+.714*k;
        slush(g,rand,a,1.242,.37,.161,-k*.118,-.496,1530);
        slush(g,rand,a,1.224,.29,.098,-k*.338,-.203,835);
        slush(g,rand,a,1.211,.245,.146,-k*.167,-.134,667);
        slush(g,rand,.93+k*.561,1.319,.399,.152,-k*.279,-.111,766);
    }
    slush(g,rand,.625,1.068,.3,.085,.085,-.33,476);
    slush(g,rand,1.06,1.24,.391,.089,.148,-.158,916);
    slush(g,rand,1.446,.974,.125,.061,-.225,-.296,256);
}
function front(g,p,rand) {
    g.fillStyle=p[0];g.fillRect(0,0,1.86,.9);
    g.save();g.translate(1.86,0);g.scale(-1,1);ribbon(g,p);g.restore();
    for(const k of [-1,1])slush(g,rand,.93+k*.781,.817,.239,.062,-k*.177,-.168,725);
}
function wheel(g) {
    circle(g,0,0,.5,'#262930');
    for(let i=0;i<38;i++){
        g.save();g.rotate(i*Math.PI*2/38);
        poly(g,i%2?'#404248':'#2e3138',[-.029,-.49],[-.008,-.46],[.006,-.46],[-.017,-.49]);
        g.restore();
    }
    function arc(word,theta,colour,h) {
        const step=.097;
        for(let i=0;i<word.length;i++){
            const letter=word[i];
            if(letter===' ')continue;
            g.save();g.rotate(theta+step*(i-(word.length-1)/2));
            text(g,letter,0,-.415,.032,h,colour,true,.08);g.restore();
        }
    }
    arc('N O R D A R C',0,'#e1ddc2',.037);
    arc('M  +  S    1 5',Math.PI,'#a8b0af',.03);
    for(const k of [-1,1]){
        circle(g,k*.411,.026,.008,HONEY);
        circle(g,k*.411,-.006,.008,'#cd4d36');
    }
    const sh=g.createRadialGradient(0,0,.158,0,0,.351);
    sh.addColorStop(0,'#c3c4c0');sh.addColorStop(.58,'#fff9e6');sh.addColorStop(.9,'#767a7f');sh.addColorStop(1,'#eee9d9');
    circle(g,0,0,.346,sh);
    circle(g,0,0,.311,'#777c7d');
    circle(g,0,0,.302,'#e8e4d7');
    for(let i=0;i<13;i++){
        g.save();g.rotate(i*Math.PI*2/13);
        plaque(g,0,-.211,.073,.105,.03,'#8e928e');
        plaque(g,0,-.207,.058,.094,.024,'#202632');
        g.restore();
    }
    circle(g,0,0,.116,'#babbb7');
    circle(g,0,0,.102,'#dddace');
    for(let i=0;i<5;i++){
        g.save();g.rotate(i*Math.PI*.4);
        circle(g,0,-.083,.022,'#3f4245');
        circle(g,0,-.083,.011,'#c4c2b9');
        g.restore();
    }
    circle(g,0,0,.057,BLUE);
    mark(g,0,0,.081,.072,PAPER,HONEY);
    text(g,'RT4',.16,.22,.077,.022,BLUE);
}
function lens(g) {
    g.fillStyle='#eeeeef';g.fillRect(0,0,1,1);
    const sh=g.createRadialGradient(.5,.46,.115,.5,.5,.5);
    sh.addColorStop(0,'#fff8df');sh.addColorStop(.4,'#ccc6b5');
    sh.addColorStop(.7,'#f6faf8');sh.addColorStop(.93,'#c7c5c6');sh.addColorStop(1,'#96938e');
    circle(g,.5,.5,.5,sh);
    for(let i=0;i<48;i++){
        g.fillStyle=i%6===0?'#42322355':'#33424d33';
        g.fillRect(i/48,0,.006,1);
        g.fillStyle='#ffffffaa';g.fillRect(i/48+.007,0,.005,1);
        if(i%4===0)g.fillRect(0,i/48,1,.009);
    }
    plaque(g,.5,.476,.221,.112,.037,'#736d67');
    text(g,'V A',.5,.476,.174,.059,PAPER);
}
function tread(g,rand) {
    g.fillStyle='#16171d';g.fillRect(0,0,1,1);
    for(let j=0;j<12;j++)for(let i=0;i<6;i++) {
        const a=i/6,b=(j+(i%2)*.34)/12,s=i<3?.014:-.014;
        poly(g,'#393c40',[a,b+.007],[a+.156,b+.007+s],[a+.156,b+.077+s],[a,b+.077]);
        poly(g,'#222327',[a,b+.027],[a+.156,b+.027+s],[a+.156,b+.035+s],[a,b+.035]);
        if(rand()<.43)circle(g,a+.026,b+.048,.009,'#adb5c2');
    }
}
function drawAtlas(g,index,paint) {
    const n=index?1+(Math.abs(index)-1)%5:0;
    const p=palette(n,paint), number=NUMBERS[n], rand=random(75921+n*127);
    const region=(key,width,height,base,draw)=>{
        const [x,y,w,h]=atlas[key];
        g.save();
        g.fillStyle=base;g.fillRect(x-4,y-4,w+8,h+8);
        g.beginPath();g.rect(x,y,w,h);g.clip();
        g.translate(x,y);g.scale(w/width,h/height);
        draw(g);
        g.restore();
    };
    for(const [key,c] of [['white',0],['base',1],['band',2],['edge',3]]){
        region(key,1,1,c?p[c-1]:'#fff',()=>{});
    }
    region('left',4.2,1.35,p[0],g=>side(g,-1,p,number,rand));
    region('right',4.2,1.35,p[0],g=>side(g,1,p,number,rand));
    region('top',1.86,4.2,p[0],g=>roof(g,p,number));
    region('front',1.86,.9,p[0],g=>front(g,p,rand));
    region('back',1.86,1.35,p[0],g=>rear(g,p,rand));
    region('wheel',1,1,'#1c1e22',g=>{g.translate(.5,.5);wheel(g);});
    region('rubber',1,1,'#191a1c',g=>tread(g,rand));
    region('spot',1,1,'#dcd7ca',lens);
    region('tail',1,1,'#f4e3df',g=>{
        for(let i=0;i<31;i++){
            g.fillStyle=i%3?'#45131643':'#17070c66';
            g.fillRect(i/31,0,.008,1);
            g.fillStyle='#fff9f9ee';g.fillRect(i/31+.011,0,.011,1);
        }
        for(let j=0;j<14;j++){
            g.fillStyle='#3402077a';g.fillRect(0,j/14,1,.018);
            g.fillStyle='#fff2f29c';g.fillRect(0,j/14+.019,1,.019);
        }
    });
    region('grille',1,1,'#0e1016',g=>{
        for(let i=0;i<39;i++)for(let j=0;j<12;j++){
            const a=(i+(j%2)*.5)/39,b=j/12;
            poly(g,'#3e424b',[a-.013,b],[a,b+.03],[a+.013,b],[a,b+.051]);
        }
    });
    region('number',1,.519,BLUE,g=>{
        plaque(g,.5,.26,.981,.501,.047,PAPER);
        plaque(g,.5,.069,.94,.096,.022,BLUE);
        text(g,'SNOW  RALLY',.5,.069,.576,.06,PAPER,true,.17);
        text(g,number,.499,.301,.576,.303,INK,true,.106);
        for(const k of [-1,1]){
            circle(g,.5+k*.424,.293,.022,'#35373c');
            circle(g,.495+k*.424,.287,.01,'#bac0c8');
        }
        mark(g,.086,.072,.097,.077,HONEY,PAPER);
        mark(g,.91,.072,.097,.077,HONEY,PAPER);
    });
    region('banner',1,.14,BLUE,g=>{
        text(g,'VANTOR',.452,.073,.455,.085,PAPER,true,.208);
        text(g,'RALLY',.814,.077,.169,.049,HONEY,true,.221);
        mark(g,.118,.074,.114,.075,HONEY,PAPER);
    });
    region('badge',1,.195,'#232934',g=>{
        mark(g,.121,.09,.157,.128,PAPER,HONEY);
        text(g,'V A N T O R',.588,.098,.716,.11,PAPER,true,.101);
    });
}

const cache=new Map();
export function livery(index,paint,detail) {
    const key=[index,index?0:paint,detail].join('/');
    if(cache.has(key))return cache.get(key);
    let tex;
    if(typeof document==='undefined'){
        // Keep the geometry and all transforms available to headless tests.
        tex=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);
    }else{
        const paper=document.createElement('canvas'),s=detail?1:.5;
        paper.width=paper.height=2048*s;
        const g=paper.getContext('2d',{alpha:false});
        g.scale(s,s);
        drawAtlas(g,index,paint);
        tex=new T.CanvasTexture(paper);
    }
    tex.name='Vantor paint '+key;
    tex.colorSpace=T.SRGBColorSpace;
    tex.anisotropy=detail?4:2;
    tex.needsUpdate=true;
    cache.set(key,tex);
    return tex;
}
