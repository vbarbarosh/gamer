import job_conditions from '../jobs/job_conditions.js';
import make_sim from '../sim/make_sim.js';
import sim_rewire from '../sim/sim_rewire.js';

// Shows the water a changed plan: while it runs it goes on through the new
// pipes, else they lie dry.
function game_sim_refresh(game)
{
    if (game.sim.is_on) {
        sim_rewire(game.sim, game.plan);
        return;
    }
    game.sim = make_sim(game.plan, game.house, game.fixtures, job_conditions(game.job));
}

export default game_sim_refresh;
