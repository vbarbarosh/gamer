import {graphics,buildScene} from './scene.js';
import {course} from '../core/course.js';
import {settle} from '../core/vehicle.js';
import {grid} from '../core/race.js';

const stages=[];
export const getCourse=id=>stages[id]??=course(id);

export function director(canvas,prefs) {
    const gfx=graphics(canvas);
    const gl=gfx.renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info');
    const card=gl.getParameter(info?.UNMASKED_RENDERER_WEBGL??gl.RENDERER);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const thumbnail=document.createElement('canvas');
    thumbnail.width=304;thumbnail.height=160;
    const g=thumbnail.getContext('2d',{alpha:false});
    let view=null,race=null,display=null,quality=-1;
    let scale=1;
    function resize() {
        if (!view) return;
        const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
        scale=Math.min(Math.max(1,devicePixelRatio),[1.2,1.75,2.5][quality],
            Math.sqrt([1.13e6,2.55e6,7.2e6][quality]/(w*h)));
        view.resize(w,h,scale);
    }
    function bind(next,title) {
        const track=getCourse(next.stage);
        view?.dispose();
        view=null;
        quality=prefs.quality;
        race=next;
        display=title?{face:1,time:8}:null;
        view=buildScene(gfx,track,race,{quality,shadows:quality>0,shadowSize:quality===2?3072:2048,
            reflections:quality>0,motion:prefs.motion});
        resize();
    }
    function showCar() {
        const track=getCourse(prefs.stage);
        const preview=grid(track,{solo:true,paint:prefs.paint});
        const car=preview.cars[0];
        car.s=[325,1580,2980][prefs.stage];
        car.d=0;
        settle(car,track);
        bind(preview,true);
    }
    function draw(dt=0) {
        if (!view) return;
        if (display && !reduced.matches) display.time+=dt;
        view.world.settings.motion=prefs.motion && !reduced.matches;
        view.frame(race,dt,display?0:prefs.camera,display);
    }
    function picture() {
        if (!view || display || gl.isContextLost()) return '';
        const w=canvas.width,h=canvas.height;
        const cut=Math.min(w,h*1.9),high=cut/1.9;
        g.drawImage(canvas,(w-cut)*.5,(h-high)*.54,cut,high,0,0,304,160);
        return thumbnail.toDataURL('image/jpeg',.74);
    }
    function repaint() {
        if (!view || !display) return;
        race.paint=prefs.paint;
        view.repaint(race.paint);
    }
    function refresh() { if (view && quality!==prefs.quality) bind(race,!!display); }
    return {get view(){return view;},get title(){return !!display;},get scale(){return scale;},card,
        resize,bind,draw,refresh,repaint,showCar,picture};
}
