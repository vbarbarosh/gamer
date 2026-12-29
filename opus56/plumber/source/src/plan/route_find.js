import edge_from_nodes from '../helpers/edge_from_nodes.js';
import house_has_node from './house_has_node.js';
import node_edges from '../helpers/node_edges.js';
import steps from '../helpers/steps.js';

const TURN_COST = 2.5;
const JOINT_COST = 7;
const OVERLAP_COST = 2.5;
const DIRS = Object.keys(steps);

// The nodes a pipe runs through from one place to another. A straight way or
// one bend is taken when nothing stands there and nothing would be joined on
// the way; else the cheapest way round is looked for. `axis` is the way the
// hand went first. Returns null when there is no way.
function route_find(plan, house, obstacles, start, goal, axis)
{
    if (!house_has_node(house, start.x, start.y) || !house_has_node(house, goal.x, goal.y)) {
        return null;
    }
    const corners = [{x: goal.x, y: start.y}, {x: start.x, y: goal.y}];
    if (axis === 'v') {
        corners.reverse();
    }
    for (const corner of corners) {
        const out = [start, ...line_nodes(start, corner), ...line_nodes(corner, goal)];
        const is_straight = (start.x === goal.x) || (start.y === goal.y);
        if (is_route_free(plan, house, obstacles, out, is_straight)) {
            return out;
        }
    }
    return route_search(plan, house, obstacles, start, goal);
}

function line_nodes(from, to)
{
    const out = [];
    const dx = Math.sign(to.x - from.x);
    const dy = Math.sign(to.y - from.y);
    let {x, y} = from;

    while ((x !== to.x) || (y !== to.y)) {
        x += dx;
        y += dy;
        out.push({x, y});
    }
    return out;
}

function is_route_free(plan, house, obstacles, route, is_straight)
{
    for (let i = 1, end = route.length; i < end; ++i) {
        const a = route[i - 1];
        const b = route[i];
        const edge = edge_from_nodes(a.x, a.y, b.x, b.y);
        if (!house_has_node(house, b.x, b.y) || obstacles.is_blocked_by_edge[edge]) {
            return false;
        }

        // Along a pipe that is there already the new one takes its place:
        // only a straight pull does that.
        if (!is_straight && (plan.pipe_by_edge[edge] !== undefined)) {
            return false;
        }
        if ((i < end - 1) && !is_straight && node_joins(plan, obstacles, a, b, route[i + 1])) {
            return false;
        }
    }
    return true;
}

// Whether a pipe running a, b, c would be joined at b with what is there: it
// is not when it only crosses a straight pipe at a right angle.
function node_joins(plan, obstacles, a, b, c)
{
    const key = `${b.x},${b.y}`;
    if (obstacles.port_by_node[key] || obstacles.stub_by_node[key]) {
        return true;
    }
    const edges = node_edges(plan, b.x, b.y);
    const dirs = Object.keys(edges);
    if (dirs.length === 0) {
        return false;
    }
    if ((a.x !== c.x) && (a.y !== c.y)) {
        return true;
    }
    const is_across = (a.x === c.x) ? edges.left && edges.right : edges.up && edges.down;
    return !(is_across && (dirs.length === 2));
}

function route_search(plan, house, obstacles, start, goal)
{
    const best_by_state = {};
    const open = [{x: start.x, y: start.y, dir: '', cost: 0, rank: 0, previous: null}];
    while (open.length > 0) {
        const place = heap_pop(open);
        if ((place.x === goal.x) && (place.y === goal.y)) {
            return route_from_place(place);
        }
        const state = `${place.x},${place.y},${place.dir}`;
        if (best_by_state[state] <= place.cost) {
            continue;
        }
        best_by_state[state] = place.cost;
        for (const dir of DIRS) {
            const step = steps[dir];
            const x = place.x + step.x;
            const y = place.y + step.y;
            const edge = edge_from_nodes(place.x, place.y, x, y);
            if ((dir === steps[place.dir || 'up'].back && place.dir) || !house_has_node(house, x, y) || obstacles.is_blocked_by_edge[edge]) {
                continue;
            }
            let cost = place.cost + 1;

            if (place.dir && (place.dir !== dir)) {
                cost += TURN_COST;
            }
            if (plan.pipe_by_edge[edge] !== undefined) {
                cost += OVERLAP_COST;
            }
            if (place.previous && node_joins(plan, obstacles, place.previous, place, {x, y})) {
                cost += JOINT_COST;
            }
            const rank = cost + Math.abs(goal.x - x) + Math.abs(goal.y - y);
            heap_push(open, {x, y, dir, cost, rank, previous: place});
        }
    }
    return null;
}

function route_from_place(place)
{
    const out = [];
    for (let v = place; v; v = v.previous) {
        out.push({x: v.x, y: v.y});
    }
    out.reverse();
    return out;
}

function heap_push(heap, item)
{
    let i = heap.length;

    heap.push(item);
    while (i > 0) {
        const parent = (i - 1) >> 1;
        if (heap[parent].rank <= heap[i].rank) {
            break;
        }
        [heap[parent], heap[i]] = [heap[i], heap[parent]];
        i = parent;
    }
}

function heap_pop(heap)
{
    const first = heap[0];
    const last = heap.pop();
    let i = 0;

    if (heap.length === 0) {
        return first;
    }
    heap[0] = last;
    while (true) {
        const left = 2*i + 1;
        const right = left + 1;
        let least = i;

        if ((left < heap.length) && (heap[left].rank < heap[least].rank)) {
            least = left;
        }
        if ((right < heap.length) && (heap[right].rank < heap[least].rank)) {
            least = right;
        }
        if (least === i) {
            return first;
        }
        [heap[least], heap[i]] = [heap[i], heap[least]];
        i = least;
    }
}

export default route_find;
