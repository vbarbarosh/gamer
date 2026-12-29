import edge_from_nodes from '../helpers/edge_from_nodes.js';
import ends_from_edge from '../helpers/ends_from_edge.js';
import house_room_at from '../plan/house_room_at.js';
import part_kinds from '../parts/part_kinds.js';
import part_ports from '../plan/part_ports.js';
import physics from './physics.js';
import pipe_sizes from '../parts/pipe_sizes.js';

const OPEN_END_QUAD = [108, 14, 2.1];

// The water's view of a plan: places where pipes meet (`nodes`) and the ways
// between them (`runs`), each a line of cells that carry heat. A run is a
// length of pipe of one size, or the inside of a part. Where water can come
// in stands in `sources`, where it can go out in `outlets`, and what takes
// it in as it grows in `stores`.
function network_from_plan(plan, house, fixtures)
{
    const out = {house, nodes: [], node_by_key: {}, runs: [], run_by_uid: {}, run_by_edge: {}, sources: [], outlets: [], stores: [], vents: [], gauges: []};
    const inline_by_node = {};
    const stub_by_node = {};
    for (const part of plan.parts) {
        const form = part_kinds[part.kind].form;
        if (form === 'inline') {
            inline_by_node[`${part.x},${part.y}`] = part;
        }
        else if (form === 'stub') {
            stub_by_node[`${part.x},${part.y}`] = part;
        }
    }
    const links_by_node = {};
    const ends = Object.keys(plan.pipe_by_edge).map(v => ends_from_edge(v));
    for (const end of ends) {
        end.size = plan.pipe_by_edge[edge_from_nodes(end.x, end.y, end.x2, end.y2)];
        end.edge = edge_from_nodes(end.x, end.y, end.x2, end.y2);
        end.a = node_key(plan, inline_by_node, end.x, end.y, end.axis, 'b');
        end.b = node_key(plan, inline_by_node, end.x2, end.y2, end.axis, 'a');
        node_add(out, end.a, end.x, end.y).pipes += 1;
        node_add(out, end.b, end.x2, end.y2).pipes += 1;
        link_add(links_by_node, end.a, end);
        link_add(links_by_node, end.b, end);
    }
    const is_stop_by_key = {};
    for (const part of [...plan.parts, ...fixtures]) {
        part_runs_add(out, part, is_stop_by_key);
    }
    for (const node of out.nodes) {
        const links = links_by_node[node.key] || [];
        if ((links.length !== 2) || (links[0].size !== links[1].size) || stub_by_node[`${node.x},${node.y}`]) {
            is_stop_by_key[node.key] = true;
        }
    }
    pipe_runs_add(out, links_by_node, is_stop_by_key);
    open_ends_add(out, links_by_node, stub_by_node, inline_by_node);
    for (const run of out.runs) {
        out.run_by_uid[run.uid] = run;
    }
    return out;
}

function node_key(plan, inline_by_node, x, y, axis, side)
{
    const key = `${x},${y}`;
    const part = inline_by_node[key];
    if (part) {
        return `${key},${(part.axis === axis) ? side : 'a'}`;
    }
    return plan.bridge_by_node[key] ? `${key},${axis}` : key;
}

function node_add(net, key, x, y)
{
    if (!net.node_by_key[key]) {
        const node = {
            key, x, y, index: net.nodes.length,
            lift: (net.house.bottom - y)*physics.CELL_LIFT,
            pipes: 0, port_names: [], softness: 0.00002,
            head: 0, temp: physics.WATER_START_TEMP, is_wet: false, growth: 0, runs: [],
        };
        net.node_by_key[key] = node;
        net.nodes.push(node);
    }
    return net.node_by_key[key];
}

function link_add(links_by_node, key, end)
{
    if (!links_by_node[key]) {
        links_by_node[key] = [];
    }
    links_by_node[key].push(end);
}

function pipe_runs_add(net, links_by_node, is_stop_by_key)
{
    const is_done_by_edge = {};
    const keys = Object.keys(links_by_node);
    for (const is_ring of [false, true]) {
        for (const key of keys) {
            if (!is_stop_by_key[key] && !is_ring) {
                continue;
            }
            for (const link of links_by_node[key]) {
                if (!is_done_by_edge[link.edge]) {
                    run_add(net, pipe_run_walk(net, links_by_node, is_stop_by_key, is_done_by_edge, key, link));
                }
            }
        }
    }
}

// Follows a pipe from a stop to the next one; a ring with no stop on it ends
// where it began.
function pipe_run_walk(net, links_by_node, is_stop_by_key, is_done_by_edge, first_key, first_link)
{
    const size = first_link.size;
    const pipe = pipe_sizes[size];
    const cells = [];
    let key = first_key;
    let link = first_link;

    while (link) {
        is_done_by_edge[link.edge] = true;
        const is_onward = (link.a === key);
        const from = is_onward ? {x: link.x, y: link.y} : {x: link.x2, y: link.y2};
        const goal = is_onward ? {x: link.x2, y: link.y2} : {x: link.x, y: link.y};
        cells.push({
            key: link.edge, edge: link.edge,
            x: from.x, y: from.y, x2: goal.x, y2: goal.y,
            volume: pipe.volume,
            climb: (from.y - goal.y)*physics.CELL_METRES,
            room: house_room_at(net.house, (from.x + goal.x)/2, (from.y + goal.y)/2),
            loss: pipe.loss,
            temp: physics.WATER_START_TEMP,
        });
        key = is_onward ? link.b : link.a;
        link = is_stop_by_key[key] ? null : links_by_node[key].find(v => !is_done_by_edge[v.edge]);
    }
    return {
        uid: `pipe:${cells[0].edge}:${cells.length}:${cells[cells.length - 1].edge}`,
        kind: 'pipe', size, a: net.node_by_key[first_key], b: net.node_by_key[key], cells,
        lin: pipe.lin*cells.length, quad: pipe.quad*cells.length,
    };
}

function run_add(net, run)
{
    Object.assign(run, {flow: 0, push: 0, filled_a: 0, filled_b: 0, is_closed: false, one_way: run.one_way || 0, phase: 0});
    run.a.runs.push(run);
    run.b.runs.push(run);
    let volume = 0;

    for (const cell of run.cells) {
        volume += cell.volume;
        if (cell.edge) {
            net.run_by_edge[cell.edge] = run;
        }
    }
    const softness = volume*physics.GROWTH_SCALE*physics.SOFTNESS/2;
    run.a.softness += softness;
    run.b.softness += softness;
    net.runs.push(run);
}

function part_runs_add(net, part, is_stop_by_key)
{
    const node_by_port = {};
    for (const port of part_ports(part)) {
        const node = node_add(net, `${port.x},${port.y}`, port.x, port.y);
        node.port_names.push(`${part.uid}.${port.name}`);
        node_by_port[port.name] = node;
        is_stop_by_key[node.key] = true;
    }
    switch (part.kind) {
    case 'boiler':
        run_add(net, part_run(net, part, 'core', node_by_port.return, node_by_port.supply, {volumes: [1.2], lin: 0.02, quad: 60}));
        net.sources.push({kind: 'fill', part, node: node_by_port.return, quad: 1200, pressure: physics.FILL_PRESSURE, temp: physics.STREET_TEMP, flow: 0});
        break;
    case 'wood_boiler':
        run_add(net, part_run(net, part, 'core', node_by_port.return, node_by_port.supply, {volumes: [2.4], lin: 0.005, quad: 4}));
        net.sources.push({kind: 'fill', part, node: node_by_port.return, quad: 1200, pressure: physics.FILL_PRESSURE, temp: physics.STREET_TEMP, flow: 0});
        break;
    case 'radiator':
    case 'towel_rail':
        run_add(net, {...part_run(net, part, 'core', node_by_port.left, node_by_port.right, {volumes: new Array(part.sections || part_kinds[part.kind].sections).fill(physics.SECTION_LITRES), lin: 0.1, quad: physics.RADIATOR_QUAD}), kind: 'radiator'});
        break;
    case 'water_heater':
        run_add(net, part_run(net, part, 'core', node_by_port.cold, node_by_port.hot, {volumes: [0.35], lin: 0.1, quad: 700}));
        break;
    case 'hot_tank':
        run_add(net, part_run(net, part, 'coil', node_by_port.coil_in, node_by_port.coil_out, {volumes: [0.2, 0.2, 0.2], lin: 0.02, quad: 40}));
        run_add(net, part_run(net, part, 'core', node_by_port.cold, node_by_port.hot, {volumes: [3, 3, 3, 3], lin: 0.02, quad: 30}));
        break;
    case 'tank':
    case 'open_tank':
        net.stores.push({kind: part.kind, part, node: node_by_port.port});
        break;
    case 'street':
        net.sources.push({kind: 'street', part, node: node_by_port.out, quad: 160, pressure: 350, temp: physics.STREET_TEMP, flow: 0});
        break;
    case 'sink':
    case 'basin':
    case 'shower':
        mixer_runs_add(net, part, node_by_port);
        break;
    case 'toilet':
    case 'washer':
        net.outlets.push({kind: 'fixture', part, node: node_by_port.cold, lin: 0.05, quad: outlet_quad(part), is_open: false, flow: 0});
        break;
    default:
        inline_or_stub_add(net, part, is_stop_by_key);
    }
}

// The friction that lets a tap's own flow through at 2.5 bar.
function outlet_quad(part)
{
    return physics.TAP_PRESSURE/(part_kinds[part.kind].flow/60)**2;
}

function mixer_runs_add(net, part, node_by_port)
{
    const mouth = node_add(net, `${part.uid}:mouth`, part.x + 2, part.y + 2);
    const quad = outlet_quad(part);
    run_add(net, {...part_run(net, part, 'cold', node_by_port.cold, mouth, {volumes: [0.03], lin: 0.05, quad}), one_way: 1});
    run_add(net, {...part_run(net, part, 'hot', node_by_port.hot, mouth, {volumes: [0.03], lin: 0.05, quad}), one_way: 1});
    net.outlets.push({kind: 'fixture', part, node: mouth, lin: 0.02, quad: quad*0.08, is_open: false, flow: 0});
}

function inline_or_stub_add(net, part, is_stop_by_key)
{
    const key = `${part.x},${part.y}`;
    if (part_kinds[part.kind].form === 'inline') {
        const a = node_add(net, `${key},a`, part.x, part.y);
        const b = node_add(net, `${key},b`, part.x, part.y);
        const quad_by_kind = {pump: 40, ball_valve: 3, balancing_valve: 12, thermostatic_valve: 20, check_valve: 8, pressure_reducer: 30};
        const run = part_run(net, part, 'core', part.is_flipped ? b : a, part.is_flipped ? a : b, {volumes: [0.03], lin: 0.01, quad: quad_by_kind[part.kind]});
        if ((part.kind === 'check_valve') || (part.kind === 'pressure_reducer')) {
            run.one_way = 1;
        }
        run_add(net, run);
        is_stop_by_key[a.key] = true;
        is_stop_by_key[b.key] = true;
        return;
    }
    const node = net.node_by_key[key];
    if (!node) {
        return;
    }
    if (part.kind === 'safety_valve') {
        net.outlets.push({kind: 'safety', part, node, lin: 0, quad: 0, is_open: true, flow: 0});
    }
    else if (part.kind === 'air_vent') {
        net.vents.push({part, node});
    }
    else if (part.kind === 'gauge') {
        net.gauges.push({part, node});
    }
}

function part_run(net, part, role, a, b, {volumes, lin, quad})
{
    const cells = [];
    const climb = (a.y - b.y)*physics.CELL_METRES/volumes.length;
    for (let i = 0, end = volumes.length; i < end; ++i) {
        const t = (i + 0.5)/end;
        cells.push({
            key: `${part.uid}:${role}:${i}`,
            volume: volumes[i], climb,
            room: house_room_at(net.house, a.x + (b.x - a.x)*t, a.y + (b.y - a.y)*t),
            loss: 0,
            temp: physics.WATER_START_TEMP,
        });
    }
    return {uid: `${part.uid}:${role}`, kind: part.kind, role, part, a, b, cells, lin, quad};
}

// A pipe's open end pours, and so does a valve with no pipe behind it. A
// plug, a vent or a gauge at the end closes it; the unused port of a part is
// closed at the works.
function open_ends_add(net, links_by_node, stub_by_node, inline_by_node)
{
    for (const node of net.nodes) {
        const links = links_by_node[node.key] || [];
        const place = `${node.x},${node.y}`;
        const inline = inline_by_node[place];
        if (stub_by_node[place] || (node.port_names.length > 0)) {
            continue;
        }
        if (inline && (links.length === 0)) {
            const other = net.node_by_key[node.key.endsWith('a') ? `${place},b` : `${place},a`];
            if (other.pipes > 0) {
                const size = links_by_node[other.key][0].size;
                net.outlets.push({kind: 'open_end', node, lin: 0, quad: OPEN_END_QUAD[size], size, is_open: true, flow: 0, dir: end_dir(links_by_node[other.key][0], node)});
            }
        }
        else if (!inline && (links.length === 1) && !node.key.endsWith('mouth')) {
            net.outlets.push({kind: 'open_end', node, lin: 0, quad: OPEN_END_QUAD[links[0].size], size: links[0].size, is_open: true, flow: 0, dir: end_dir(links[0], node)});
        }
    }
}

// The way water leaves an open end: straight on from its pipe.
function end_dir(link, node)
{
    const is_first = (link.x === node.x) && (link.y === node.y);
    return is_first ? {x: link.x - link.x2, y: link.y - link.y2} : {x: link.x2 - link.x, y: link.y2 - link.y};
}

export default network_from_plan;
