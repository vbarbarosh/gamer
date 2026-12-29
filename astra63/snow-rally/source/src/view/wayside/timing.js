import * as T from '../../../lib/three.module.js';
import {sample,nearby,tyreHeight} from '../../core/course.js';
import {groundSample} from '../land.js';
import {Frame,surface} from '../village/joinery.js';
import {NAVY,RED,BLUE,IRON,ALLOY,SNOW,IVORY,TAR,FIRE,TAPE,PRINT,print,swatch} from './signs.js';

// The front grid slot is 19 m ahead of the driver. This arch clears
// every car and is visible in full from the launch camera.
export const START=25;
export const bound=(row,k)=>k<0?row.left:row.right;
export function edge(track,s,k,extra=0) {
    const row=sample(track,s),d=k*(bound(row,k)+extra);
    const p=groundSample(track,row,d);
    if(row.bridge>.01)p.y=Math.max(p.y,tyreHeight(row,k*row.width)-.04);
    return {...p,row,d,s,k,angle:row.a};
}

export function flag(batch,track,s,k,key,high=false) {
    const p=edge(track,s,k,.641);
    const f=new Frame(batch,{...p,angle:p.angle+k*.393});
    const h=high?5.136:4.371,w=1.056,length=high?3.277:2.856;
    f.tube(IRON,[0,-.619,0],[0,h+.164,0],.053,6,.032);
    f.tube(ALLOY,[0,h+.079,0],[k*w,h+.079,0],.033,5);
    f.box(NAVY,0,.086,0,.396,.466,.379);
    f.box(SNOW,0,.354,0,.446,.113,.414,'lrftn');
    const phase=.53+Math.abs(Math.sin(s*3.1))*2.78;
    const base=PRINT[key];
    f.shake=(x,y,z)=>{
        const v=Math.max(0,(h-y+p.y)/length),u=Math.abs(x-p.x)+Math.abs(z-p.z);
        const size=Math.min(1,u)*(.02+.198*v);
        return [-size*f.v,.036*v,size*f.c,phase+v*1.83+u*.88];
    };
    for(let i=0;i<5;i++){
        const a=i/5,b=(i+1)/5;
        const cloth=(u,v)=>[k*(.036+w*u),h+.037-length*v-.096*u*v,.147*u*v*Math.sin(6.6*v+u)];
        const uv=[[0,b],[1,b],[1,a],[0,a]];
        f.face(surface(0xffffff,base[0]),uv.map(([u,v])=>cloth(u,v)),uv.map(([u,v])=>swatch(base,k>0?u:1-u,v)));
    }
}

function column(gate,row,k,top,colour,track) {
    const x=k*(bound(row,k)+.767);
    const f=gate.frame(x,0,0);
    const feet=groundSample(track,row,x);
    const base=row.bridge>.2?-.211:Math.min(1.663,feet.y-row.y)-.539;
    const levels=Math.max(5,Math.round((top-base)*1.31));
    const dx=.252,dz=.283;
    const step=(top-base)/levels;
    for(const a of [-1,1])for(const b of [-1,1]){
        f.box(IRON,a*dx,(base+top)/2,b*dz,.092,top-base,.097,'lrfn');
    }
    for(let j=0;j<levels;j++) {
        const y=base+step*j,k=j%2?1:-1;
        f.beam(ALLOY,[dx*k,y,dz],[-dx*k,y+step,dz],.052,.049,false);
        for(const a of [-1,1]){
            f.beam(ALLOY,[a*dx,y,dz*k],[a*dx,y+step,-dz*k],.052,.051,false);
        }
    }
    f.box(IRON,0,base+.353,0,1.019,.777,1.334);
    f.box(SNOW,0,base+.819,0,1.064,.176,1.378,'ftlrn');
    f.box(colour,0,base+1.253,0,.717,.79,.769,'lfnr');
    for(let j=0;j<2;j++)f.box(TAPE,0,base+1.02+j*.387,0,.741,.125,.798,'lfrn');
    const half=top-1.566;
    f.box(colour,0,half,0,.639,2.973,.698,'lfnr');
    print(f,'check',0,half+.835,.355,.633,.892,.336);
    f.box(IVORY,0,half-.644,.361,.626,.124,.021,'n');
    f.box(IVORY,0,half-.884,.362,.626,.124,.024,'n');
    // Paired optical timing cells sit over the edge of the snowbank.
    f.box(TAR,-k*.403,base+1.871,0,.294,.311,.398);
    f.tube(IRON,[-k*.402,base+1.871,.179],[-k*.402,base+1.871,.263],.112,8);
    f.tube(FIRE,[-k*.402,base+1.871,.259],[-k*.402,base+1.871,.27],.058,7);
    return x;
}

export function gantry(batch,track,s,index) {
    const row=sample(track,s);
    const split=index>0&&index<4,finish=index===4;
    const f=new Frame(batch,rowWithAngle(row));
    const colour=split?BLUE:finish?RED:NAVY;
    const sign=split?'split'+index:finish?'finish':'start';
    const bottom=5.854,height=split?1.236:1.524,top=bottom+height;
    const a=column(f,row,-1,top,colour,track),b=column(f,row,1,top,colour,track);
    const width=b-a+.716,x=(a+b)*.5;
    const centre=bottom+height*.5;
    for(const y of [bottom,top]){
        for(const z of [-.305,.309])f.box(IRON,x,y,z,width,.103,.119);
    }
    const panels=Math.ceil(width/.971);
    for(let i=0;i<panels;i++){
        const left=x-width*.5+i*width/panels,right=left+width/panels;
        for(const z of [-.274,.278]){
            f.beam(ALLOY,[left,i%2?top:bottom,z],[right,i%2?bottom:top,z],.081,.089,false);
        }
    }
    f.box(IRON,x,centre,0,width,height,.631,'lrbt');
    f.box(SNOW,x,top+.11,0,width+.144,.219,.781,'lrfnt');
    const centerWidth=split?7.197:7.468, flank=(width-centerWidth)/2;
    for(const k of [-1,1]){
        const face=f.frame(x,centre,k*.371,k===1?0:Math.PI);
        face.wall(colour,0,0,-.013,width,height-.074);
        print(face,sign,0,0,0,centerWidth,height-.074,.522);
        for(const j of [-1,1]){
            const u=j*(centerWidth+flank)/2;
            print(face,'event',u,0,0,flank-.029,height-.077,.445);
            face.box(ALLOY,j*centerWidth/2,0,.006,.062,height,.046);
        }
    }
    for(const k of [-1,1]){
        const v=k<0?a:b;
        f.box(colour,v,top+.376,0,.354,.457,.383);
        f.tube(surface(0xffbb39,0,1.148),[v,top+.527,0],[v,top+.821,0],.126,8,.106);
        f.box(TAR,v,top+.832,0,.263,.062,.27);
    }
}

function rowWithAngle(row) {return {...row,angle:row.a};}

// Each stripe is clipped against the same longitudinal sample rows and
// lateral grid as land.js. The central seam coincides with the race gate.
export function timingLines(world) {
    const {track}=world;
    const p=[],uv=[],idx=[],style=[];
    for(const [index,s] of [START,...track.gates].entries()){
        const split=index>0&&index<4;
        const half=split?.203:.416;
        const signs=[-1,-.9,-.78,-.64,-.48,-.32,-.159,0,.159,.32,.48,.64,.78,.9,1];
        const point=(v,t)=>{
            const r=nearby(track,v);
            return groundSample(track,r,r.width*t);
        };
        let last;
        for(const step of [-1,0,1]){
            const row=signs.map(t=>{
                const q=point(s,t),r=point(s+step,t);
                const x=q.x+(r.x-q.x)*half,y=q.y+(r.y-q.y)*half,z=q.z+(r.z-q.z)*half;
                const i=p.length/3;
                p.push(x,y+.017,z);
                uv.push(t*nearby(track,s).width,.5+.5*step);
                style.push(index);
                return i;
            });
            if(last)for(let i=1;i<row.length;i++)idx.push(last[i-1],last[i],row[i],last[i-1],row[i],row[i-1]);
            last=row;
        }
    }
    const geo=new T.BufferGeometry();
    geo.setIndex(idx);
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('lineKind',new T.Float32BufferAttribute(style,1));
    const mat=new T.ShaderMaterial({
        uniforms:{weather:{value:world.snow}},side:T.DoubleSide,forceSinglePass:true,
        polygonOffset:true,polygonOffsetFactor:-.6,polygonOffsetUnits:-1,
        transparent:true,depthWrite:false,
        vertexShader:`
            attribute float lineKind;
            varying float style,range;
            varying vec2 row;
            void main(){
                row=uv;
                style=lineKind;
                vec4 mv=modelViewMatrix*vec4(position,1.);
                range=-mv.z;
                gl_Position=projectionMatrix*mv;
            }`,
        fragmentShader:`
            uniform sampler2D weather;
            varying float style,range;
            varying vec2 row;
            void main(){
                float snow=texture2D(weather,row*vec2(.497,.315)).b;
                float fade=1.-smoothstep(24.,79.,range);
                float y=clamp(row.y+.11*(snow-.51),0.,1.);
                bool split=style>.5&&style<3.5;
                vec3 ink=vec3(.039,.108,.216);
                if(split)ink=mix(ink,vec3(.04,.33,.673),.52);
                else if(style<.5)ink=vec3(.585,.068,.025);
                float checker=mod(floor(row.x/.439)+floor(y*2.),2.);
                float edge=smoothstep(.017,.124,min(y,1.-y));
                float amount=split?1.:mix(.36,1.,checker);
                float pressed=1.-smoothstep(.514,.729,snow);
                float weight=edge*amount*fade*(.164+.548*pressed);
                gl_FragColor=vec4(ink,weight);
                #include <colorspace_fragment>
            }`,
    });
    const m=new T.Mesh(geo,mat);
    m.name='Snow-dusted timing stripes';
    m.renderOrder=-2;
    world.add(m,track.last*.5,track.last,track.last);
}
