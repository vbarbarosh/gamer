import edge_from_nodes from '../helpers/edge_from_nodes.js';
import node_edges from '../helpers/node_edges.js';

// Lays a pipe along the nodes of a route. It joins what it starts from and
// what it ends at; on its way it goes over a straight pipe that lies across.
// Laid over a pipe that is there, it takes its place in its own size.
function plan_route_lay(plan, route, size)
{
    for (let i = 1, end = route.length - 1; i < end; ++i) {
        const a = route[i - 1];
        const b = route[i];
        const c = route[i + 1];
        const edges = node_edges(plan, b.x, b.y);
        const is_upright = (a.x === c.x);
        const is_level = (a.y === c.y);
        const is_over = (is_upright && edges.left && edges.right && !edges.up && !edges.down)
            || (is_level && edges.up && edges.down && !edges.left && !edges.right);
        if (is_over && !plan.parts.some(v => (v.x === b.x) && (v.y === b.y) && ('axis' in v || 'dir' in v))) {
            plan.bridge_by_node[`${b.x},${b.y}`] = true;
        }
    }
    for (let i = 1, end = route.length; i < end; ++i) {
        plan.pipe_by_edge[edge_from_nodes(route[i - 1].x, route[i - 1].y, route[i].x, route[i].y)] = size;
    }
}

export default plan_route_lay;
