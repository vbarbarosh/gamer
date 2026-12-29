import flow_color from './flow_color.js';
import heat_color from './heat_color.js';
import metals from '../metals.js';
import pipe_sizes from '../../parts/pipe_sizes.js';
import pressure_color from './pressure_color.js';
import water_color from '../water_color.js';

const DRY = {'': '#54331F', hot: '#8A3524', cold: '#2C4C72', both: '#6A3D6E'};
const CHANNEL = 0.56;

// The copper pipes and what is in them: dark and dry before the water comes,
// then its colour cell by cell, with light dashes that go the way it goes.
function pipes_draw(pen, shape, view)
{
    casings_draw(pen, shape);
    for (const line of shape.lines) {
        channel_draw(pen, line, view);
    }
    for (const line of shape.lines) {
        dashes_draw(pen, line, line.points);
    }
    gloss_draw(pen, shape);
    for (const crossing of shape.crossings) {
        crossing_draw(pen, crossing, view);
    }
}

function casings_draw(pen, shape)
{
    const ctx = pen.ctx;
    const {copper, brass} = metals;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'butt';
    ctx.save();
    ctx.translate(0.13, 0.17);
    for (let i = 0, end = pipe_sizes.length; i < end; ++i) {
        path_stroke(ctx, shape.casings[i], 'rgba(30,18,8,0.2)', pipe_sizes[i].width + 0.08);
    }
    ctx.restore();
    for (let i = pipe_sizes.length - 1; i >= 0; --i) {
        path_stroke(ctx, shape.casings[i], pen.tone(copper.edge), pipe_sizes[i].width + 0.1);
    }
    for (let i = pipe_sizes.length - 1; i >= 0; --i) {
        path_stroke(ctx, shape.casings[i], pen.tone(copper.body), pipe_sizes[i].width - 0.02);
    }
    for (const list of [shape.arms, shape.collars]) {
        for (const item of list) {
            path_stroke(ctx, item.path, pen.tone(brass.edge), item.width + 0.1);
        }
        for (const item of list) {
            path_stroke(ctx, item.path, pen.tone(brass.body), item.width - 0.02);
        }
    }
}

function path_stroke(ctx, path, color, width)
{
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(path);
}

// Goes along a run and strokes together the cells that look the same.
function channel_draw(pen, line, view)
{
    const {run} = line;
    const ctx = pen.ctx;
    const n = run.cells.length;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = pipe_sizes[line.size].width*CHANNEL;
    ctx.strokeStyle = DRY[line.tone];
    if (run.filled_a + run.filled_b < n) {
        ctx.beginPath();
        points_trace(ctx, line.points);
        ctx.stroke();
        if (run.filled_a + run.filled_b <= 0) {
            return;
        }
    }
    let color = null;
    let is_open = false;

    for (let i = 0; i < n; ++i) {
        const cell = run.cells[i];
        const wet_a = Math.max(0, Math.min(1, run.filled_a - i));
        const wet_b = Math.max(0, Math.min(1, run.filled_b - (n - 1 - i)));
        if (wet_a + wet_b <= 0.02) {
            if (is_open) {
                ctx.stroke();
                is_open = false;
            }
            color = null;
            continue;
        }
        const next_color = cell_color(run, cell, i, view);
        const is_part = (wet_a + wet_b < 1);
        const from = (is_part && (wet_a === 0)) ? 1 - wet_b : 0;
        const to = (is_part && (wet_b === 0)) ? wet_a : 1;
        if ((next_color !== color) || (from > 0)) {
            if (is_open) {
                ctx.stroke();
            }
            ctx.strokeStyle = next_color;
            ctx.beginPath();
            ctx.moveTo(cell.x + (cell.x2 - cell.x)*from, cell.y + (cell.y2 - cell.y)*from);
            color = next_color;
            is_open = true;
        }
        ctx.lineTo(cell.x + (cell.x2 - cell.x)*to, cell.y + (cell.y2 - cell.y)*to);
    }
    if (is_open) {
        ctx.stroke();
    }
}

function cell_color(run, cell, i, view)
{
    switch (view) {
    case 'pressure': {
        const share = (i + 0.5)/run.cells.length;
        const head = run.a.head + (run.b.head - run.a.head)*share;
        const lift = run.a.lift + (run.a.y - (cell.y + cell.y2)/2)*2.4525;
        return pressure_color(head - lift);
    }
    case 'flow':
        return flow_color(run.flow*60);
    case 'heat':
        return heat_color(cell.temp);
    default:
        return water_color(cell.temp);
    }
}

function points_trace(ctx, points)
{
    ctx.moveTo(points[0], points[1]);
    for (let i = 2, end = points.length; i < end; i += 2) {
        ctx.lineTo(points[i], points[i + 1]);
    }
}

function dashes_draw(pen, line, points)
{
    const {run} = line;
    const ctx = pen.ctx;
    const litres = Math.abs(run.flow)*60;
    if (litres < 0.12) {
        return;
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = pipe_sizes[line.size].width*0.17;
    ctx.strokeStyle = `rgba(255,255,255,${Math.min(0.92, 0.42 + litres*0.06)})`;
    ctx.setLineDash([0.34, 0.92]);
    ctx.lineDashOffset = -run.phase;
    ctx.beginPath();
    points_trace(ctx, points);
    ctx.stroke();
    ctx.setLineDash([]);
}

function gloss_draw(pen, shape)
{
    const ctx = pen.ctx;
    ctx.lineCap = 'butt';
    for (let i = 0, end = pipe_sizes.length; i < end; ++i) {
        const far = pipe_sizes[i].width*0.36;
        ctx.save();
        ctx.translate(-far, -far);
        path_stroke(ctx, shape.casings[i], 'rgba(255,236,214,0.5)', pipe_sizes[i].width*0.11);
        ctx.restore();
    }
}

// The upright pipe goes over the level one, a little shadow under it.
function crossing_draw(pen, crossing, view)
{
    const {x, y, up, down} = crossing;
    const {width} = pipe_sizes[crossing.size];
    const ctx = pen.ctx;
    const {copper} = metals;
    ctx.lineCap = 'butt';
    for (const [color, wide, far, dx] of [['rgba(30,18,8,0.34)', width + 0.34, 0.5, 0.03], [pen.tone(copper.edge), width + 0.12, 0.62, 0], [pen.tone(copper.body), width, 0.62, 0]]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = wide;
        ctx.beginPath();
        ctx.moveTo(x + dx, y - far);
        ctx.lineTo(x + dx, y + far);
        ctx.stroke();
    }
    for (const [run, edge, to] of [[up, crossing.up_edge, -0.66], [down, crossing.down_edge, 0.66]]) {
        const i = run.cells.findIndex(v => v.edge === edge);
        const is_wet = (i < run.filled_a) || (i >= run.cells.length - run.filled_b);
        ctx.strokeStyle = is_wet ? cell_color(run, run.cells[i], i, view) : DRY[''];
        ctx.lineWidth = width*CHANNEL;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + to);
        ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,236,214,0.5)';
    ctx.lineWidth = width*0.11;
    ctx.beginPath();
    ctx.moveTo(x - width*0.36, y - 0.62);
    ctx.lineTo(x - width*0.36, y + 0.62);
    ctx.stroke();
}

export default pipes_draw;
