import physics from './physics.js';
import store_volume, { store_least } from './store_volume.js';
import system_solve from './system_solve.js';

const MOST_ROUNDS = 40;
const CLOSE_ENOUGH = 0.00002;
const SOURCE_LIN = 1.5;
const OUTLET_LIN = 0.02;
const SAFETY_EASE = 0.02;
const OPENING_DROP = 0.01;
const buffer = {matrix: new Float64Array(0), rhs: new Float64Array(0)};

// Finds the pressures and the flows of one piece of the network together, the
// way it is done for the water of a town (Todini's): each friction is taken
// for a straight line at the flow it has, one linear system gives the
// pressures that balance such lines, and they give the next flows. After
// every round what comes into a node also leaves it, but for the little a
// pipe gives way and what the tanks take in; a few rounds bring the frictions
// right as well.
function piece_solve(piece, dt)
{
    const n = piece.nodes.length;
    if (buffer.rhs.length < n) {
        buffer.matrix = new Float64Array(n*n);
        buffer.rhs = new Float64Array(n);
    }
    piece_begin(piece);
    for (let i = 0; i < MOST_ROUNDS; ++i) {
        system_fill(piece, dt, buffer.matrix, buffer.rhs, n);
        system_solve(buffer.matrix, buffer.rhs, n);
        for (const node of piece.nodes) {
            node.head = buffer.rhs[node.local];
        }
        if (flows_follow(piece, dt) < CLOSE_ENOUGH) {
            break;
        }
    }
}

function piece_begin(piece)
{
    for (const node of piece.nodes) {
        node.head_before = node.head;
    }
    for (const store of piece.stores) {
        store.pressure = store.node.head - store.node.lift;
        store.volume = store_volume(store, store.pressure).volume;
        store.volume_before = store.volume;
    }
}

function system_fill(piece, dt, matrix, rhs, n)
{
    matrix.fill(0, 0, n*n);
    for (const node of piece.nodes) {
        const give = node.softness/dt;
        matrix[node.local*n + node.local] = give;
        rhs[node.local] = give*node.head_before + node.growth/dt;
    }
    for (const store of piece.stores) {
        const {node, pressure, volume_before} = store;
        const {volume, slope} = store_volume(store, pressure);
        matrix[node.local*n + node.local] += slope/dt;
        rhs[node.local] += (volume_before - volume + slope*(pressure + node.lift))/dt;
    }
    for (const source of piece.sources) {
        const {node} = source;
        line_set(source, SOURCE_LIN, source.quad);
        matrix[node.local*n + node.local] += source.ease;
        rhs[node.local] += source.rest + source.ease*(source.pressure + node.lift);
    }
    for (const outlet of piece.outlets) {
        const {node} = outlet;
        outlet_line_set(outlet);
        matrix[node.local*n + node.local] += outlet.ease;
        rhs[node.local] += outlet.ease*(outlet.opens_at + node.lift) - outlet.rest;
    }
    for (const run of piece.runs) {
        run_fill(run, matrix, rhs, n);
    }
}

function run_fill(run, matrix, rhs, n)
{
    const a = run.a.local;
    const b = run.b.local;
    line_set(run, run.lin, run.quad);
    run.is_holding = is_reducer_holding(run);
    if (run.is_holding) {
        // Behind a reducer at work stands what is set, however hard the
        // street pushes in front of it.
        matrix[b*n + b] += run.ease;
        rhs[b] += run.rest + run.ease*(run.holds_pressure + run.b.lift);
        rhs[a] -= run.flow;
        return;
    }
    const pushed = run.rest + run.ease*(run.push + run.buoyancy);
    matrix[a*n + a] += run.ease;
    matrix[b*n + b] += run.ease;
    matrix[a*n + b] -= run.ease;
    matrix[b*n + a] -= run.ease;
    rhs[a] -= pushed;
    rhs[b] += pushed;
}

function is_reducer_holding(run)
{
    return Boolean(run.holds_pressure) && (run.a.head - run.a.lift > run.holds_pressure);
}

// The straight line for a friction of lin*q + quad*q*q at the flow a way has
// now: what flows with no drop at all, and how much more for each kPa.
function line_set(way, lin, quad)
{
    if (way.is_shut) {
        way.ease = 0;
        way.rest = 0;
        return;
    }
    const turbulent = quad*Math.abs(way.flow);
    way.ease = 1/(lin + 2*turbulent);
    way.rest = way.flow*turbulent*way.ease;
}

function outlet_line_set(outlet)
{
    outlet.is_shut = outlet.is_shut || !outlet.is_open;
    outlet.opens_at = 0;
    if (outlet.kind !== 'safety') {
        line_set(outlet, outlet.lin + OUTLET_LIN, outlet.quad);
        return;
    }
    outlet.opens_at = physics.SAFETY_PRESSURE;
    outlet.ease = outlet.is_shut ? 0 : SAFETY_EASE;
    outlet.rest = 0;
}

// Gives every way the flow that the new pressures drive through it, and
// returns the most that anything has still changed by.
function flows_follow(piece, dt)
{
    let out = 0;

    for (const run of piece.runs) {
        const drop = run.is_holding
            ? run.holds_pressure + run.b.lift - run.b.head
            : run.a.head - run.b.head + run.push + run.buoyancy;
        out = Math.max(out, way_follow(run, drop, run.one_way));
        if (run.is_holding !== is_reducer_holding(run)) {
            out = Infinity;
        }
    }
    for (const source of piece.sources) {
        out = Math.max(out, way_follow(source, source.pressure + source.node.lift - source.node.head, true));
    }
    for (const outlet of piece.outlets) {
        if (outlet.is_open) {
            out = Math.max(out, way_follow(outlet, outlet.node.head - outlet.node.lift - outlet.opens_at, true));
        }
        else {
            outlet.flow = 0;
        }
    }
    for (const store of piece.stores) {
        out = Math.max(out, store_follow(store)/dt);
    }
    return out;
}

// What lets water through one way only shuts when it would run back, and
// opens again at a push the right way.
function way_follow(way, drop, is_one_way)
{
    const flow_before = way.flow;
    way.flow = way.rest + way.ease*drop;
    const change = Math.abs(way.flow - flow_before);
    if (way.is_shut) {
        way.is_shut = (drop < OPENING_DROP);
        return way.is_shut ? change : Infinity;
    }
    if (is_one_way && (way.flow < 0)) {
        way.is_shut = true;
        way.flow = 0;
    }
    return change;
}

// The next round takes the line of a tank at its new pressure; one that only
// begins to take water in, where it begins. Returns how far off the line was.
function store_follow(store)
{
    const least = store_least(store);
    const line = store_volume(store, store.pressure);
    const pressure = store.node.head - store.node.lift;
    const guess = line.volume + line.slope*(pressure - store.pressure);
    store.volume = store_volume(store, pressure).volume;
    store.pressure = ((store.pressure < least) && (pressure > least)) ? least : pressure;
    return Math.abs(store.volume - guess);
}

export default piece_solve;
