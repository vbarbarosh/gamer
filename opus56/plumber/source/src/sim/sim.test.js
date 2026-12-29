import assert from 'node:assert/strict';
import cottage from '../houses/cottage.js';
import heat_move from './heat_move.js';
import make_sim from './make_sim.js';
import plan_from_sketch from '../plan/plan_from_sketch.js';
import sim_rewire from './sim_rewire.js';
import sim_step from './sim_step.js';
import { test } from 'node:test';

const LOOP = {
    parts: [
        {uid: 'boiler', kind: 'boiler', x: 4, y: 31},
        {uid: 'radiator', kind: 'radiator', x: 18, y: 22, sections: 8},
        {uid: 'pump', kind: 'pump', x: 18, y: 30, is_flipped: true},
        {uid: 'tank', kind: 'tank', x: 14, y: 31, turn: 2},
        {uid: 'safety', kind: 'safety_valve', x: 9, y: 29, dir: 'up'},
    ],
    pipes: [[1, 6, 31, 6, 29, 18, 29, 18, 24], [1, 22, 24, 22, 30, 12, 30, 12, 35, 8, 35], [1, 15, 31, 15, 30]],
};

test('a whole loop warms its room and nothing goes wrong', function () {
    const sim = loop_play(LOOP, 60);
    assert.ok(sim.room_by_uid.living.temp > 17);
    assert.ok(sim.room_by_uid.bedroom.temp < 8);
    assert.equal(sim.faults, 0);
});

test('what flows into a node flows out of it again', function () {
    const sim = loop_play(LOOP, 60);
    for (const node of sim.net.nodes) {
        let sum = 0;

        for (const run of node.runs) {
            sum += (run.b === node) ? run.flow : -run.flow;
        }
        assert.ok(Math.abs(sum) < 0.001, `${node.key}: ${sum}`);
    }
});

test('in every pipe the push of the water and its friction are even, also while the house fills', function () {
    const sim = make_sim(plan_from_sketch(LOOP), cottage, [], {});
    for (let i = 0; i < 300; ++i) {
        sim_step(sim, 1/20);
        for (const run of sim.net.runs.filter(v => v.is_live)) {
            const push = run.a.head - run.b.head + run.push + run.buoyancy;
            const friction = (run.lin + run.quad*Math.abs(run.flow))*run.flow;
            assert.ok(Math.abs(push - friction) < 0.1, `${run.uid} at ${sim.time.toFixed(2)}: ${push} and ${friction}`);
        }
    }
});

test('however fast the water runs through a boiler, it gets no hotter than the iron', function () {
    const sim = loop_play({parts: [{uid: 'boiler', kind: 'boiler', x: 4, y: 31}], pipes: [[2, 6, 31, 6, 25, 12, 25, 12, 35, 8, 35]]}, 20);
    for (let i = 0; i < 100; ++i) {
        for (const run of sim.net.runs) {
            run.flow = (run.a === sim.net.node_by_key['8,35']) ? 40 : -40;
        }
        heat_move(sim, 0.5);
    }
    for (const run of sim.net.runs) {
        for (const cell of run.cells) {
            assert.ok((cell.temp > 0) && (cell.temp < 110), `${cell.key}: ${cell.temp}`);
        }
    }
});

test('with no pump the water still creeps round, many times slower', function () {
    const slow = loop_play(sketch_without('pump'), 30).net.run_by_uid['radiator:core'].flow;
    const fast = loop_play(LOOP, 30).net.run_by_uid['radiator:core'].flow;
    assert.ok(slow > 0);
    assert.ok(fast > slow*4, `${slow} ${fast}`);
});

test('with a safety valve but no tank the valve opens and nothing bursts', function () {
    const sim = loop_play(sketch_without('tank'), 60);
    assert.ok(sim.events.some(v => v.key.startsWith('safety:')));
    assert.ok(!sim.events.some(v => v.key.startsWith('burst:')));
});

test('with neither tank nor safety valve the radiator bursts', function () {
    const sketch = {parts: LOOP.parts.filter(v => !['tank', 'safety'].includes(v.uid)), pipes: LOOP.pipes.slice(0, 2)};
    const sim = loop_play(sketch, 60);
    assert.ok(sim.state_by_uid.radiator.is_burst);
    assert.ok(sim.room_by_uid.living.water > 0);
});

test('an open end pours, and the water seeps down to the cellar', function () {
    const sim = loop_play({...LOOP, pipes: [...LOOP.pipes, [0, 10, 29, 10, 24]]}, 30);
    assert.ok(sim.room_by_uid.kitchen.water > 0);
    assert.ok(sim.room_by_uid.cellar.water > 0);
    assert.ok(sim.faults > 0);
});

test('a closed valve stops the water, an open one lets it on', function () {
    const valve = {uid: 'valve', kind: 'ball_valve', x: 18, y: 27, set: {is_open: false}};
    const closed = loop_play({...LOOP, parts: [...LOOP.parts, valve]}, 30);
    assert.ok(Math.abs(closed.net.run_by_uid['radiator:core'].flow) < 0.0001);
    const open = loop_play({...LOOP, parts: [...LOOP.parts, {...valve, set: {is_open: true}}]}, 30);
    assert.ok(open.net.run_by_uid['radiator:core'].flow*60 > 3);
});

test('a plan that changes while the water runs keeps its heat', function () {
    const sim = loop_play(LOOP, 40);
    const before = sim.net.run_by_uid['radiator:core'].cells[0].temp;
    sim_rewire(sim, plan_from_sketch({...LOOP, pipes: [...LOOP.pipes, [1, 9, 29, 9, 31]], parts: [...LOOP.parts, {kind: 'plug', x: 9, y: 31, dir: 'down'}]}));
    sim_step(sim, 1/20);
    assert.ok(Math.abs(sim.net.run_by_uid['radiator:core'].cells[0].temp - before) < 3);
});

test('hot water rises by itself through wide pipes', function () {
    const sim = loop_play({
        parts: [
            {uid: 'boiler', kind: 'wood_boiler', x: 3, y: 31},
            {uid: 'tank', kind: 'open_tank', x: 14, y: 2},
            {uid: 'radiator', kind: 'radiator', x: 26, y: 22, sections: 16},
        ],
        pipes: [[2, 5, 31, 5, 6, 26, 6, 26, 24], [2, 16, 6, 16, 4], [2, 34, 24, 34, 35, 7, 35]],
    }, 90);
    assert.ok(sim.net.run_by_uid['radiator:core'].flow*60 > 1);
    assert.ok(sim.room_by_uid.living.temp > 14);
});

function sketch_without(uid)
{
    return {parts: LOOP.parts.filter(v => v.uid !== uid), pipes: (uid === 'tank') ? LOOP.pipes.slice(0, 2) : LOOP.pipes};
}

function loop_play(sketch, seconds)
{
    const out = make_sim(plan_from_sketch(sketch), cottage, [], {});
    for (let i = 0, end = seconds*20; i < end; ++i) {
        sim_step(out, 1/20);
    }
    return out;
}
