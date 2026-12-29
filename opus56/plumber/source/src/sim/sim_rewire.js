import burst_outlet_add from './burst_outlet_add.js';
import network_from_plan from './network_from_plan.js';
import part_state_make from './part_state_make.js';
import physics from './physics.js';

// Takes up a plan that has changed, also while the water runs: what was full
// and hot stays so, new pipes begin dry, and a cut one pours.
function sim_rewire(sim, plan)
{
    const old = sim.net;
    const net = network_from_plan(plan, sim.house, sim.fixtures);
    sim.plan = plan;
    sim.net = net;
    sim.is_grouped = false;
    const parts = [...plan.parts, ...sim.fixtures];
    const state_by_uid = {};
    for (const part of parts) {
        state_by_uid[part.uid] = sim.state_by_uid[part.uid] || part_state_make(part);
    }
    sim.state_by_uid = state_by_uid;
    if (old) {
        water_carry_over(old, net);
    }
    for (const part of parts) {
        if (state_by_uid[part.uid].is_burst) {
            burst_outlet_add(net, part);
        }
    }
    for (const source of net.sources) {
        if (source.kind === 'street') {
            source.pressure = sim.conditions.street;
        }
    }
}

function water_carry_over(old, net)
{
    const cell_by_key = {};
    const head_by_node = {};
    for (const run of old.runs) {
        const n = run.cells.length;
        for (let i = 0; i < n; ++i) {
            const cell = run.cells[i];
            const is_wet = (i + 1 <= run.filled_a + 0.001) || (i >= n - run.filled_b - 0.001);
            cell_by_key[cell.key] = {temp: cell.temp, is_wet};
            if (cell.edge && (i > 0)) {
                head_by_node[`${cell.x},${cell.y}`] = {head: run.a.head + (run.b.head - run.a.head)*i/n, temp: cell.temp, is_wet};
            }
        }
    }
    for (const node of net.nodes) {
        const before = old.node_by_key[node.key] || head_by_node[`${node.x},${node.y}`] || old.node_by_key[`${node.x},${node.y}`];
        if (before) {
            node.head = before.head;
            node.temp = before.temp;
            node.is_wet = before.is_wet;
        }
        else {
            node.head = node.lift;
        }
    }
    for (const run of net.runs) {
        const n = run.cells.length;
        const befores = run.cells.map(v => cell_by_key[v.key]);
        for (let i = 0; i < n; ++i) {
            run.cells[i].temp = befores[i] ? befores[i].temp : physics.WATER_START_TEMP;
        }
        while ((run.filled_a < n) && befores[run.filled_a] && befores[run.filled_a].is_wet) {
            run.filled_a += 1;
        }
        while ((run.filled_a + run.filled_b < n) && befores[n - 1 - run.filled_b] && befores[n - 1 - run.filled_b].is_wet) {
            run.filled_b += 1;
        }
        if (run.filled_a > 0) {
            run.a.is_wet = true;
        }
        if ((run.filled_b > 0) || (run.filled_a === n)) {
            run.b.is_wet = true;
        }
        const old_run = old.run_by_uid[run.uid];
        if (old_run) {
            run.phase = old_run.phase;
            run.flow = old_run.flow;
        }
    }
}

export default sim_rewire;
