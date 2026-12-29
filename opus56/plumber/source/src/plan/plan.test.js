import assert from 'node:assert/strict';
import cottage from '../houses/cottage.js';
import edge_from_nodes from '../helpers/edge_from_nodes.js';
import house_fixtures from './house_fixtures.js';
import make_plan from './make_plan.js';
import part_body from './part_body.js';
import part_ports from './part_ports.js';
import part_snap from './part_snap.js';
import placement_check from './placement_check.js';
import plan_bill from './plan_bill.js';
import plan_from_sketch from './plan_from_sketch.js';
import plan_obstacles from './plan_obstacles.js';
import plan_route_lay from './plan_route_lay.js';
import route_find from './route_find.js';
import { test } from 'node:test';

const BOILER = {uid: 'boiler', kind: 'boiler', x: 8, y: 31};
const FIXTURES = house_fixtures(cottage, 'water');

test('a pipe goes straight, or with one bend, the way the hand went first', function () {
    const level_first = pipe_route(make_plan(), {x: 3, y: 28}, {x: 6, y: 30}, 'h');
    const upright_first = pipe_route(make_plan(), {x: 3, y: 28}, {x: 6, y: 30}, 'v');
    assert.deepEqual(corners_of(pipe_route(make_plan(), {x: 3, y: 28}, {x: 9, y: 28}, 'h')), []);
    assert.deepEqual(corners_of(level_first), ['6,28']);
    assert.deepEqual(corners_of(upright_first), ['3,30']);
});

test('a pipe goes round a boiler, never through it', function () {
    const plan = plan_from_sketch({parts: [BOILER]});
    const route = pipe_route(plan, {x: 5, y: 33}, {x: 16, y: 33}, 'h');
    assert.ok(route.length > 12);
    assert.ok(route.every(v => !((v.x > 8) && (v.x < 12) && (v.y > 31) && (v.y < 35))));
});

test('no pipe leads out of the house', function () {
    assert.equal(pipe_route(make_plan(), {x: 3, y: 28}, {x: 3, y: 60}, 'v'), null);
});

test('a pipe goes over one that lies across, and joins the one it ends on', function () {
    const plan = plan_from_sketch({pipes: [[1, 5, 28, 15, 28]]});
    pipe_lay(plan, {x: 8, y: 26}, {x: 8, y: 31}, 'v');
    pipe_lay(plan, {x: 12, y: 32}, {x: 12, y: 28}, 'v');
    assert.deepEqual(Object.keys(plan.bridge_by_node), ['8,28']);
    assert.deepEqual(names_of(plan_bill(plan)).filter(v => !v.endsWith('pipe')), ['Crossover', 'Tee']);
});

test('the bill counts metres, fittings and sections, and not what the house had', function () {
    const base = plan_from_sketch({parts: [BOILER], pipes: [[1, 5, 28, 9, 28]]});
    const plan = plan_from_sketch({
        parts: [BOILER, {kind: 'radiator', x: 17, y: 22, sections: 10}],
        pipes: [[1, 5, 28, 9, 28], [1, 9, 28, 13, 28, 13, 32]],
    });
    const {lines, total} = plan_bill(plan, base);
    assert.deepEqual(names_of({lines}), ['Radiator, 10 sections', 'Medium pipe', 'Elbow']);
    assert.equal(lines.find(v => v.unit === 'm').count, 2);
    assert.equal(total, Math.round(lines.reduce((r, v) => r + v.price, 0)));
    assert.equal(plan_bill(base, base).total, 0);
});

test('a boiler stands on the floor of the room it is held over, a radiator hangs under the window', function () {
    const boiler = part_snap(make_plan(), cottage, {uid: 'new', kind: 'boiler'}, 10, 28);
    const radiator = part_snap(make_plan(), cottage, {uid: 'new', kind: 'radiator', sections: 8}, 20, 17);
    const cellar = cottage.rooms.find(v => v.uid === 'cellar');
    const living = cottage.rooms.find(v => v.uid === 'living');
    assert.equal(part_body(boiler).y1, cellar.y1);
    assert.equal(part_ports(radiator)[0].y, living.y1 - 2);
});

test('a part has a place of its own, and says what is in the way', function () {
    const plan = plan_from_sketch({parts: [BOILER], pipes: [[1, 14, 32, 14, 26]]});
    assert.equal(placement_check(plan, cottage, FIXTURES, {uid: 'new', kind: 'boiler', x: 2, y: 31}), null);
    assert.equal(placement_check(plan, cottage, FIXTURES, {uid: 'new', kind: 'boiler', x: 9, y: 31}), 'The gas boiler is in the way');
    assert.equal(placement_check(plan, cottage, FIXTURES, {uid: 'new', kind: 'boiler', x: 12, y: 31}), 'A pipe is in the way');
});

test('a valve sits on a straight pipe, a vent hangs on any, a plug closes an open end', function () {
    const plan = plan_from_sketch({pipes: [[1, 5, 28, 12, 28, 12, 33]]});
    assert.equal(part_try(plan, 'ball_valve', 8, 28), null);
    assert.equal(part_try(plan, 'ball_valve', 12, 28), 'Needs a straight piece of pipe');
    assert.equal(part_try(plan, 'air_vent', 8, 28), null);
    assert.equal(part_try(plan, 'air_vent', 18, 31), 'Hangs on a pipe: point at one');
    assert.equal(part_try(plan, 'plug', 5, 28), null);
    assert.equal(part_try(plan, 'plug', 8, 28), 'Closes the open end of a pipe: point at one');
});

function pipe_route(plan, start, goal, axis)
{
    return route_find(plan, cottage, plan_obstacles(plan, FIXTURES), start, goal, axis);
}

function pipe_lay(plan, start, goal, axis)
{
    const route = pipe_route(plan, start, goal, axis);
    plan_route_lay(plan, route, 1);
    assert.equal(plan.pipe_by_edge[edge_from_nodes(route[0].x, route[0].y, route[1].x, route[1].y)], 1);
}

// The nodes where a route bends.
function corners_of(route)
{
    return route.filter((v, i) => route[i - 1] && route[i + 1] && (route[i - 1].x !== route[i + 1].x) && (route[i - 1].y !== route[i + 1].y)).map(v => `${v.x},${v.y}`);
}

function names_of(bill)
{
    return bill.lines.map(v => v.name);
}

function part_try(plan, kind, x, y)
{
    return placement_check(plan, cottage, FIXTURES, part_snap(plan, cottage, {uid: 'new', kind}, x, y));
}
