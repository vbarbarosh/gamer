import metals from '../metals.js';
import part_body from '../../plan/part_body.js';
import part_draw from '../parts/part_draw.js';
import part_kinds from '../../parts/part_kinds.js';
import part_ports from '../../plan/part_ports.js';
import part_reading from '../parts/part_reading.js';
import pill_draw from './pill_draw.js';
import pipe_sizes from '../../parts/pipe_sizes.js';

const TONE_COLORS = {hot: '#E8502E', cold: '#2F7FD6', any: '#C77B4B', end: '#C77B4B'};
const YES = '#3FA564';
const NO = '#E0452F';
const OVER_HAND = 24;

// What the hand is about to do: the ports that wait for a pipe, the pipe
// being drawn, the part held over the house, what is picked.
function build_draw(pen, stage, game)
{
    const {tool, draft, held, picked, hover} = game;
    if (picked) {
        picked_draw(pen, game, picked);
    }
    if (tool.kind === 'remove' && hover && hover.thing) {
        thing_mark(pen, game, hover.thing, NO, 0.9);
    }
    else if (hover && hover.thing && !draft && !held) {
        thing_mark(pen, game, hover.thing, '#FFFFFF', 0.55);
    }
    rings_draw(pen, stage, game);
    if (draft) {
        draft_draw(pen, stage, draft);
    }
    else if (hover && hover.node && !held && (tool.kind === 'pipe') && !hover.thing) {
        dots_draw(pen, stage, hover);
    }
    if (held) {
        held_draw(pen, stage, held);
    }
}

// The places a pipe could start from, round the hand.
function dots_draw(pen, stage, hover)
{
    const {node} = hover;
    for (let i = -3; i <= 3; ++i) {
        for (let j = -3; j <= 3; ++j) {
            const far = Math.hypot(i, j);
            if (far < 3.4) {
                pen.disc(node.x + i, node.y + j, 0.075, `rgba(120,80,50,${0.42*(1 - far/3.6)})`);
            }
        }
    }
    pen.ring(node.x, node.y, 0.3 + Math.sin(stage.time*4)*0.03, metals.copper.body, 0.11);
    pen.disc(node.x, node.y, 0.13, metals.copper.body);
}

// The rings: a pipe wants to begin or to end at each of them. A pipe that
// ends open shows its water instead of a ring once it runs.
function rings_draw(pen, stage, game)
{
    const {sim, tool, draft, held} = game;
    const is_calling = (tool.kind === 'pipe') && !held;
    const pulse = 0.5 + 0.5*Math.sin(stage.time*3.4);
    for (const ring of stage.rings) {
        if (!ring.is_end || !sim.is_on) {
            port_draw(pen, ring, is_calling ? pulse : 0, Boolean(draft));
        }
    }
}

function port_draw(pen, port, pulse, is_drawing)
{
    const color = TONE_COLORS[port.tone];
    if (is_drawing || (pulse > 0)) {
        pen.ctx.globalAlpha = 0.5*(1 - pulse);
        pen.ring(port.x, port.y, 0.34 + pulse*0.42, color, 0.09);
        pen.ctx.globalAlpha = 1;
    }
    pen.disc(port.x, port.y, 0.33, '#FFFDF6');
    pen.ring(port.x, port.y, 0.3, color, 0.13);
    pen.disc(port.x, port.y, 0.11, color);
}

function draft_draw(pen, stage, draft)
{
    const {route, size, start, goal} = draft;
    const {ctx} = pen;
    const color = route ? metals.copper.body : NO;
    const points = [];
    for (const node of route || [start, goal]) {
        points.push(node.x, node.y);
    }
    if (points.length === 2) {
        pen.ring(start.x, start.y, 0.34, metals.copper.body, 0.12);
        return;
    }
    ctx.globalAlpha = 0.85;
    if (!route) {
        ctx.setLineDash([0.4, 0.4]);
    }
    pen.line(points, route ? metals.copper.edge : NO, pipe_sizes[size].width + 0.12);
    pen.line(points, color, pipe_sizes[size].width - 0.02);
    ctx.setLineDash([]);
    pen.line(points.map(v => v - pipe_sizes[size].width*0.2), 'rgba(255,240,222,0.55)', pipe_sizes[size].width*0.16);
    ctx.globalAlpha = 1;
    pen.ring(goal.x, goal.y, 0.42, route ? YES : NO, 0.1);
    const text = route ? `${(draft.cost.metres).toFixed(1)} m · €${draft.cost.price}` : 'No way through';
    tip_draw(pen, stage, goal.x, goal.y - 0.7 - OVER_HAND/stage.camera.scale, text, route ? '#22303C' : NO);
}

function tip_draw(pen, stage, x, y, text, color)
{
    const size = Math.max(0.72, 13/stage.camera.scale);
    pill_draw(pen, x, y, [{text, color}], {size, back: 'rgba(255,253,248,0.96)', edge: 'rgba(60,40,20,0.25)', at: 0.5});
}

function held_draw(pen, stage, held)
{
    const {part, reason} = held;
    const box = part_box(part);
    pen.ctx.globalAlpha = reason ? 0.55 : 0.92;
    part_draw(pen, part, part_reading(part, null, null), stage.time);
    pen.ctx.globalAlpha = 1;
    pen.ctx.setLineDash([0.4, 0.26]);
    pen.box_line(box.x0 - 0.16, box.y0 - 0.16, box.x1 - box.x0 + 0.32, box.y1 - box.y0 + 0.32, 0.3, reason ? NO : YES, 0.12);
    pen.ctx.setLineDash([]);
    if (!reason) {
        for (const port of part_ports(part)) {
            port_draw(pen, port, 0, false);
        }
    }
    if (reason) {
        tip_draw(pen, stage, (box.x0 + box.x1)/2, box.y1 + 0.5, reason, NO);
    }
}

// The room a part takes on the picture, valves and vents too.
function part_box(part)
{
    const {form} = part_kinds[part.kind];
    if (form === 'block' || form === 'fixture') {
        return part_body(part);
    }
    if (form === 'inline') {
        return {x0: part.x - 0.95, y0: part.y - 0.95, x1: part.x + 0.95, y1: part.y + 0.95};
    }
    const way = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]}[part.dir || 'up'];
    const x = part.x + way[0]*0.9;
    const y = part.y + way[1]*0.9;
    return {x0: x - 0.95, y0: y - 0.95, x1: x + 0.95, y1: y + 0.95};
}

function picked_draw(pen, game, picked)
{
    thing_mark(pen, game, picked, '#F0A63A', 1);
}

// Marks a part or a length of pipe.
function thing_mark(pen, game, thing, color, strength)
{
    const {ctx} = pen;
    ctx.globalAlpha = strength;
    if (thing.kind === 'part') {
        const part = game.plan.parts.find(v => v.uid === thing.uid) || game.fixtures.find(v => v.uid === thing.uid);
        if (part) {
            const box = part_box(part);
            pen.box_line(box.x0 - 0.14, box.y0 - 0.14, box.x1 - box.x0 + 0.28, box.y1 - box.y0 + 0.28, 0.3, 'rgba(30,20,10,0.35)', 0.2);
            pen.box_line(box.x0 - 0.14, box.y0 - 0.14, box.x1 - box.x0 + 0.28, box.y1 - box.y0 + 0.28, 0.3, color, 0.13);
        }
    }
    else {
        const run = game.sim.net.run_by_edge[thing.edge];
        const points = run ? thing_points(run, thing) : null;
        if (points) {
            pen.line(points, 'rgba(30,20,10,0.35)', pipe_sizes[run.size].width + 0.42);
            pen.line(points, color, pipe_sizes[run.size].width + 0.3);
            pen.line(points, metals.copper.body, pipe_sizes[run.size].width);
        }
    }
    ctx.globalAlpha = 1;
}

function thing_points(run)
{
    const out = [run.cells[0].x, run.cells[0].y];
    for (const cell of run.cells) {
        out.push(cell.x2, cell.y2);
    }
    return out;
}

export default build_draw;
