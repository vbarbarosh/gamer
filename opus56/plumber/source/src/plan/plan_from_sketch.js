import make_plan from './make_plan.js';
import part_kinds from '../parts/part_kinds.js';
import plan_route_lay from './plan_route_lay.js';

// A plan written by hand: the parts, then every pipe as its size and its
// corners, `[1, 6, 31, 6, 29, 18, 29]`. A pipe joins what its ends touch and
// goes over what it crosses, as one drawn by hand does.
function plan_from_sketch(sketch)
{
    const plan = make_plan();
    for (const pipe of sketch.pipes || []) {
        plan_route_lay(plan, route_from_corners(pipe.slice(1)), pipe[0]);
    }
    for (const part of sketch.parts || []) {
        const kind = part_kinds[part.kind];
        const item = {uid: `p${plan.next_uid}`, ...part};
        if (kind.set) {
            item.set = {...kind.set, ...part.set};
        }
        if ((part.kind === 'radiator') && !part.sections) {
            item.sections = kind.sections;
        }
        if ((kind.form === 'inline') && !part.axis) {
            item.axis = plan.pipe_by_edge[`${part.x},${part.y},v`] === undefined ? 'h' : 'v';
        }
        if ((kind.form === 'stub') && !part.dir) {
            item.dir = 'up';
        }
        plan.parts.push(item);
        plan.next_uid += 1;
    }
    return plan;
}

function route_from_corners(corners)
{
    const out = [{x: corners[0], y: corners[1]}];
    for (let i = 2, end = corners.length; i < end; i += 2) {
        const last = out[out.length - 1];
        const dx = Math.sign(corners[i] - last.x);
        const dy = Math.sign(corners[i + 1] - last.y);
        if (dx && dy) {
            throw new Error(`A pipe runs level or upright, not to ${corners[i]},${corners[i + 1]} from ${last.x},${last.y}`);
        }
        let x = last.x;
        let y = last.y;

        while ((x !== corners[i]) || (y !== corners[i + 1])) {
            x += dx;
            y += dy;
            out.push({x, y});
        }
    }
    return out;
}

export default plan_from_sketch;
