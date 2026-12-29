import house_by_uid from '../houses/house_by_uid.js';
import house_fixtures from '../plan/house_fixtures.js';
import job_conditions from '../jobs/job_conditions.js';
import make_progress from '../jobs/make_progress.js';
import make_sim from '../sim/make_sim.js';
import plan_from_job from '../jobs/plan_from_job.js';

// Puts a job on the stage, switched off, with the plan the player left or
// with `plan`.
function game_job_open(game, job, plan)
{
    const house = house_by_uid[job.house];
    const fixtures = house_fixtures(house, job.system);
    const kept = game.keep.plan_by_job[job.uid];
    Object.assign(game, {
        job, house, fixtures,
        base: plan_from_job(job, false),
        plan: plan || kept || plan_from_job(job, false),
        past: [], future: [],
        draft: null, held: null, picked: null, hover: null, cheer: 0, speed: 1, view: 'water',
        tool: {...game.tool, kind: 'pipe', part: null},
        progress: make_progress(job.goals),
    });
    game.sim = make_sim(game.plan, house, fixtures, job_conditions(job));
}

export default game_job_open;
