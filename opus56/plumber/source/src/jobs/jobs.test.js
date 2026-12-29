import assert from 'node:assert/strict';
import game_job_open from '../game/game_job_open.js';
import goal_advice from './goal_advice.js';
import house_by_uid from '../houses/house_by_uid.js';
import house_fixtures from '../plan/house_fixtures.js';
import household_run from '../sim/household_run.js';
import job_conditions from './job_conditions.js';
import job_stars from './job_stars.js';
import jobs from './jobs.js';
import make_game from '../game/make_game.js';
import make_progress from './make_progress.js';
import make_sim from '../sim/make_sim.js';
import part_kinds from '../parts/part_kinds.js';
import placement_check from '../plan/placement_check.js';
import plan_bill from '../plan/plan_bill.js';
import plan_from_job from './plan_from_job.js';
import progress_step from './progress_step.js';
import sim_step from '../sim/sim_step.js';
import { test } from 'node:test';

const FRAME = 1/20;
const LONGEST = 120;

for (const job of jobs.filter(v => !v.is_free)) {
    test(`${job.title}: the example does the job, within budget and with nothing broken`, function () {
        const plan = plan_from_job(job, true);
        const {progress, sim} = job_play(job, plan, LONGEST);
        assert.deepEqual(progress.items.filter(v => !v.is_passed).map(v => v.uid), []);
        assert.equal(sim.faults, 0, JSON.stringify(sim.events));
        assert.ok(plan_bill(plan, plan_from_job(job, false)).total <= job.budget);
    });
    test(`${job.title}: the example is made of what the shelf has, each part where it can stand`, function () {
        const house = house_by_uid[job.house];
        const plan = plan_from_job(job, true);
        for (const part of plan.parts) {
            const rest = {...plan, parts: plan.parts.filter(v => v !== part)};
            assert.equal(placement_check(rest, house, house_fixtures(house, job.system), part), null, `${part.kind} at ${part.x},${part.y}`);
            assert.ok(part.is_locked || job.shelf.includes(part.kind), part.kind);
        }
    });
    test(`${job.title}: left as it is, the job is not done`, function () {
        const {progress} = job_play(job, plan_from_job(job, false), 60);
        assert.equal(progress.is_done, false);
    });
    test(`${job.title}: the hint shows what is missing, and says to turn on what is whole`, function () {
        const first = goal_advice(game_open(job, plan_from_job(job, false)));
        assert.ok((first.tone === 'good') || first.at, first.text);
        assert.ok(!first.part || job.shelf.includes(first.part));
        assert.equal(goal_advice(game_open(job, plan_from_job(job, true))).tone, 'good');
    });
}

test('the hint asks for the part that a plan is missing', function () {
    const job = jobs.find(v => v.uid === 'boiler-room');
    for (const kind of ['boiler', 'radiator', 'pump', 'tank']) {
        const plan = plan_from_job(job, true);
        plan.parts = plan.parts.filter(v => v.kind !== kind);
        assert.equal(goal_advice(game_open(job, plan)).part, kind);
    }
});

test('a tank that stands there but is not joined is asked for too', function () {
    const job = jobs.find(v => v.uid === 'boiler-room');
    const plan = plan_from_job(job, true);
    delete plan.pipe_by_edge['16,29,v'];
    delete plan.pipe_by_edge['16,30,v'];
    const {text, at} = goal_advice(game_open(job, plan));
    assert.match(text, /^Join the expansion tank/);
    assert.deepEqual([at.x, at.y], [16, 31]);
});

test('the stars: it works, it kept to the money, nothing broke', function () {
    const game = game_open(jobs[0], plan_from_job(jobs[0], true));
    assert.deepEqual(job_stars(game), {works: true, budget: true, clean: true});
    game.sim.faults = 1;
    game.job = {...game.job, budget: 100};
    assert.deepEqual(job_stars(game), {works: true, budget: false, clean: false});
});

test('every job has a name of its own', function () {
    assert.equal(new Set(jobs.map(v => v.uid)).size, jobs.length);
});

test('every goal names a room or a tap of its house', function () {
    for (const job of jobs) {
        const house = house_by_uid[job.house];
        for (const goal of job.goals) {
            const list = (goal.kind === 'room') ? house.rooms : house.fixtures;
            assert.ok(list.some(v => v.uid === (goal.room || goal.fixture)), `${job.uid}: ${JSON.stringify(goal)}`);
        }
        assert.ok(job.shelf.every(v => part_kinds[v]), job.uid);
    }
});

function game_open(job, plan)
{
    const out = make_game({plan_by_job: {}, stars_by_job: {}});
    game_job_open(out, job, plan);
    return out;
}

function job_play(job, plan, seconds)
{
    const house = house_by_uid[job.house];
    const sim = make_sim(plan, house, house_fixtures(house, job.system), job_conditions(job));
    const progress = make_progress(job.goals);
    while (!progress.is_done && (sim.time < seconds)) {
        household_run(sim, progress.uses, job.is_rush, FRAME);
        sim_step(sim, FRAME);
        progress_step(progress, sim, FRAME);
    }
    return {progress, sim};
}
