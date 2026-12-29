import game_plan_set from './game_plan_set.js';
import plan_copy from '../plan/plan_copy.js';

// Sets something of one part anew, as one step that can be undone. A slider
// that is still being pulled is `is_same_step`: it changes the step it began.
function part_change(game, uid, change, is_same_step)
{
    const plan = plan_copy(game.plan);
    const index = plan.parts.findIndex(v => v.uid === uid);
    const part = plan.parts[index];
    plan.parts[index] = {...part, ...change, set: change.set ? {...part.set, ...change.set} : part.set};
    if (is_same_step) {
        game.plan = game.past.pop();
    }
    game_plan_set(game, plan);
}

export default part_change;
