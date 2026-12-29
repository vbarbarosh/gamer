import edge_from_nodes from './edge_from_nodes.js';
import steps from './steps.js';

const DIRS = Object.keys(steps);

// The pipes that meet at a node, by the way each leaves it.
function node_edges(plan, x, y)
{
    const out = {};
    for (const dir of DIRS) {
        const edge = edge_from_nodes(x, y, x + steps[dir].x, y + steps[dir].y);
        if (plan.pipe_by_edge[edge] !== undefined) {
            out[dir] = edge;
        }
    }
    return out;
}

export default node_edges;
