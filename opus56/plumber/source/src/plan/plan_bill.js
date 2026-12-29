import ends_from_edge from '../helpers/ends_from_edge.js';
import fitting_prices from '../parts/fitting_prices.js';
import node_edges from '../helpers/node_edges.js';
import part_kinds from '../parts/part_kinds.js';
import pipe_sizes from '../parts/pipe_sizes.js';

const FITTING_NAMES = {elbow: 'Elbow', tee: 'Tee', cross: 'Cross', crossover: 'Crossover', adapter: 'Adapter'};
const CELLS_IN_METRE = 4;

// What a plan costs beyond what stood in the house before: a line for every
// kind of part, for the metres of each pipe and for the fittings they took.
function plan_bill(plan, base)
{
    const lines = [];
    const count_by_name = plan_counts(plan);
    const base_count_by_name = base ? plan_counts(base) : {};
    let total = 0;

    for (const name of Object.keys(count_by_name)) {
        const item = count_by_name[name];
        const count = item.count - (base_count_by_name[name] ? base_count_by_name[name].count : 0);
        if (count > 0) {
            const price = count*item.price;
            lines.push({name, count, unit: item.unit, price});
            total += price;
        }
    }
    return {lines, total: Math.round(total)};
}

function plan_counts(plan)
{
    const out = {};
    for (const part of plan.parts) {
        const kind = part_kinds[part.kind];
        const sections = part.sections || kind.sections;
        const name = kind.section_price ? `${kind.name}, ${sections} sections` : kind.name;
        count_add(out, name, 1, kind.price + (kind.section_price || 0)*(sections || 0), '');
    }
    for (const size of Object.values(plan.pipe_by_edge)) {
        count_add(out, `${pipe_sizes[size].name} pipe`, 1/CELLS_IN_METRE, pipe_sizes[size].price, 'm');
    }
    for (const key of Object.keys(plan_nodes(plan))) {
        const [x, y] = key.split(',').map(Number);
        for (const fitting of node_fittings(plan, x, y)) {
            count_add(out, FITTING_NAMES[fitting], 1, fitting_prices[fitting], '');
        }
    }
    return out;
}

function count_add(count_by_name, name, count, price, unit)
{
    if (!count_by_name[name]) {
        count_by_name[name] = {count: 0, price, unit};
    }
    count_by_name[name].count += count;
}

function plan_nodes(plan)
{
    const out = {};
    for (const edge of Object.keys(plan.pipe_by_edge)) {
        const ends = ends_from_edge(edge);
        out[`${ends.x},${ends.y}`] = true;
        out[`${ends.x2},${ends.y2}`] = true;
    }
    return out;
}

function node_fittings(plan, x, y)
{
    const out = [];
    const edges = node_edges(plan, x, y);
    const dirs = Object.keys(edges);
    if (dirs.length === 4) {
        out.push(plan.bridge_by_node[`${x},${y}`] ? 'crossover' : 'cross');
    }
    else if (dirs.length === 3) {
        out.push('tee');
    }
    else if ((dirs.length === 2) && !(edges.left && edges.right) && !(edges.up && edges.down)) {
        out.push('elbow');
    }
    if (!plan.bridge_by_node[`${x},${y}`]) {
        const sizes = new Set(Object.values(edges).map(v => plan.pipe_by_edge[v]));
        for (let i = 1, end = sizes.size; i < end; ++i) {
            out.push('adapter');
        }
    }
    return out;
}

export default plan_bill;
