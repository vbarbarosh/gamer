import game_sim_refresh from './game_sim_refresh.js';
import plan_keep from './plan_keep.js';

// Goes one plan back in the history, or forward again. A pick that is not in
// that plan is dropped.
function game_step_back(game, is_forward)
{
    const from = is_forward ? game.future : game.past;
    const to = is_forward ? game.past : game.future;
    if (from.length === 0) {
        return false;
    }
    to.push(game.plan);
    game.plan = from.pop();
    game.draft = null;
    game.held = null;
    if (game.picked && !is_thing_in_plan(game, game.picked)) {
        game.picked = null;
    }
    plan_keep(game);
    game_sim_refresh(game);
    return true;
}

function is_thing_in_plan(game, thing)
{
    if (thing.kind === 'pipe') {
        return game.plan.pipe_by_edge[thing.edge] !== undefined;
    }
    return [...game.plan.parts, ...game.fixtures].some(v => v.uid === thing.uid);
}

export default game_step_back;
