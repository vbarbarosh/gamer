import plan_advice from './plan_advice.js';
import running_advice from './running_advice.js';

// What would help the player most just now: {tone, text}, or null when there
// is nothing to say.
function goal_advice(game)
{
    if (game.sim.is_draining) {
        return null;
    }
    return game.sim.is_on ? running_advice(game) : plan_advice(game);
}

export default goal_advice;
