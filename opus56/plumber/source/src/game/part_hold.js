import part_snap from '../plan/part_snap.js';
import placement_check from '../plan/placement_check.js';

// Holds a part over a place of the house: where it would stand there, and
// why it cannot, if it cannot. A part taken out of the plan leaves its old
// place free.
function part_hold(game, part, x, y)
{
    const rest = {...game.plan, parts: game.plan.parts.filter(v => v.uid !== part.uid)};
    const placed = part_snap(rest, game.house, part, x, y);
    game.held = {part: placed, reason: placement_check(rest, game.house, game.fixtures, placed)};
}

export default part_hold;
