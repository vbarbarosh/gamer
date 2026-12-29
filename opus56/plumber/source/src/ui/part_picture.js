import dom from './dom.js';
import make_part from '../game/make_part.js';
import make_pen from '../art/make_pen.js';
import part_body from '../plan/part_body.js';
import part_draw from '../art/parts/part_draw.js';
import part_kinds from '../parts/part_kinds.js';
import part_reading from '../art/parts/part_reading.js';

const EXTRA_WIDE = {pump: 2.4, plug: 1.6};
const metal = {edge: '#7E4527', body: '#C77B4B', light: '#EDB68F'};

// A small picture of a part for the shelf, drawn by the same hand as in the
// house: a valve on a bit of pipe, a radiator whole.
function part_picture(kind_name, w, h)
{
    const canvas = dom('canvas.pb-picture', {'aria-hidden': 'true'});
    const dpr = Math.max(2, window.devicePixelRatio || 1);
    const {form} = part_kinds[kind_name];
    const part = {...make_part(kind_name), axis: 'h', dir: 'up'};
    if (kind_name === 'radiator') {
        part.sections = 7;
    }
    canvas.width = Math.round(w*dpr);
    canvas.height = Math.round(h*dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const pen = make_pen(canvas.getContext('2d'));
    const box = picture_box(part, form);
    const k = Math.min(canvas.width/(box.x1 - box.x0), canvas.height/(box.y1 - box.y0));
    pen.ctx.setTransform(k, 0, 0, k, canvas.width/2 - (box.x0 + box.x1)/2*k, canvas.height/2 - (box.y0 + box.y1)/2*k);
    if (form !== 'block') {
        for (const [color, width] of [[metal.edge, 0.58], [metal.body, 0.46]]) {
            pen.line((kind_name === 'plug') ? [-1.6, 0, 0, 0] : [-2, 0, 2, 0], color, width);
        }
        pen.line((kind_name === 'plug') ? [-1.6, -0.12, 0, -0.12] : [-2, -0.12, 2, -0.12], metal.light, 0.07);
    }
    if (kind_name === 'plug') {
        part.dir = 'right';
    }
    part_draw(pen, part, part_reading(part, null, null), 0.4);
    return canvas;
}

function picture_box(part, form)
{
    if (form === 'block') {
        const body = part_body(part);
        return {x0: body.x0 - 0.25, y0: body.y0 - 0.25, x1: body.x1 + 0.25, y1: body.y1 + 0.25};
    }
    const wide = EXTRA_WIDE[part.kind] || 2.1;
    return (form === 'stub') ? {x0: -wide, y0: -2, x1: wide, y1: 0.5} : {x0: -wide, y0: -1.45, x1: wide, y1: 0.95};
}

export default part_picture;
