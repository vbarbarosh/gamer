import ground_draw from './ground_draw.js';
import house_draw from './house_draw.js';
import make_pen from '../make_pen.js';
import sky_draw from './sky_draw.js';
import stage_view from './stage_view.js';

const REST_MS = 90;
const AHEAD = 0.3;
const MOST_LARGER = 1.3;

// The still part of the picture is painted once on a layer of its own. While
// the camera moves the layer is moved with it. Where it would run out it is
// painted anew, wide enough for the way ahead, and sharp again when the
// camera rests.
function backdrop_draw(stage, house, is_dark)
{
    const {layer, ctx, camera} = stage;
    const view = stage_view(stage);
    const look = [house.uid, is_dark, stage.w, stage.h, stage.dpr].join();
    const place = `${view.x0},${view.y0},${camera.scale}`;
    const now = performance.now();
    if (layer.place !== place) {
        layer.place = place;
        layer.moved_at = now;
    }
    if ((layer.look !== look) || ((layer.painted_place !== place) && (now - layer.moved_at > REST_MS))) {
        layer_paint(stage, house, is_dark, view);
        layer.look = look;
        layer.painted_place = place;
    }
    else if (bare_sides(layer.view, view, camera.scale).length > 0) {
        layer_paint(stage, house, is_dark, view_ahead(stage, view));
        layer.painted_place = '';
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (layer.painted_place === place) {
        ctx.drawImage(layer.canvas, 0, 0);
        return;
    }
    const k = camera.scale*stage.dpr;
    ctx.drawImage(layer.canvas, (layer.view.x0 - view.x0)*k, (layer.view.y0 - view.y0)*k, (layer.view.x1 - layer.view.x0)*k, (layer.view.y1 - layer.view.y0)*k);
}

// The sides of the window that the layer does not reach, by a pixel or more.
function bare_sides(area, view, scale)
{
    const over = {x0: area.x0 - view.x0, y0: area.y0 - view.y0, x1: view.x1 - area.x1, y1: view.y1 - area.y1};
    return Object.keys(over).filter(v => over[v]*scale > 1);
}

// What the window shows now and where the camera is bound for; and, as a hand
// that moves it is likely to go on, some more on the sides that ran out.
function view_ahead(stage, view)
{
    const {camera, camera_goal, layer} = stage;
    const goal = stage_view({...stage, camera: camera_goal || camera});
    const more = {x0: view.x0 - view.x1, y0: view.y0 - view.y1, x1: view.x1 - view.x0, y1: view.y1 - view.y0};
    const out = {
        x0: Math.min(view.x0, goal.x0), y0: Math.min(view.y0, goal.y0),
        x1: Math.max(view.x1, goal.x1), y1: Math.max(view.y1, goal.y1),
    };
    for (const side of bare_sides(layer.view, view, camera.scale)) {
        out[side] += more[side]*AHEAD;
    }
    return out;
}

// Paints a part of the world as sharp as the window shows it, or a little
// less so when the part is much larger than the window.
function layer_paint(stage, house, is_dark, area)
{
    const {layer, canvas, camera} = stage;
    const w = area.x1 - area.x0;
    const h = area.y1 - area.y0;
    const k = Math.min(camera.scale*stage.dpr, Math.sqrt(MOST_LARGER*canvas.width*canvas.height/w/h));
    const width = Math.round(w*k);
    const height = Math.round(h*k);
    if (!layer.canvas) {
        layer.canvas = document.createElement('canvas');
        layer.pen = make_pen(layer.canvas.getContext('2d', {alpha: false}));
    }
    if ((layer.canvas.width !== width) || (layer.canvas.height !== height)) {
        layer.canvas.width = width;
        layer.canvas.height = height;
    }
    const {pen} = layer;
    pen.ctx.setTransform(width/w, 0, 0, height/h, -area.x0*width/w, -area.y0*height/h);
    sky_draw(pen, house, area, is_dark);
    ground_draw(pen, house, area, house.fixtures.find(v => v.kind === 'street'), is_dark);
    house_draw(pen, house, is_dark);
    layer.view = area;
}

export default backdrop_draw;
