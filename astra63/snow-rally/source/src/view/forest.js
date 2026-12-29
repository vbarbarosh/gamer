import * as T from '../../lib/three.module.js';
import {random,noise,hash,clamp,mix,smooth,TAU} from '../core/math.js';
import {nearby,sample,LEAD} from '../core/course.js';
import {waterSide,groundSample} from './land.js';
import {geometry} from './assets.js';
import {paintTrees} from './boughs.js';

// Sample close to the route before laying snow. A small spatial index
// provides contact shade on the verge and excludes competing trunks.
export function plant(world) {
    const {track,stage}=world;
    const rnd=random(stage.seed+325);
    const sites=[],cells=new Map();
    const cell=(x,z)=>Math.floor(x/7)+65536*Math.floor(z/7);
    function neighbours(x,z,test) {
        const key=cell(x,z);
        for (let i=-1;i<=1;i++) for (let j=-1;j<=1;j++) {
            const row=cells.get(key+i+65536*j);
            if (row) for (const q of row) if (test(q,(q.x-x)**2+(q.z-z)**2)) return true;
        }
        return false;
    }
    const add=(tree)=>{
        const id=cell(tree.x,tree.z);
        if (!cells.has(id)) cells.set(id,[]);
        cells.get(id).push(tree);
        sites.push(tree);
    };
    for(let k=0;k<4;k++) for(let side of [-1,1]) {
        for(let s=-LEAD+6;s<track.last-1;s+=2.9+rnd()*4.6) {
            const r=sample(track,s),offset=k===0?4+rnd()*4:6+4*k+rnd()*5;
            const d=side*(r.width+offset);
            const patch=noise(.018*s+31*k,stage.seed+side*2);
            const nearVillage=r.village>.08 && offset<21;
            const clearing=Math.abs(s)<23 || Math.abs(s-stage.length)<54;
            if (nearVillage || r.bridge>.01 || waterSide(track,r,d)>.27 || (clearing && offset<12)) continue;
            if (Math.abs(s+2)<10 && d>0 && offset<15) continue;
            if (patch<.23 || k===0 && (patch<.38 || rnd()<.23)) continue;
            const small=rnd()<.16;
            const h=small?1.4+rnd()*4.6:(5.5+11.5*rnd()+rnd()*6);
            const p=groundSample(track,r,d);
            const kind=nearVillage||rnd()<(stage.id===0?.17:.09)?6+(rnd()>.5?1:0):Math.floor(rnd()*6);
            const radius=1.2+h*.065;
            if (neighbours(p.x,p.z,(q,dist)=>dist<(q.radius+radius)**2*.67)) continue;
            add({...p,s,d,h,radius,kind,tilt:rnd()*.068-.034});
        }
    }
    world.shadeAt=(x,z)=>{
        let cover=1;
        neighbours(x,z,(q,dist)=>{
            cover=Math.min(cover,.1+.9*smooth(0,(q.radius+2.6)**2,dist));
            return false;
        });
        return cover;
    };
    world.nearTrunk=(x,z,radius)=>neighbours(x,z,(q,dist)=>dist<(radius+.36)**2);
    world.pines=sites;
}

function treeLayer(world,atlas) {
    const material=new T.MeshBasicMaterial({map:atlas,alphaTest:.32,side:T.DoubleSide,
        vertexColors:true,transparent:false,forceSinglePass:true});
    material.alphaToCoverage=true;
    material.onBeforeCompile=shader=>{
        shader.uniforms.lightDir={value:world.sun};
        shader.uniforms.morning={value:new T.Color(world.theme.sun)};
        shader.uniforms.valleyLight={value:new T.Color(world.theme.top).multiplyScalar(world.stage.id===2?.55:.93)};
        shader.fragmentShader='uniform vec3 lightDir, morning, valleyLight;\n'+shader.fragmentShader
            .replace('#include <color_fragment>',`
                #include <color_fragment>
                float white=smoothstep(.096,.49,diffuseColor.g);
                vec3 lighting=valleyLight*.82+morning*(.17+.18*white);
                diffuseColor.rgb=diffuseColor.rgb*lighting+vec3(.007,.009,.014);
            `);
    };
    return material;
}

function addTree(data,tree,n,rng,world) {
    const {p,col,uv,index}=data;
    const {x,y,z,kind,h}=tree;
    const offset=(kind%4)/4;
    const v=1-Math.floor(kind/4)*.5;
    const width=h*(kind>5?.29:.215+rng()*.09);
    const base=y-(n>2?.26:.76);
    const spin=rng()*Math.PI;
    const variation=.78+rng()*.38;
    for (let j=0;j<n;j++) {
        const turn=spin+j*Math.PI/n;
        const c=Math.cos(turn),s=Math.sin(turn);
        const glint=(world.sun.x*c+world.sun.z*s)*.37;
        const radius=width*(j===0?1:.8+rng()*.32);
        const tall=h*(j===0?1:1-rng()*.055);
        const u=rng()>.5?offset+.002:offset+.248;
        const b=2*offset+.25-u;
        const k=p.length/3,lean=tree.tilt||0;
        for (const side of [-1,1]) {
            for (const vertical of [0,1]) {
                p.push(x+c*radius*side+lean*tall*vertical,base+vertical*tall,z+s*radius*side);
                uv.push(side<0?u:b,v-(vertical?.001:.499));
                const light=(vertical?1.24:.45)*variation*(1+glint*side);
                col.push(light*(1+glint*side*.17),light,light*(1-glint*side*.28));
            }
        }
        index.push(k,k+2,k+3,k,k+3,k+1);
    }
}

export function forest(world) {
    const {stage,gfx}=world;
    const rng=random(stage.seed+6);
    if (!gfx.trees) gfx.trees=paintTrees();
    const material=treeLayer(world,gfx.trees);
    const put=(list,near)=>{
        const bySegment=new Map(),length=near?74:125;
        for (const t of list) {
            const j=Math.floor(t.s/length);
            if (!bySegment.has(j)) bySegment.set(j,{p:[],col:[],uv:[],index:[]});
            addTree(bySegment.get(j),t,near?3:2,rng,world);
        }
        for (const [i,{p,col,uv,index}] of bySegment) {
            const g=geometry(p,index,col,uv);
            const grove=new T.Mesh(g,material);
            grove.castShadow=near;
            world.add(grove,(i+.5)*length,near?375:547,near?96:250);
        }
    };
    put(world.pines,true);
    const far=[];
    for (const {x,y,z,s,dist} of world.woodLots) {
        const density=noise(x*.021+stage.seed,z*.017);
        const margin=noise(x*.0083,z*.011)-.37;
        if (rng()>.32+.85*density || density<.21 || dist>102+135*margin || y<world.track.water-1.6 && dist<40) continue;
        const kind=rng()<.06?6+Math.round(rng()):Math.floor(rng()*6);
        const h=6+rng()*12+4*density;
        far.push({x:x+rng()*2.2-1.1,z:z+rng()*2.2-1.1,y:y-1.36,s,h,kind});
    }
    put(far,false);
    world.forestStats={verge:world.pines.length,beyond:far.length};
    world.woodLots=null;
}
