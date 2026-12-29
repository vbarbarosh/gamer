import edge_from_nodes from '../helpers/edge_from_nodes.js';
import part_body from './part_body.js';
import part_kinds from '../parts/part_kinds.js';
import part_ports from './part_ports.js';
import steps from '../helpers/steps.js';

// What a new pipe has to go round: the cells inside the parts, the sides of
// a valve where no pipe can join it, the cell a vent or a gauge stands in.
// `port_by_node` tells the nodes that are somebody's port.
function plan_obstacles(plan, fixtures)
{
    const out = {is_blocked_by_edge: {}, port_by_node: {}, inline_by_node: {}, stub_by_node: {}};
    for (const fixture of fixtures) {
        for (const port of part_ports(fixture)) {
            out.port_by_node[`${port.x},${port.y}`] = port;
        }
    }
    for (const part of plan.parts) {
        const form = part_kinds[part.kind].form;
        if (form === 'block') {
            block_edges_add(out.is_blocked_by_edge, part_body(part));
            for (const port of part_ports(part)) {
                out.port_by_node[`${port.x},${port.y}`] = port;
            }
        }
        else if (form === 'inline') {
            out.inline_by_node[`${part.x},${part.y}`] = part;
            for (const step of Object.values(steps)) {
                if (step.axis !== part.axis) {
                    out.is_blocked_by_edge[edge_from_nodes(part.x, part.y, part.x + step.x, part.y + step.y)] = true;
                }
            }
        }
        else {
            const step = steps[part.dir || 'up'];
            out.stub_by_node[`${part.x},${part.y}`] = part;
            out.is_blocked_by_edge[edge_from_nodes(part.x, part.y, part.x + step.x, part.y + step.y)] = true;
        }
    }
    return out;
}

function block_edges_add(is_blocked_by_edge, body)
{
    for (let y = body.y0; y <= body.y1; ++y) {
        for (let x = body.x0; x <= body.x1; ++x) {
            if ((x < body.x1) && (y > body.y0) && (y < body.y1)) {
                is_blocked_by_edge[edge_from_nodes(x, y, x + 1, y)] = true;
            }
            if ((y < body.y1) && (x > body.x0) && (x < body.x1)) {
                is_blocked_by_edge[edge_from_nodes(x, y, x, y + 1)] = true;
            }
        }
    }
}

export default plan_obstacles;
