import game_sim_refresh from './game_sim_refresh.js';
import plan_keep from './plan_keep.js';

const MOST_STEPS_BACK = 200;

// Takes the player's next plan; the one before it can be had back.
function game_plan_set(game, plan)
{
    game.past.push(game.plan);
    if (game.past.length > MOST_STEPS_BACK) {
        game.past.shift();
    }
    game.future = [];
    game.plan = plan;
    plan_keep(game);
    game_sim_refresh(game);
}

export default game_plan_set;
