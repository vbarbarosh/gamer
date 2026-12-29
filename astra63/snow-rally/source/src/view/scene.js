import * as T from '../../lib/three.module.js';
import {release,snowTexture} from './assets.js';
import {sample,place,position} from '../core/course.js';
import {brakeLights} from '../core/vehicle.js';
import {clamp,smooth,mix,decay} from '../core/math.js';
import {atmosphere} from './atmosphere.js';
import {plant,forest} from './forest.js';
import {banks} from './banks.js';
import {basins,ice} from './water.js';
import {land} from './land.js';
import {beams} from './beams.js';
import {finishPass} from './finish.js';
import {frameCar} from './showroom.js';
import {chaseSide} from './chase.js';
import {weather} from './weather.js';
import {wayside} from './wayside/index.js';
import {villages} from './village/index.js';
import {imprints} from './imprints.js';
import {createCar} from './car/index.js';

export function graphics(canvas) {
    const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'});
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFShadowMap;
    renderer.outputColorSpace=T.SRGBColorSpace;
    const snow=snowTexture();
    return {renderer,snow};
}

export function buildScene(gfx,track,race,settings={shadows:true,shadowSize:2048}) {
    const {renderer}=gfx;
    const scene=new T.Scene();
    const camera=new T.PerspectiveCamera(54,16/9,.066,2400);
    renderer.shadowMap.enabled=settings.shadows;
    const segments=[];
    const world={...gfx,gfx,track,stage:track.stage,scene,camera,settings,add(object,s,ahead=332,behind=101) {
        scene.add(object);
        segments.push({object,s,ahead,behind});
    }};
    const sky=atmosphere(world);
    const finish=finishPass(world);
    const marks=imprints(world);
    const lakes=basins(track);
    plant(world);
    banks(world);
    land(world);
    const water=ice(world,lakes);
    forest(world);
    const town=villages(world);
    const timing=wayside(world);
    const fleet=race.cars.map((car,i)=>{
        const model=createCar(i,race.paint,i===0);
        scene.add(model.root);
        return model;
    });
    const lights=beams(world,fleet[0]);
    const snow=weather(world,fleet);
    const target=new T.Vector3(),follow=new T.Vector3(),eye=new T.Vector3();
    const center=new T.Vector3(),axis=new T.Vector3(),right=new T.Vector3();
    let speed=0;
    function frame(race,dt,mode=0,display=0) {
        const player=race.cars[0],s=player.s;
        for (const {object,s:at,ahead,behind} of segments) object.visible=at>s-behind && at<s+ahead;
        town(race.elapsed,dt,s);
        timing(race.elapsed,dt,s);
        marks.update(race);
        for (const car of race.cars) {
            const row=sample(track,car.s),p=place(row,car.d);
            const view=fleet[car.id];
            view.root.position.set(p.x,car.y,p.z);
            view.root.rotation.set(car.pitch,-row.a-car.yaw,car.roll,'YXZ');
            view.step({spin:car.spin,steer:car.steer,brake:brakeLights(car)?1:0,lights:true,
                travel:car.travel,time:race.elapsed,pitch:car.pitch,roll:car.roll,load:car.gas});
        }
        const r=sample(track,s),heading=r.a+player.yaw;
        const a=r.a+clamp(player.yaw*.45,-.58,.58);
        const car=fleet[0].root;
        center.copy(car.position);
        speed=dt===0?player.u:mix(speed,player.u,decay(5,dt));
        const v=Math.max(0,speed);
        axis.set(Math.sin(a),r.slope,-Math.cos(a));
        right.set(Math.cos(a),0,Math.sin(a));
        const high=mode===1;
        const dist=(high?10.3:7.08)+v*.016;
        eye.copy(center).addScaledVector(axis,-dist);
        eye.y+=(high?4.18:2.62)+.002*v;
        target.copy(center).addScaledVector(axis,high?8.2:5.5);
        target.y+=high?.9:1.04;
        let fov=55+v*.103;
        if (!display && mode!==2) chaseSide(track,s,center,eye,dist);
        if (mode===2) {
            eye.set(.36,1.25,-.92).applyQuaternion(car.quaternion).add(center);
            target.set(.36,.8,-12).applyQuaternion(car.quaternion).add(center);
            fov=69+v*.105;
        }
        if (display) {
            const turn=display.time*.086;
            const portrait=camera.aspect<=1 || innerWidth<=700 && innerHeight>500;
            const fit=portrait?clamp(.65/camera.aspect,1.04,1.39):Math.max(1,1.45/camera.aspect);
            const face=display.face??0;
            eye.copy(center).addScaledVector(axis,(face===0?-1:1)*(4.64+Math.sin(turn)*.7)*fit)
                .addScaledVector(right,((portrait?2.77:3.8)+.65*Math.cos(turn))*fit);
            eye.y+=1.24+.17*Math.sin(turn*.63)+.5*(fit-1)+(portrait?.23:0);
            target.copy(center).addScaledVector(right,portrait?0:(face===0?-1.28:1.28)*fit);
            target.y+=.9;
            fov=39;
        }
        camera.position.copy(eye);
        camera.lookAt(target);
        camera.fov=fov+Math.min(14,Math.max(0,(1.15-camera.aspect)*24));
        camera.updateProjectionMatrix();
        const tall=camera.aspect<=1 || innerWidth<=700 && innerHeight>500;
        if (display) frameCar(camera,car,tall);
        const shift=display?0:tall?-.266:mode===0?-.038:0;
        if (shift) {
            camera.projectionMatrix.elements[9]=shift;
            camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
        }
        follow.copy(center).addScaledVector(axis,18);
        sky(camera,dt,follow);
        world.lampDirection.set(center.x,center.z,Math.sin(heading),-Math.cos(heading));
        world.lampPower.value=[.08,.18,.7][race.stage];
        camera.updateMatrixWorld();
        lights(display);
        snow(race,dt);
        water.frame(s,dt);
        finish.paint(display?0:v,mode);
    }
    function resize(w,h,dpr=1) {
        renderer.setPixelRatio(dpr);
        renderer.setSize(w,h,false);
        camera.aspect=w/h;
        camera.updateProjectionMatrix();
    }
    function dispose() {
        world.directional.shadow.dispose();
        finish.dispose();
        marks.dispose();
        water.dispose();
        release(scene);
    }
    return {world,frame,resize,dispose,repaint:fleet[0].repaint};
}
