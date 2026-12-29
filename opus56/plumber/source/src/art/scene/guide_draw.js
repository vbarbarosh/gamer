const COLOR = '#E8963A';
const EDGE = '#FFFDF6';
const WAIT_SECONDS = 1.2;
const FADE_SPEED = 6;
const OVER_PLACE = 0.75;

// A small arrow that hops over the place the hint speaks of, once the player
// has not done anything for a moment.
function guide_draw(pen, stage, game, dt)
{
    const {guide} = stage;
    const goal = guide_place(game);
    const is_same = goal && guide.place && (guide.place.x === goal.x) && (guide.place.y === goal.y);
    if (is_same) {
        guide.waited += dt;
    }
    else if (guide.strength < 0.02) {
        Object.assign(guide, {place: goal, waited: 0});
    }
    const is_shown = is_same && (guide.waited > WAIT_SECONDS);
    guide.strength += ((is_shown ? 1 : 0) - guide.strength)*Math.min(1, dt*FADE_SPEED);
    if (!guide.place || (guide.strength < 0.02)) {
        return;
    }
    const size = Math.max(1, 15/stage.camera.scale);
    const hop = Math.abs(Math.sin(stage.time*3.2))*0.55*size;
    pen.ctx.globalAlpha = guide.strength;
    arrow_draw(pen, guide.place.x, guide.place.y - OVER_PLACE - hop, size);
    pen.ctx.globalAlpha = 1;
}

// Points at a ring while the hand is free, and at the place of a part while
// that part is in the hand.
function guide_place(game)
{
    const {advice, tool, draft} = game;
    if (!advice || !advice.at || draft) {
        return null;
    }
    const is_wanted = advice.part ? (Boolean(tool.part) && (tool.part.kind === advice.part)) : (tool.kind === 'pipe');
    return is_wanted ? advice.at : null;
}

// `x`, `y` is its tip.
function arrow_draw(pen, x, y, size)
{
    const shape = [[0, 0], [-0.62, -0.72], [-0.24, -0.72], [-0.24, -1.5], [0.24, -1.5], [0.24, -0.72], [0.62, -0.72]].flatMap(v => [x + v[0]*size, y + v[1]*size]);
    pen.line([...shape, shape[0], shape[1]], EDGE, size*0.3);
    pen.poly(shape, COLOR);
}

export default guide_draw;
