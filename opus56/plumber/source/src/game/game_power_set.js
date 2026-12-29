import job_conditions from '../jobs/job_conditions.js';
import make_progress from '../jobs/make_progress.js';
import make_sim from '../sim/make_sim.js';

// Turns the whole system on, dry and cold, or off: then the water runs out
// and the house cools down before the eyes.
function game_power_set(game, is_on)
{
    game.cheer = 0;
    if (is_on) {
        game.sim = make_sim(game.plan, game.house, game.fixtures, job_conditions(game.job));
        game.progress = make_progress(game.job.goals);
        game.sim.is_on = true;
        return;
    }
    game.sim.is_on = false;
    game.sim.is_draining = true;
    game.speed = 1;
}

export default game_power_set;
