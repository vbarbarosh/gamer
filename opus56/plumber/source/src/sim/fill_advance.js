import part_body from '../plan/part_body.js';
import physics from './physics.js';

const PIPE_SPEED = [17, 14, 10];
const SPEED_BY_KIND = {boiler: 2.5, wood_boiler: 2.5, radiator: 11, hot_tank: 3, water_heater: 4};

// Lets the water on through the dry pipes: from where it comes in, up every
// way that is open, till all is full. Over the level of an open tank it does
// not rise.
function fill_advance(sim, seconds)
{
    const net = sim.net;
    for (const source of net.sources) {
        source.node.is_wet = true;
    }
    if (!sim.is_grouped) {
        groups_find(sim);
    }
    for (const group of sim.groups) {
        group.is_filling = false;
    }
    for (const run of net.runs) {
        const n = run.cells.length;
        const group = sim.groups[run.a.group];
        if (run.is_closed) {
            continue;
        }
        if (run.filled_a + run.filled_b < n) {
            run_fill(sim, run, group, seconds);
        }
        if (run.filled_a + run.filled_b >= n) {
            run.a.is_wet = run.a.is_wet || !run.one_way;
            run.b.is_wet = true;
        }
    }
}

function run_fill(sim, run, group, seconds)
{
    const n = run.cells.length;
    const step = seconds*((run.kind === 'pipe') ? PIPE_SPEED[run.size] : (SPEED_BY_KIND[run.kind] || 16));
    const before = run.filled_a + run.filled_b;
    if (run.a.is_wet) {
        run.filled_a = Math.min(n - run.filled_b, run.filled_a + step, cells_under(run, group.ceiling, 1));
    }
    if (run.b.is_wet && !run.one_way) {
        run.filled_b = Math.min(n - run.filled_a, run.filled_b + step, cells_under(run, group.ceiling, -1));
    }
    if (run.filled_a + run.filled_b > before) {
        group.is_filling = true;
    }
    if ((run.filled_a + run.filled_b >= n) && (run.kind === 'radiator') && sim.conditions.has_air) {
        const state = sim.state_by_uid[run.part.uid];
        if (!state.had_air) {
            state.had_air = true;
            state.air = physics.AIR_AT_START;
        }
    }
}

// How many cells of a run, counted from one end, lie under a height.
function cells_under(run, ceiling, way)
{
    const n = run.cells.length;
    if (ceiling === -Infinity) {
        return n;
    }
    for (let i = 0; i < n; ++i) {
        const cell = run.cells[(way > 0) ? i : n - 1 - i];
        const top = (cell.edge) ? Math.min(cell.y, cell.y2) : Math.min(run.a.y, run.b.y);
        if (top < ceiling) {
            return i;
        }
    }
    return n;
}

// The parts of the network that open valves join; the boiler of one waits
// till all of its own is full.
function groups_find(sim)
{
    const net = sim.net;
    sim.groups = [];
    for (const node of net.nodes) {
        node.group = -1;
    }
    for (const first of net.nodes) {
        if (first.group !== -1) {
            continue;
        }
        const group = {index: sim.groups.length, ceiling: -Infinity, is_filling: false, has_store: false, has_street: false};
        const open = [first];
        sim.groups.push(group);
        first.group = group.index;
        while (open.length > 0) {
            const node = open.pop();
            for (const run of node.runs) {
                const other = (run.a === node) ? run.b : run.a;
                if (!run.is_closed && (other.group === -1)) {
                    other.group = group.index;
                    open.push(other);
                }
            }
        }
    }
    for (const store of net.stores) {
        const group = sim.groups[store.node.group];
        group.has_store = true;
        if (store.kind === 'open_tank') {
            group.ceiling = Math.max(group.ceiling, part_body(store.part).y0);
        }
    }
    for (const source of net.sources) {
        if (source.kind === 'street') {
            sim.groups[source.node.group].has_street = true;
        }
        if (source.kind === 'fill') {
            // With an open tank the water stands as high as the tank, not at
            // a pressure somebody set.
            const group = sim.groups[source.node.group];
            const depth = (source.node.y - group.ceiling - 0.6)*physics.CELL_LIFT;
            source.pressure = (group.ceiling === -Infinity) ? physics.FILL_PRESSURE : Math.max(depth, 0);
        }
    }
    sim.is_grouped = true;
}

export default fill_advance;
