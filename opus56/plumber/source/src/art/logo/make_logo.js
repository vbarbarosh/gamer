import make_plan from '../../plan/make_plan.js';
import network_from_plan from '../../sim/network_from_plan.js';
import pipes_draw from '../pipes/pipes_draw.js';
import pipes_shape from '../pipes/pipes_shape.js';
import plan_route_lay from '../../plan/plan_route_lay.js';

const LETTERS = [
    {at: 0, pipes: [[0, 5, 0, 0, 3, 0, 3, 3, 0, 3]]},
    {at: 5, pipes: [[0, 0, 0, 5, 3, 5]]},
    {at: 10, pipes: [[0, 0, 0, 5, 3, 5, 3, 0]]},
    {at: 15, pipes: [[0, 5, 0, 0, 4, 0, 4, 5], [2, 0, 2, 3]]},
    {at: 21, pipes: [[0, 0, 0, 5, 3, 5, 3, 2, 0, 2], [0, 0, 2, 0, 2, 2]]},
    {at: 26, pipes: [[3, 0, 0, 0, 0, 5, 3, 5], [0, 2, 2, 2]]},
    {at: 31, pipes: [[0, 5, 0, 0, 3, 0, 3, 2, 0, 2], [2, 2, 2, 4, 3, 4, 3, 5]]},
];
const WIDE = 34;
const HIGH = 5;
const COLDEST = 10;
const HOTTEST = 66;
const BIG = 2;

// The name of the game laid in pipes, with water in them that is cold at
// one end and hot at the other.
function make_logo()
{
    const plan = make_plan();
    for (const letter of LETTERS) {
        for (const corners of letter.pipes) {
            plan_route_lay(plan, route_from(corners, letter.at), BIG);
        }
    }
    const net = network_from_plan(plan, {bottom: HIGH, w: WIDE, rooms: []}, []);
    for (const run of net.runs) {
        run.filled_a = run.cells.length;
        run.flow = 0.2;
        for (const cell of run.cells) {
            cell.temp = COLDEST + (HOTTEST - COLDEST)*cell.x/WIDE;
        }
    }
    const shape = pipes_shape(plan, net, []);
    return {wide: WIDE, high: HIGH, draw};

    function draw(pen, seconds) {
        for (const run of net.runs) {
            run.phase += seconds*3;
        }
        pipes_draw(pen, shape, 'water');
    }
}

function route_from(corners, left)
{
    const out = [{x: corners[0] + left, y: corners[1]}];
    for (let i = 2, end = corners.length; i < end; i += 2) {
        const goal = {x: corners[i] + left, y: corners[i + 1]};
        while ((out[out.length - 1].x !== goal.x) || (out[out.length - 1].y !== goal.y)) {
            const last = out[out.length - 1];
            out.push({x: last.x + Math.sign(goal.x - last.x), y: last.y + Math.sign(goal.y - last.y)});
        }
    }
    return out;
}

export default make_logo;
