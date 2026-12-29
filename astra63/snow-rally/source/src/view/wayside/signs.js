// Screen-printed originals for the rally. A single canvas also supplies
// masonry, snow poles, checkerboards and the two colours of fabric.
import * as T from '../../../lib/three.module.js';
import {surface} from '../village/joinery.js';
import {random} from '../../core/math.js';

export const NAVY=0x102640,RED=0xe53e23,IVORY=0xfef8e6,BLUE=0x136b97;
export const IRON=0x424e60,ALLOY=0x9caab5,SNOW=0xeaf0f8,TAR=0x191f28;
export const FIRE=surface(RED,0,.54),TAPE=surface(0xffedcb,0,.54);
export const STONE=surface(0xf1f4ff,20),ROCK=surface(0xe4e9f4,21);
export const WARNING=surface(0xffffff,23,.32);
export const PRINT={
    start:[1,4],finish:[5,4],stage:[9],
    split1:[10,4,0,3],split2:[10,4,1,3],split3:[10,4,2,3],
    long:[14,1,0,2],short:[14,1,1,2],event:[15,3],
    navy:[18],red:[19],arrow:[22],check:[24],
};
const milk='#fff8e6',red='#e43d24',dark='#0c243e',blue='#11688e',gold='#ffc23c';

export function swatch([tile,w=1,row=0,n=1],u,v) {
    return [(w*256-10)*u/246,((256/n-10)*v+row*256/n)/246];
}

export function print(f,key,x,y,z,w,h,light=.36,flip=false) {
    const rect=PRINT[key];
    const query=(u,v)=>swatch(rect,flip?1-u:u,v);
    f.wall(surface(0xffffff,rect[0],light),x,y,z,w,h,
        [query(0,1),query(1,1),query(1,0),query(0,0)]);
}

function artwork(g,stage) {
    const rnd=random(47001);
    const fill=(c,x=0,y=0,w=256,h=256)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    const poly=(c,...p)=>{
        g.fillStyle=c;g.beginPath();g.moveTo(...p[0]);
        for(let i=1;i<p.length;i++)g.lineTo(...p[i]);
        g.closePath();g.fill();
    };
    function words(t,c,x,y,w,h,slant=.12) {
        g.save();
        g.font='900 100px Arial, sans-serif';
        g.textAlign='center';
        g.textBaseline='alphabetic';
        const m=g.measureText(t);
        const size=m.actualBoundingBoxAscent||72;
        g.translate(x,y);
        g.transform(w/m.width,0,-slant*h/size,h/size,0,0);
        g.fillStyle=c;g.fillText(t,0,size*.5);
        g.restore();
    }
    function checks(x,y,w,h,col1,col2,n=4,m=6) {
        fill(col1,x,y,w,h);
        for(let i=0;i<n;i++)for(let j=0;j<m;j++)if((i+j)%2===0)fill(col2,x+w*i/n,y+h*j/m,w/n+.24,h/m+.24);
    }
    function mark(x,y,w,h,c) {
        g.save();g.translate(x,y);g.scale(w/100,h/100);
        poly(c,[0,88],[31,19],[46,46],[67,8],[100,91],[66,51],[49,85],[34,61]);
        g.beginPath();g.arc(26,12,10,0,Math.PI*2);g.fillStyle=gold;g.fill();
        g.restore();
    }
    function region([n,w=1,row=0,rows=1],fn) {
        g.save();
        g.translate(n%5*256,Math.floor(n/5)*256+row*256/rows);
        const a=w*256,b=256/rows;
        g.beginPath();g.rect(0,0,a,b);g.clip();
        fn(a,b);
        g.restore();
    }
    function header(finish) {
        const c=finish?red:dark;
        fill(c,0,0,1024,256);
        fill(milk,0,15,1024,10);fill(milk,0,231,1024,10);
        if(finish){
            checks(0,25,132,206,dark,milk,4,6);
            checks(892,25,132,206,dark,milk,4,6);
        }else for(const k of [-1,1]){
            g.save();g.translate(k===1?0:1024,0);g.scale(k,1);
            for(const x of [0,57])poly(red,[x-24,31],[x+23,31],[x+74,128],[x+23,225],[x-24,225],[x+26,128]);
            g.restore();
        }
        words(finish?'FINISH':'START',milk,503,123,670,137,.115);
    }
    function block(tone) {
        fill('#565864');
        for(let j=0;j<6;j++){
            const h=256/6,y=j*h;
            for(let x=-46*rnd();x<256;){
                const w=29+Math.floor(rnd()*48);
                const c=tone?['#656674','#545b68','#50535f','#555665','#727078']:['#85838c','#8d8993','#727780','#767981','#878885'];
                fill(c[Math.floor(5*rnd())],x,y,w-1,h-2);
                fill('#c9cfdf5e',x+2,y+1,w-4,2.1);
                fill('#21283973',x+1,y+h-5,w-2,3);
                fill('#2b2e394f',x+1,y,2.3,h-2);
                for(let i=0;i<32;i++)fill(rnd()>.5?'#20283b17':'#d5e0eb15',x+rnd()*w,y+rnd()*h,2+rnd()*8,2+rnd()*4);
                x+=w;
            }
        }
        for(let i=0;i<7500;i++)fill(rnd()>.5?'#fff5de38':'#0a1a3237',rnd()*256,rnd()*256,rnd()*2.2,rnd()*2.2);
    }
    region([0],()=>fill('#fff'));
    region(PRINT.start,()=>header(false));
    region(PRINT.finish,()=>header(true));
    for(let i=1;i<=3;i++)region(PRINT['split'+i],(w,h)=>{
        g.save();g.scale(1,h/256);
        fill(blue,0,0,w,256);fill(dark,0,0,w,38);fill(dark,0,218,w,38);
        poly(dark,[0,33],[162,33],[105,224],[0,224]);
        poly(dark,[897,36],[1024,36],[1024,220],[840,220]);
        for(const x of [42,920])mark(x,64,78,129,milk);
        words('SPLIT '+i,milk,504,125,578,138);
        fill(gold,180,205,651,7);
        g.restore();
    });
    region(PRINT.stage,()=>{
        fill(dark);
        fill(milk,0,155,256,86);
        mark(16,18,38,53,milk);
        words('SNOW RALLY',milk,147,43,157,30);
        words(stage.name.toUpperCase(),milk,126,113,214,44);
        words((stage.length/1000).toFixed(2)+' km',dark,128,196,149,51);
        fill(red,0,240,256,16);
    });
    for(const key of ['long','short'])region(PRINT[key],(w,h)=>{
        fill(dark,0,0,w,h);
        checks(6,7,60,h-14,milk,dark,3,5);
        words(key==='long'?'300 m':'100 m',milk,155,62,151,64,.04);
        fill(red,0,h-14,w,9);
    });
    region(PRINT.event,(w,h)=>{
        fill(dark,0,0,w,h);
        fill(red,0,225,w,26);
        mark(27,39,133,156,milk);
        words('SNOW',milk,325,123,259,116);
        words('RALLY',gold,605,123,240,116);
    });
    for(const key of ['navy','red'])region(PRINT[key],()=>{
        fill(key==='navy'?dark:red);
        poly(key==='navy'?blue:'#b52a25',[0,0],[83,0],[256,201],[256,256],[162,256],[0,45]);
        mark(38,23,181,64,milk);
        g.save();g.translate(127,153);g.rotate(-Math.PI/2);
        words('SNOW',milk,0,-36,122,57);
        words('RALLY',gold,0,31,116,55);
        g.restore();
        checks(0,222,256,34,dark,milk,8,2);
    });
    region([20],()=>block(false));region([21],()=>block(true));
    region(PRINT.arrow,()=>{
        fill('#202730');fill('#ffd231',9,9,238,238);
        poly('#172233',[34,26],[105,26],[225,128],[105,230],[34,230],[154,128]);
    });
    region([23],()=>{
        fill('#222834');
        for(let x=-355;x<320;x+=126)poly('#ffca38',[x,0],[x+67,0],[x+290,256],[x+223,256]);
    });
    region(PRINT.check,()=>checks(0,0,256,256,milk,'#141e2e',6,4));
}

const sheets=[];
function atlas(stage) {
    if(sheets[stage.id])return sheets[stage.id];
    let texture;
    if(typeof document==='undefined'){
        texture=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);
    }else{
        const page=document.createElement('canvas'),s=1.2;
        page.width=page.height=1280*s;
        const g=page.getContext('2d',{alpha:false});
        g.scale(s,s);
        artwork(g,stage);
        texture=new T.CanvasTexture(page);
    }
    texture.name='Rally markings '+stage.name;
    texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=4;
    texture.needsUpdate=true;
    sheets[stage.id]=texture;
    return texture;
}

export function paint(world,clock) {
    const m=new T.MeshLambertMaterial({vertexColors:true,map:atlas(world.stage),side:T.DoubleSide});
    m.name='Enamel and reflective foil';
    m.onBeforeCompile=shader=>{
        shader.uniforms.nearTime=clock;
        shader.uniforms.headlamp=world.lampPower||{value:.18};
        shader.vertexShader='uniform float nearTime;attribute vec4 sway;varying float foil;\n'+shader.vertexShader
            .replace('#include <begin_vertex>',`
                #include <begin_vertex>
                vec4 gust=sway*8.;
                foil=max(0.,-gust.w);
                if(gust.w>0.) {
                    float t=nearTime*5.87+gust.w;
                    transformed+=gust.xyz*(sin(t)+.24*sin(t*2.7));
                }`);
        shader.fragmentShader='uniform float headlamp;varying float foil;\n'+shader.fragmentShader
            .replace('#include <opaque_fragment>',`
                // A close roadside sign can cross the chase camera when
                // the car slides against the outside wall. Feather the
                // foreground over the car without changing collision.
                float depth=vViewPosition.z;
                if(depth<5.68) {
                    vec2 sight=vViewPosition.xy/max(depth,.12);
                    float radius=length((sight-vec2(0.,.151))*vec2(.929,1.08));
                    float visible=max(smoothstep(.168,.436,radius),smoothstep(4.5,5.68,depth));
                    visible*=smoothstep(.547,.87,depth);
                    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
                    if(grain>=visible)discard;
                }
                float near=1.-smoothstep(12.,73.,length(vViewPosition));
                outgoingLight+=diffuseColor.rgb*foil*(.85+.43*near*headlamp);
                #include <opaque_fragment>`);
    };
    return m;
}
