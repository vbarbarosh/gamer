import part_body from '../../plan/part_body.js';

const COLOR = '#F0A63A';
const SPEED = 9;

// Lights up the room or the tap of the goal that the hand is on in the card
// of the job.
function pointed_draw(pen, stage, game, dt)
{
    const {pointed} = stage;
    const item = game.progress.items.find(v => v.uid === game.pointed);
    if (item) {
        pointed.goal = item.goal;
    }
    pointed.strength += ((item ? 1 : 0) - pointed.strength)*Math.min(1, dt*SPEED);
    if (!pointed.goal || (pointed.strength < 0.02)) {
        return;
    }
    const box = goal_box(game, pointed.goal);
    if (!box) {
        return;
    }
    const {x0, y0, x1, y1} = box;
    pen.ctx.globalAlpha = pointed.strength*0.16;
    pen.box(x0, y0, x1 - x0, y1 - y0, 0.3, COLOR);
    pen.ctx.globalAlpha = pointed.strength;
    pen.box_line(x0, y0, x1 - x0, y1 - y0, 0.3, COLOR, 0.2);
    pen.ctx.globalAlpha = 1;
}

function goal_box(game, goal)
{
    if (goal.kind === 'room') {
        const room = game.house.rooms.find(v => v.uid === goal.room);
        return room ? {x0: room.x0 + 0.15, y0: room.y0 + 0.15, x1: room.x1 - 0.15, y1: room.y1 - 0.15} : null;
    }
    const fixture = game.fixtures.find(v => v.uid === goal.fixture);
    return fixture ? part_body(fixture) : null;
}

export default pointed_draw;
