// An original atlas painted in memory. All marks use shapes and joinery,
// including the clock face, so local font choices cannot change the image.
import * as T from '../../../lib/three.module.js';
import {random,TAU} from '../../core/math.js';

export const BOARD=1,PLANK=2,LIME=3,STONE=4,BRICK=5;
export const COLD=6,GOLD=7,HONEY=8,LACE=9,DOOR=10,BARN=11,SHUTTER=12;
export const CARVING=13,ROSETTE=14,BALCONY=15,NET=16,RED=17,TEAL=18;
export const CHECKS=19,CLOCK=20,BLUE=21,BAND=22,LOUVRE=23,SNOW=24;

function paint(g) {
    const rnd=random(2291475);
    function fill(c,x=0,y=0,w=256,h=256) {
        g.fillStyle=c;g.fillRect(x,y,w,h);
    }
    function line(c,x,y,u,v,size) {
        g.beginPath();g.moveTo(x,y);g.lineTo(u,v);
        g.lineWidth=size;g.strokeStyle=c;g.stroke();
    }
    function poly(c,...p) {
        g.fillStyle=c;g.beginPath();g.moveTo(...p[0]);
        for(let i=1;i<p.length;i++)g.lineTo(...p[i]);
        g.closePath();g.fill();
    }
    function disk(c,x,y,r) {
        g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
    }
    function gradient(a,b) {
        const f=g.createLinearGradient(0,0,0,256);
        f.addColorStop(0,a);f.addColorStop(1,b);return f;
    }
    function texture(n,draw) {
        g.save();
        g.translate(n%5*256,Math.floor(n/5)*256);
        g.beginPath();g.rect(0,0,256,256);g.clip();draw();g.restore();
    }
    function flecks(n,r,opacity) {
        g.save();g.globalAlpha=opacity;
        for(let i=0;i<n;i++)fill(rnd()<.48?'#fff':'#102031',rnd()*256,rnd()*256,.5+r*rnd(),.5+r*rnd());
        g.restore();
    }
    function timber(vertical=false) {
        if(vertical){g.translate(256,0);g.rotate(Math.PI/2);}
        fill('#ada299');
        const d=vertical?9:15;
        for(let y=-6;y<256;y+=d){
            fill(['#ded1bb','#f6e5ca','#cfc8ba','#dbc4ac'][(4*rnd())|0],0,y,256,d-1);
            fill('#27191e98',0,y,256,1.3);
            fill('#fffbd966',0,y+1.5,256,1.1);
            for(let i=0;i<57;i++){
                const v=y+d*rnd(),x=rnd()*275-16;
                line(rnd()<.53?'#62453938':'#ffedd947',x,v,x+rnd()*54,v-.35+rnd()*.7,.6+rnd()*.63);
            }
            if(rnd()<.57){
                g.save();g.translate(256*rnd(),y+d*.5);g.scale(2.4,.74);
                disk('#57392554',0,0,2.4);disk('#41242260',0,0,1.12);g.restore();
            }
        }
        flecks(1900,1,.12);
    }
    function masonry(brick) {
        fill(brick?'#88776d':'#66646a');
        const h=brick?15:30;
        for(let y=-4;y<256;y+=h)for(let x=-rnd()*41;x<256;) {
            const w=brick?48:20+Math.floor(42*rnd());
            fill(['#d0cdc9','#aba8a6','#a69b96','#d7d0bc','#9e9a94'][(5*rnd())|0],x,y,w-1,h-1);
            fill('#ffffff66',x,y,w-1,2);
            fill('#34274155',x,y+h-3,w-1,2);
            x+=w;
        }
        flecks(4200,2.5,.16);
    }
    function flower(x,y,r,c,a) {
        g.save();g.translate(x,y);
        for(let i=0;i<8;i++){
            g.rotate(TAU/8);poly(c,[-r*.125,-r*.54],[0,-r],[r*.125,-r*.54],[0,-r*.12]);
        }
        disk(a,0,0,r*.18);
        g.restore();
    }
    function pane(mode) {
        fill('#321f23');
        fill('#977055',6,6,244,244);fill('#473730',12,12,232,232);
        const top=['#172635','#ffea84','#ffaa4b','#fff7a4'][mode],bottom=['#939bb2','#ff962c','#e75f22','#feb258'][mode];
        fill(gradient(top,bottom),21,19,214,219);
        if(mode) {
            const c=mode===3?'#a16b399d':'#65342777';
            poly(c,[19,22],[74,22],[63,93],[37,164],[64,238],[19,238]);
            poly(c,[237,22],[185,22],[193,95],[218,161],[191,238],[237,238]);
            for(let i=0;i<17;i++)disk('#bc551673',24+i*12.7,22,10);
            if(mode===3)for(let i=22;i<230;i+=6)fill('#fffac2a0',i,174,3,61);
            else {
                fill('#522b2188',62,212,36,26);
                for(let i=0;i<11;i++)line('#71371f6e',80,223,56+52*rnd(),189+28*rnd(),5);
            }
            disk('#fff9dc71',109,67,22);
        } else {
            poly('#ddeeff48',[22,173],[111,20],[148,20],[22,213]);
            poly('#323940a6',[21,202],[61,160],[86,184],[176,153],[190,127],[235,190],[235,235],[21,235]);
        }
        const frame=mode?'#6e3d26':'#30292a';
        fill(frame,122,16,12,224);fill(frame,19,113,218,10);
        if(mode!==2)fill(frame,19,180,218,6);
        for(let i=0;i<60;i++)fill('#ebf0ec8c',18+rnd()*218,230-9*rnd(),3,10);
        fill('#fbf9ed',5,240,246,7);
    }
    function shutters() {
        fill('#514746');
        for(let y=16;y<238;y+=16){
            fill('#b3aea2',17,y,222,10);fill('#dacfc0',17,y,222,3);
        }
        for(const y of [6,228])fill('#e1dac6',6,y,244,21);
        for(const x of [6,228])fill('#eee9e4',x,6,18,240);
    }
    function flag(c,k) {
        fill(c);
        poly(k,[0,35],[0,2],[253,2],[256,92]);
        poly(k,[0,152],[0,254],[256,254],[256,206]);
        poly('#fff7df',[26,165],[91,82],[118,116],[145,97],[220,178],[144,136],[120,158],[91,130]);
        disk('#ffc44b',184,84,19);
        for(let x=0;x<256;x+=12)fill('#fff8dc29',x,0,2,256);
    }
    texture(0,()=>fill('#fff'));
    texture(BOARD,()=>timber());
    texture(PLANK,()=>timber(true));
    texture(LIME,()=>{fill(gradient('#d4c8b7','#fff6e3'));flecks(5600,2,.08);});
    texture(STONE,()=>masonry(false));texture(BRICK,()=>masonry(true));
    for(let i=0;i<4;i++)texture(COLD+i,()=>pane(i));
    texture(DOOR,()=>{
        fill('#3d261c');fill('#79503a',16,13,224,242);
        fill(gradient('#ffd971','#fd8724'),45,25,166,78);
        fill('#3a292c',120,25,13,81);fill('#3a292c',45,60,166,9);
        for(const x of [35,134]){
            fill('#42261e',x,126,87,107);fill('#966142',x+6,133,72,93);
        }
        disk('#bc864e',211,124,10);fill('#efc34e',176,119,38,7);
        flecks(1100,2,.14);
    });
    texture(BARN,()=>{
        timber(true);fill('#442e29',121,0,14,256);
        for(const x of [13,137]){
            line('#7a5341',x,26,x+105,228,14);
            line('#82523b',x+105,26,x,228,12);
            for(const y of [17,224])fill('#6d4730',x,y,104,14);
        }
        for(const x of [100,142])fill('#251a17',x,126,15,14);
    });
    texture(SHUTTER,()=>{shutters();flower(128,126,64,'#ffffe8','#5f5c57');});
    texture(LOUVRE,shutters);
    texture(CARVING,()=>{
        fill('#593b32');
        for(let i=-1;i<12;i++){
            const l=i*22;poly('#f7e9bc',[l,116],[l+11,28],[l+22,116],[l+11,214]);
            poly('#b44430',[l+6,116],[l+11,73],[l+16,116],[l+11,174]);
        }
        for(const y of [8,218])fill('#e0b376',0,y,256,28);
    });
    texture(ROSETTE,()=>{fill('#583427');disk('#ffdf9a',128,128,112);disk('#883229',128,128,103);flower(128,128,99,'#ffe9b7','#ffcf60');});
    texture(BALCONY,()=>{
        for(let i=-1;i<=11;i++){
            const x=i*25+14;
            for(const k of [-1,1]) {
                poly('#d3b39c',[x-9,127],[x+9,127],[x+10,127+k*41],[x+5,127+k*57],[x+10,127+k*112],[x-10,127+k*112],[x-5,127+k*57],[x-10,127+k*41]);
            }
        }
        fill('#ece0c2',0,0,256,36);fill('#a98e6b',0,219,256,37);
    });
    texture(NET,()=>{
        for(let i=-20;i<28;i++){
            const x=i*13;
            for(const k of [-1,1])line('#fc6328',x,0,x+154*k,256,3);
        }
        fill('#ef471b',0,0,256,19);fill('#cd3c18',0,235,256,21);
    });
    texture(RED,()=>flag('#c82e27','#801b2a'));
    texture(TEAL,()=>flag('#107483','#084456'));
    texture(BLUE,()=>flag('#194579','#0a2856'));
    texture(CHECKS,()=>{
        fill('#f1eee0');
        for(let i=0;i<12;i++)for(let j=0;j<4;j++)if((i+j)%2===0)fill('#b51e22',i*22,j*64,22,64);
    });
    texture(BAND,()=>{
        fill('#172a49');fill('#d81f21',0,0,256,43);fill('#f5eede',0,208,256,48);
        for(let i=-1;i<6;i++)poly('#ebf6f7',[i*53,172],[i*53+23,66],[i*53+56,172],[i*53+23,126]);
    });
    texture(CLOCK,()=>{
        fill('#34242c');disk('#865437',128,128,121);disk('#fff7d1',128,128,109);
        for(let i=0;i<12;i++){
            const c=Math.cos(TAU*i/12),s=Math.sin(TAU*i/12);
            line('#482a20',128+c*80,128+s*80,128+c*98,128+s*98,8);
        }
        line('#241825',128,128,79,96,11);line('#241825',128,128,184,70,7);disk('#662b22',128,128,12);
    });
    texture(SNOW,()=>{fill(gradient('#fffef6','#d8e6f4'));flecks(3600,3,.1);});
}

let sheet;
function atlas() {
    if(sheet)return sheet;
    if(typeof document==='undefined') {
        sheet=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);
    }else{
        const page=document.createElement('canvas');
        page.width=page.height=1280;
        paint(page.getContext('2d'));
        sheet=new T.CanvasTexture(page);
    }
    sheet.name='Village timberwork and lamps';
    sheet.anisotropy=4;
    sheet.colorSpace=T.SRGBColorSpace;
    sheet.needsUpdate=true;
    return sheet;
}

export function paintwork(time) {
    const mat=new T.MeshLambertMaterial({vertexColors:true,map:atlas(),side:T.DoubleSide,alphaTest:.42});
    mat.name='Village joinery';
    mat.onBeforeCompile=shader=>{
        shader.uniforms.villageTime=time;
        shader.vertexShader='uniform float villageTime;attribute vec4 sway; varying float windowLight;\n'+shader.vertexShader
            .replace('#include <begin_vertex>',`
                #include <begin_vertex>
                vec4 gesture=sway*8.;
                windowLight=max(0.,-gesture.w);
                if(gesture.w>0.) {
                    float t=villageTime*(4.33+.31*sin(gesture.w*7.))+gesture.w;
                    transformed+=gesture.xyz*(sin(t)+.21*sin(t*2.7));
                }`);
        shader.fragmentShader='varying float windowLight;\n'+shader.fragmentShader
            .replace('#include <opaque_fragment>',`
                outgoingLight+=diffuseColor.rgb*windowLight;
                #include <opaque_fragment>`);
    };
    return mat;
}
