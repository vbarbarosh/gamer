// Run with node tests/car-art.js. Set CAR_CHROME=1 for the WebGL checks.
// CHROME may point at a local browser. DPR defaults to 2.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {existsSync} from 'node:fs';
import * as T from '../lib/three.module.js';
import {WHEEL_BASE,TRACK,RADIUS} from '../src/core/vehicle.js';
import {createCar,CAR_LAMPS,PAINTS} from '../src/view/car/index.js';

const named=(root,name)=>root.getObjectByName(name);
const close=(a,b,e=.00001)=>assert(Math.abs(a-b)<e,`${a} differs from ${b}`);
const checked=new Set();
function verify(g) {
    if(checked.has(g))return;
    checked.add(g);
    const {position,normal,uv}=g.attributes;
    for(const attr of Object.values(g.attributes)){
        assert.equal(attr.count,position.count);
        assert(attr.array.every(Number.isFinite));
    }
    const idx=g.index.array;
    assert.equal(idx.length%3,0);
    assert(idx.every(n=>n<position.count));
    assert(g.boundingSphere.radius>0);
    if(!normal)return; // Additive lens bloom has signed screen coordinates.
    assert(uv.array.every(v=>v>=0&&v<=1));
    const a=new T.Vector3(), b=a.clone(), c=a.clone(), n=a.clone();
    for(let i=0;i<position.count;i++)close(n.fromBufferAttribute(normal,i).length(),1);
    for(let j=0;j<idx.length;j+=3) {
        const [i,k,l]=idx.subarray(j,j+3);
        a.fromBufferAttribute(position,i);
        b.fromBufferAttribute(position,k).sub(a);
        c.fromBufferAttribute(position,l).sub(a);
        const area=b.cross(c);
        assert(area.length()>1e-10);
        n.fromBufferAttribute(normal,i).add(a.fromBufferAttribute(normal,k)).add(c.fromBufferAttribute(normal,l));
        assert(area.dot(n)>0,'Reversed winding');
    }
}
function budget(root,draws,maxTriangles) {
    let calls=0,total=0;
    root.traverseVisible(m=>{
        if(!m.geometry)return;
        calls++;
        total+=m.geometry.index.count/3;
    });
    assert(calls<=draws&&total<=maxTriangles);
    return {calls,triangles:total};
}

const car=createCar(),other=createCar(1),{root}=car;
const shell=named(root,'Coachwork'),rival=named(other.root,'Coachwork');
for(const c of [car,other]){
    c.root.traverse(m=>{if(m.geometry)verify(m.geometry);});
    const box=new T.Box3().setFromObject(c.root,true);
    close(box.min.y,0);
    assert(box.max.y>1.41&&box.max.y<1.53);
    assert(box.min.z>-2.11&&box.max.z<2.08);
    assert(box.min.x>-.98&&box.max.x<.98);
}
const p=shell.geometry.attributes.position;
let width=0;
for(let i=0;i<p.count;i++)if(p.getY(i)<.85)width=Math.max(width,2*Math.abs(p.getX(i)));
close(width,1.8,.012);
assert.equal(PAINTS.length,5);
for(let i=1;i<=5;i++){
    const r=named(createCar(i).root,'Coachwork');
    assert.equal(r.geometry,rival.geometry);
    assert.notEqual(r.material,rival.material);
    assert.equal(named(createCar(0,i-1).root,'Coachwork').geometry,shell.geometry);
}
assert.equal(CAR_LAMPS.spots.length,4);
assert(CAR_LAMPS.stop.every(p=>p[2]>1.96));
assert(CAR_LAMPS.headlights.every(p=>p[2]<-1.94));
close(CAR_LAMPS.exhaust[2],2.074);
const player=budget(root,8,30000);
const lod=other.root.children[0], camera=new T.PerspectiveCamera();
function view(z) {
    camera.position.z=z;
    camera.updateMatrixWorld();
    lod.update(camera);
}
view(7);
const near=budget(other.root,6,7000);
view(31);
const far=budget(other.root,1,2750);
assert.equal(lod.getCurrentLevel(),1);
view(27);
assert.equal(lod.getCurrentLevel(),1);
view(21);
assert.equal(lod.getCurrentLevel(),0);

const lamps=named(root,'Lens bloom').material.uniforms.uDrive.value;
const shader={...T.ShaderLib.standard,uniforms:{}};
shell.material.onBeforeCompile(shader);
assert.equal(lamps,shader.uniforms.uDrive.value);
rival.material.onBeforeCompile(shader);
assert.notEqual(lamps,shader.uniforms.uDrive.value);
const travel=[.106,-.145,.01,-.04];
root.position.set(1,2,-3);
root.rotation.y=-.12;
car.step({travel,spin:33,steer:.42,roll:.021,pitch:.016,brake:1,lights:false,time:3.18,load:1});
assert.deepEqual(root.position.toArray(),[1,2,-3]);
assert.deepEqual(root.rotation.toArray(),[0,-.12,0,'XYZ']);
for(const [i,name] of ['FL','FR','RL','RR'].entries()) {
    const m=named(root,name);
    close(m.position.x,(i%2-.5)*TRACK);
    close(m.position.z,(i<2?-.5:.5)*WHEEL_BASE);
    close(m.position.y,RADIUS+travel[i]);
    close(m.rotation.x,-33);
    close(m.rotation.y,i<2?-.42:0);
}
assert(wiperAngle()< -2);
function wiperAngle(){return named(root,'Rear wiper').rotation.z;}
assert(lamps.x===1&&lamps.y===0&&lamps.z>.27);
assert.equal(shader.uniforms.uDrive.value.x,0);
car.step();
close(wiperAngle(),0);
assert(lamps.x===0&&lamps.y===1&&lamps.z<.1);
console.log('Car art', {player,near,far});

if(process.env.CAR_CHROME)await browserCheck();

async function browserCheck() {
    const require=createRequire(import.meta.url);
    const {chromium}=require('playwright');
    const cwd=fileURLToPath(new URL('../',import.meta.url));
    const bundler=existsSync(cwd+'tools/esbuild')?'tools/esbuild':'node_modules/.bin/esbuild';
    const js=execFileSync(bundler,['--bundle','--target=es2021'],{
        cwd,maxBuffer:9e6,encoding:'utf8',
        input:"import * as T from './lib/three.module.js'; import {createCar} from './src/view/car/index.js'; window.test=("+testFrames.toString()+")(T,createCar);"
    });
    const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,
        args:['--use-angle=gl-egl','--ignore-gpu-blocklist']});
    try{
        const page=await browser.newPage({viewport:{width:1040,height:570},deviceScaleFactor:+process.env.DPR||2});
        const errors=[];
        page.on('pageerror',e=>errors.push(e.message));
        page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
        await page.addScriptTag({content:js});
        const result=await page.evaluate(()=>window.test);
        assert.deepEqual(errors,[]);
        assert.equal(result.gl,0);
        assert(result.red>60&&result.amber>21);
        assert(result.brakeRise>10&&result.spotRise>40);
        assert.deepEqual(result.calls,[player.calls,near.calls,far.calls]);
        console.log('Car WebGL',result);
    }finally{
        await browser.close();
    }
}

function testFrames(T,createCar) {
    const renderer=new T.WebGLRenderer({antialias:true});
    renderer.setPixelRatio(devicePixelRatio);
    renderer.setSize(innerWidth,innerHeight);
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,innerWidth/innerHeight,.1,80);
    scene.background=new T.Color(0xacc5e0);
    scene.fog=new T.FogExp2(0x9caab5,.006);
    scene.add(new T.HemisphereLight(0xfffcf6,0x939cb8,1.21));
    scene.add(new T.DirectionalLight(0xffefc6,1.45));
    const car=createCar(),gl=renderer.getContext();
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
    const pixels=new Uint8Array(4*9);
    function sample(x,y,z) {
        const v=car.root.localToWorld(new T.Vector3(x,y,z)).project(camera);
        gl.readPixels(Math.floor((v.x+1)*w/2)-1,Math.floor((v.y+1)*h/2)-1,3,3,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        return [0,1,2].map(c=>pixels.reduce((n,b,i)=>n+(i%4===c?b:0),0)/9);
    }
    const view=z=>{
        camera.position.set(0,2.4,z);
        camera.lookAt(0,.84,0);
        renderer.render(scene,camera);
        return renderer.info.render.calls;
    };
    scene.add(car.root);
    const calls=[view(6)];
    let red=255,amber=255;
    for(let i=0;i<24;i++) {
        car.root.rotation.y=.27*Math.sin(.28*i);
        car.step({steer:.18*Math.cos(.32*i),spin:i*1.67,brake:i%2,time:i/34});
        view(6);
        for(const k of [-1,1]) {
            const [r,g]=sample(k*.605,.653,2.003),[,a,b]=sample(k*.747,.653,2.002);
            red=Math.min(red,r-g);
            amber=Math.min(amber,a-b);
        }
    }
    car.root.rotation.y=0;
    const lamp=(z,x,y,d,lit)=>{
        car.step({brake:+lit,lights:lit});
        view(z);
        return sample(x,y,d)[0];
    };
    const delta=point=>lamp(...point,true)-lamp(...point,false);
    const brakeRise=delta([6,.605,.653,2.003]),spotRise=delta([-6,.122,.654,-2.085]);
    scene.remove(car.root);
    scene.add(createCar(1).root);
    calls.push(view(6),view(35));
    return {red,amber,brakeRise,spotRise,calls,gl:gl.getError(),width:w};
}
