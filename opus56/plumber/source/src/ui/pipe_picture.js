import dom from './dom.js';
import make_pen from '../art/make_pen.js';
import metals from '../art/metals.js';
import pipe_sizes from '../parts/pipe_sizes.js';

const CELL_PIXELS = 22;

// A piece of pipe for the shelf, as thick beside the others as in the house.
function pipe_picture(size, w, h)
{
    const canvas = dom('canvas.pb-picture', {'aria-hidden': 'true'});
    const dpr = Math.max(2, window.devicePixelRatio || 1);
    const k = CELL_PIXELS*dpr;
    const thick = pipe_sizes[size].width;
    const x1 = w/CELL_PIXELS - 0.35;
    const y = h/CELL_PIXELS/2;
    canvas.width = Math.round(w*dpr);
    canvas.height = Math.round(h*dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const pen = make_pen(canvas.getContext('2d'));
    pen.ctx.setTransform(k, 0, 0, k, 0, 0);
    pen.line([0.35, y, x1, y], metals.copper.edge, thick + 0.12);
    pen.line([0.35, y, x1, y], metals.copper.body, thick);
    pen.line([0.35, y - thick*0.24, x1, y - thick*0.24], metals.copper.light, thick*0.2);
    return canvas;
}

export default pipe_picture;
