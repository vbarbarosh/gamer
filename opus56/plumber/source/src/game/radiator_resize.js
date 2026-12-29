import edge_from_nodes from '../helpers/edge_from_nodes.js';
import node_edges from '../helpers/node_edges.js';
import part_ports from '../plan/part_ports.js';
import placement_check from '../plan/placement_check.js';
import plan_copy from '../plan/plan_copy.js';

// The plan with a radiator longer or shorter to its right. The pipe of its
// right end stays joined: it grows or shrinks with it. Returns {plan} or
// {reason}.
function radiator_resize(game, uid, sections)
{
    const plan = plan_copy(game.plan);
    const part = plan.parts.find(v => v.uid === uid);
    const before = part_ports(part)[1];
    part.sections = sections;
    const after = part_ports(part)[1];
    const edge = edge_from_nodes(Math.min(before.x, after.x), before.y, Math.max(before.x, after.x), before.y);
    const pipe = Object.values(node_edges(plan, before.x, before.y))[0];
    if (plan.pipe_by_edge[edge] !== undefined) {
        delete plan.pipe_by_edge[edge];
    }
    else if (pipe !== undefined) {
        plan.pipe_by_edge[edge] = plan.pipe_by_edge[pipe];
    }
    const rest = {...plan, parts: plan.parts.filter(v => v !== part)};
    const reason = placement_check(rest, game.house, game.fixtures, part);
    return reason ? {reason} : {plan};
}

export default radiator_resize;
