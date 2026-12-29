import node_edges from '../helpers/node_edges.js';
import part_kinds from '../parts/part_kinds.js';

// After pipes went: a crossing with fewer than four pipes is none any more,
// and what hung on a pipe that is gone goes with it.
function plan_tidy(plan)
{
    for (const key of Object.keys(plan.bridge_by_node)) {
        const [x, y] = key.split(',').map(Number);
        if (Object.keys(node_edges(plan, x, y)).length < 4) {
            delete plan.bridge_by_node[key];
        }
    }
    plan.parts = plan.parts.filter(v => (part_kinds[v.kind].form !== 'stub') || v.is_locked || (Object.keys(node_edges(plan, v.x, v.y)).length > 0));
}

export default plan_tidy;
