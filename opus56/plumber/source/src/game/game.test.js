import assert from 'node:assert/strict';
import draft_make from './draft_make.js';
import game_job_open from './game_job_open.js';
import game_plan_set from './game_plan_set.js';
import game_power_set from './game_power_set.js';
import game_run from './game_run.js';
import game_step_back from './game_step_back.js';
import make_game from './make_game.js';
import make_part from './make_part.js';
import node_near from './node_near.js';
import part_change from './part_change.js';
import part_hold from './part_hold.js';
import part_place from './part_place.js';
import part_ports from '../plan/part_ports.js';
import plan_from_job from '../jobs/plan_from_job.js';
import radiator_resize from './radiator_resize.js';
import thing_at from './thing_at.js';
import thing_remove from './thing_remove.js';
import upstairs from '../jobs/upstairs.js';
import warm_room from '../jobs/warm_room.js';
import { test } from 'node:test';

test('a part put in the house can be taken back, and put in again', function () {
    const game = game_open(warm_room);
    const count = game.plan.parts.length;
    radiator_hang(game);
    assert.equal(game.plan.parts.length, count + 1);
    assert.equal(game_step_back(game), true);
    assert.equal(game.plan.parts.length, count);
    assert.equal(game_step_back(game, true), true);
    assert.equal(game.plan.parts.length, count + 1);
    assert.equal(game_step_back(game, true), false);
});

test('a new step after a step back drops the steps it went back over', function () {
    const game = game_open(warm_room);
    radiator_hang(game);
    game_step_back(game);
    pipe_draw(game, {x: 15, y: 28}, {x: 15, y: 24});
    assert.equal(game_step_back(game, true), false);
});

test('a slider that is pulled is one step back, however far it went', function () {
    const game = game_open(warm_room);
    part_change(game, 'boiler', {set: {temp: 65}}, false);
    part_change(game, 'boiler', {set: {temp: 60}}, true);
    part_change(game, 'boiler', {set: {temp: 55}}, true);
    assert.equal(boiler_temp(game), 55);
    game_step_back(game);
    assert.equal(boiler_temp(game), 70);
});

test('a part is not put where it cannot stand', function () {
    const game = game_open(warm_room);
    radiator_hang(game);
    part_hold(game, make_part('radiator'), 20, 22);
    assert.equal(game.held.reason, 'The radiator is in the way');
    assert.equal(part_place(game), null);
});

test('a removed pipe goes up to its joints, and what hung on it goes too', function () {
    const game = game_open(upstairs, true);
    const vented = thing_at(game, 15, 9, 0);
    const plan = thing_remove(game.plan, game.sim.net, game.base, vented);
    assert.equal(vented.kind, 'pipe');
    assert.ok(game.plan.parts.some(v => v.kind === 'air_vent'));
    assert.ok(!plan.parts.some(v => v.kind === 'air_vent'));
    assert.equal(plan.pipe_by_edge['15,9,v'], undefined);
    assert.notEqual(plan.pipe_by_edge['15,20,v'], undefined);
});

test('what stood in the house before stays', function () {
    const game = game_open(warm_room);
    assert.equal(thing_remove(game.plan, game.sim.net, game.base, {kind: 'part', uid: 'boiler'}), null);
    assert.equal(thing_remove(game.plan, game.sim.net, game.base, thing_at(game, 10, 29, 0)), null);
});

test('a radiator that grows stays joined, and stops at the wall', function () {
    const game = game_open(warm_room, true);
    const radiator = game.plan.parts.find(v => v.kind === 'radiator');
    const {plan} = radiator_resize(game, radiator.uid, 12);
    const [, end] = part_ports(plan.parts.find(v => v.uid === radiator.uid));
    game_plan_set(game, plan);
    assert.equal(end.x, 23);
    assert.equal(game.sim.net.node_by_key[`${end.x},${end.y}`].pipes, 1);
    assert.match(radiator_resize(game, radiator.uid, 60).reason, /room/);
});

test('the hand finds a valve before the pipe it sits on, and a finger finds what is near', function () {
    const game = game_open(warm_room);
    const pump = game.plan.parts.find(v => v.kind === 'pump');
    assert.equal(thing_at(game, pump.x + 0.3, pump.y, 0).uid, 'pump');
    assert.equal(thing_at(game, 10, 28.5, 0), null);
    assert.equal(thing_at(game, 10, 28.4, 0.6).kind, 'pipe');
});

test('a pipe begins at the nearest ring: a port, or the open end of another pipe', function () {
    const game = game_open(warm_room);
    assert.deepEqual(node_near(game, 15.4, 27.6, 0), {x: 15, y: 28});
    assert.deepEqual(node_near(game, 20.2, 25.7, 0), {x: 20, y: 26});
});

test('water that runs goes on through a pipe that is changed', function () {
    const game = game_open(warm_room, true);
    game_power_set(game, true);
    seconds_pass(game, 20);
    const warmth = game.sim.rooms.find(v => v.room.uid === 'living').temp;
    pipe_draw(game, {x: 13, y: 26}, {x: 13, y: 29});
    assert.ok(game.sim.is_on);
    assert.equal(game.sim.rooms.find(v => v.room.uid === 'living').temp, warmth);
});

function game_open(job, has_solution)
{
    const out = make_game({plan_by_job: {}, stars_by_job: {}});
    game_job_open(out, job, plan_from_job(job, has_solution));
    return out;
}

function radiator_hang(game)
{
    part_hold(game, make_part('radiator'), 19, 22);
    assert.equal(game.held.reason, null);
    return part_place(game);
}

function pipe_draw(game, start, goal)
{
    const {plan} = draft_make(game, start, goal, 'v');
    game_plan_set(game, plan);
}

function boiler_temp(game)
{
    return game.plan.parts.find(v => v.uid === 'boiler').set.temp;
}

function seconds_pass(game, seconds)
{
    for (let i = 0, end = seconds*20; i < end; ++i) {
        game_run(game, 1/20);
    }
}
