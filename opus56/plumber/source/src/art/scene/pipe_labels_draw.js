import pill_draw from './pill_draw.js';

const LEAST_CELLS = 4;
const LEAST_PIXELS = 11.5;
const SHARES = [0.5, 0.35, 0.65, 0.2, 0.8];

// Numbers on the pipes in the views of pressure, flow and heat: one on every
// length that has room for it. `boxes` are the labels already there.
function pipe_labels_draw(pen, stage, game, boxes)
{
    const {view} = game;
    if (view === 'water') {
        return;
    }
    const size = Math.max(0.6, LEAST_PIXELS/stage.camera.scale);
    const taken = [...boxes];
    const lines = [...stage.shape.lines].sort((a, b) => b.run.cells.length - a.run.cells.length);
    for (const {run} of lines) {
        const is_full = (run.filled_a + run.filled_b >= run.cells.length);
        if ((run.cells.length < LEAST_CELLS) || !is_full) {
            continue;
        }
        const place = SHARES.map(v => cell_middle(run.cells[Math.floor(run.cells.length*v)])).find(v => is_free(v, taken, size));
        if (place) {
            const words = [{text: run_text(run, place.y, view), color: '#FFFFFF', weight: 700}];
            taken.push(pill_draw(pen, place.x, place.y - size*0.75, words, {size, back: 'rgba(22,30,40,0.82)', edge: null, at: 0.5}));
        }
    }
}

function cell_middle(cell)
{
    return {x: (cell.x + cell.x2)/2, y: (cell.y + cell.y2)/2};
}

function is_free({x, y}, taken, size)
{
    return !taken.some(v => (v.x0 < x + size*1.6) && (v.x1 > x - size*1.6) && (v.y0 < y + size*0.9) && (v.y1 > y - size*0.9));
}

function run_text(run, y, view)
{
    if (view === 'flow') {
        return `${(Math.abs(run.flow)*60).toFixed(1)}`;
    }
    if (view === 'heat') {
        return `${Math.round(run.cells[Math.floor(run.cells.length/2)].temp)}°`;
    }
    const head = (run.a.head + run.b.head)/2;
    const lift = run.a.lift + (run.a.y - y)*2.4525;
    return `${Math.max(0, (head - lift)/100).toFixed(1)}`;
}

export default pipe_labels_draw;
