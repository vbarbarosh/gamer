import house_uses from './house_uses.js';
import household_run from '../sim/household_run.js';
import job_conditions from '../jobs/job_conditions.js';
import make_progress from '../jobs/make_progress.js';
import make_sim from '../sim/make_sim.js';
import progress_step from '../jobs/progress_step.js';
import sim_drain from '../sim/sim_drain.js';
import sim_step from '../sim/sim_step.js';

const CHEER_SECONDS = 6;

// Lets the house live for one frame. Returns `done` in the frame in which
// the last goal is met.
function game_run(game, seconds)
{
    const {sim, progress} = game;
    game.cheer = Math.max(0, game.cheer - seconds/CHEER_SECONDS);
    if (sim.is_draining) {
        if (sim_drain(sim, seconds)) {
            game.sim = make_sim(game.plan, game.house, game.fixtures, job_conditions(game.job));
            game.progress = make_progress(game.job.goals);
        }
        return null;
    }
    if (!sim.is_on) {
        return null;
    }
    const was_done = progress.is_done;
    const passed = seconds*game.speed;
    household_run(sim, house_uses(game, passed), Boolean(game.job.is_rush), passed);
    sim_step(sim, passed);
    progress_step(progress, sim, passed);
    if (progress.is_done && !was_done) {
        game.cheer = 1;
        return 'done';
    }
    return null;
}

export default game_run;
