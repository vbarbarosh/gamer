import game_plan_set from './game_plan_set.js';
import plan_copy from '../plan/plan_copy.js';

// Puts the part the hand holds where it is shown. Returns its uid, or null
// when it cannot stand there.
function part_place(game)
{
    const {held} = game;
    if (!held || held.reason) {
        return null;
    }
    const plan = plan_copy(game.plan);
    const part = {...held.part};
    const index = plan.parts.findIndex(v => v.uid === part.uid);
    if (index < 0) {
        part.uid = `p${plan.next_uid}`;
        plan.next_uid += 1;
        plan.parts.push(part);
    }
    else {
        plan.parts[index] = part;
    }
    game.held = null;
    game_plan_set(game, plan);
    return part.uid;
}

export default part_place;
