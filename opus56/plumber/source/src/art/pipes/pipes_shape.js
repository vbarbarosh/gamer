import ends_from_edge from '../../helpers/ends_from_edge.js';
import net_tones from '../../sim/net_tones.js';
import node_edges from '../../helpers/node_edges.js';
import part_kinds from '../../parts/part_kinds.js';
import pipe_sizes from '../../parts/pipe_sizes.js';
import steps from '../../helpers/steps.js';

const ARM = 0.44;

// What the pipes of a plan look like: the line of every run, and the
// fittings they took at bends, joints and changes of size. Made once for a
// plan, drawn many times.
function pipes_shape(plan, net, fixtures)
{
    const out = {lines: [], line_by_uid: {}, casings: [], arms: [], collars: [], crossings: [], open_ends: []};
    const tones = net_tones(net, [...plan.parts, ...fixtures]);
    const inline_by_node = {};
    const stub_by_node = {};
    for (const part of plan.parts) {
        const form = part_kinds[part.kind].form;
        if (form !== 'block') {
            ((form === 'inline') ? inline_by_node : stub_by_node)[`${part.x},${part.y}`] = part;
        }
    }
    for (const pipe of pipe_sizes) {
        out.casings.push(new Path2D());
        out.arms.push({path: new Path2D(), width: pipe.width*1.36});
        out.collars.push({path: new Path2D(), width: pipe.width*1.62});
    }
    for (const run of net.runs) {
        if (run.kind === 'pipe') {
            const line = {run, size: run.size, points: line_points(run), tone: tones[run.uid] || ''};
            path_add(out.casings[run.size], line.points);
            out.lines.push(line);
            out.line_by_uid[run.uid] = line;
        }
    }
    for (const node of plan_nodes(plan)) {
        node_shape(out, plan, net, node, inline_by_node, stub_by_node);
    }
    return out;
}

// The corners of a run, as x, y, x, y.
function line_points(run)
{
    const out = [run.cells[0].x, run.cells[0].y];
    for (let i = 1, end = run.cells.length; i < end; ++i) {
        const before = run.cells[i - 1];
        const cell = run.cells[i];
        if ((before.x === before.x2) !== (cell.x === cell.x2)) {
            out.push(cell.x, cell.y);
        }
    }
    const last = run.cells[run.cells.length - 1];
    out.push(last.x2, last.y2);
    return out;
}

function path_add(path, points)
{
    path.moveTo(points[0], points[1]);
    for (let i = 2, end = points.length; i < end; i += 2) {
        path.lineTo(points[i], points[i + 1]);
    }
}

function plan_nodes(plan)
{
    const node_by_key = {};
    for (const edge of Object.keys(plan.pipe_by_edge)) {
        const ends = ends_from_edge(edge);
        node_by_key[`${ends.x},${ends.y}`] = {x: ends.x, y: ends.y};
        node_by_key[`${ends.x2},${ends.y2}`] = {x: ends.x2, y: ends.y2};
    }
    return Object.values(node_by_key);
}

function node_shape(out, plan, net, node, inline_by_node, stub_by_node)
{
    const {x, y} = node;
    const key = `${x},${y}`;
    const edges = node_edges(plan, x, y);
    const dirs = Object.keys(edges);
    const sizes = dirs.map(v => plan.pipe_by_edge[edges[v]]);
    if (plan.bridge_by_node[key]) {
        out.crossings.push({x, y, size: plan.pipe_by_edge[edges.up], up: net.run_by_edge[edges.up], down: net.run_by_edge[edges.down], up_edge: edges.up, down_edge: edges.down});
        return;
    }
    if (inline_by_node[key]) {
        return;
    }
    const is_straight = (dirs.length === 2) && (steps[dirs[0]].back === dirs[1]);
    if (dirs.length === 1) {
        end_shape(out, net, key, node, dirs[0], sizes[0], stub_by_node);
        return;
    }
    if (is_straight && (sizes[0] === sizes[1])) {
        return;
    }
    for (let i = 0, end = dirs.length; i < end; ++i) {
        arm_add(out, node, steps[dirs[i]], is_straight ? Math.max(...sizes) : sizes[i], sizes[i]);
    }
}

// One arm of a fitting, with the collar the pipe goes into.
function arm_add(out, node, step, size, collar_size)
{
    const {path} = out.arms[size];
    const collar = out.collars[collar_size].path;
    path.moveTo(node.x, node.y);
    path.lineTo(node.x + step.x*ARM, node.y + step.y*ARM);
    collar.moveTo(node.x + step.x*(ARM - 0.04), node.y + step.y*(ARM - 0.04));
    collar.lineTo(node.x + step.x*(ARM + 0.12), node.y + step.y*(ARM + 0.12));
}

// Where a pipe ends: a nut at the port of a part, a bare collar in the open.
function end_shape(out, net, key, node, dir, size, stub_by_node)
{
    const step = steps[dir];
    const collar = out.collars[size].path;
    const net_node = net.node_by_key[key];
    collar.moveTo(node.x + step.x*0.06, node.y + step.y*0.06);
    collar.lineTo(node.x + step.x*0.32, node.y + step.y*0.32);
    if (!stub_by_node[key] && net_node && (net_node.port_names.length === 0)) {
        out.open_ends.push({x: node.x, y: node.y, dir: steps[dir].back, size});
    }
}

export default pipes_shape;
