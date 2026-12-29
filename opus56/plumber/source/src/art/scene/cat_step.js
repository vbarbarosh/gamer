const WARM_ENOUGH = 36;
const PACE = 2.8;
const JUMP = 7;
const THINK_SECONDS = 5;

// The cat looks for the warmest radiator of the house and sleeps on it; till
// there is one it sits on the rug.
function cat_step(stage, house, sim, dt)
{
    const {cat} = stage;
    if (!cat.room || !house.rooms.includes(cat.room)) {
        const home = cat_home(house);
        Object.assign(cat, {room: home.room, x: home.x, y: home.y, pose: 'sit', goal: home, wait: 0});
    }
    cat.wait -= dt;
    if (cat.wait <= 0) {
        cat.wait = THINK_SECONDS;
        cat.goal = warmest_place(house, sim, cat) || cat_home(house);
    }
    const {goal} = cat;
    const floor = cat.room.y1;
    if ((cat.room !== goal.room) || (Math.abs(cat.x - goal.x) > 0.12)) {
        if (cat.y < floor) {
            cat.y = Math.min(floor, cat.y + JUMP*dt);
            return;
        }
        cat_walk(cat, dt);
        return;
    }
    if (Math.abs(cat.y - goal.y) > 0.05) {
        cat.y += Math.sign(goal.y - cat.y)*Math.min(Math.abs(goal.y - cat.y), JUMP*dt);
        cat.pose = 'sit';
        return;
    }
    cat.pose = goal.is_warm ? 'sleep' : 'sit';
}

// Out of one room by its side and in at the side of the other.
function cat_walk(cat, dt)
{
    const {room, goal} = cat;
    const is_here = (room === goal.room);
    const aim = is_here ? goal.x : ((cat.x < (room.x0 + room.x1)/2) ? room.x0 - 1 : room.x1 + 1);
    cat.pose = 'walk';
    cat.way = (aim > cat.x) ? 1 : -1;
    cat.x += cat.way*Math.min(PACE*dt, Math.abs(aim - cat.x));
    if (!is_here && (Math.abs(cat.x - aim) < 0.1)) {
        cat.room = goal.room;
        cat.x = (goal.x < (goal.room.x0 + goal.room.x1)/2) ? goal.room.x0 - 1 : goal.room.x1 + 1;
        cat.y = goal.room.y1;
    }
}

function cat_home(house)
{
    const room = house.rooms.find(v => v.kind === 'living');
    const [first, second] = room.windows;
    return {room, x: (first.x + first.w + second.x)/2 + 4.9, y: room.y1, is_warm: false};
}

function warmest_place(house, sim, cat)
{
    let best = null;
    let best_temp = WARM_ENOUGH;

    for (const run of sim.net.runs) {
        if ((run.kind !== 'radiator') || (run.part.kind !== 'radiator') || (run.filled_a + run.filled_b < run.cells.length)) {
            continue;
        }
        const {room} = run.cells[0];
        const w = run.cells.length/2;
        const x = run.part.x + w/2;
        const is_same = cat.goal && (cat.goal.room === room) && (Math.abs(cat.goal.x - x) < 0.1);
        const temp = run.cells.reduce((sum, v) => sum + v.temp, 0)/run.cells.length + (is_same ? 12 : 0);
        if (temp > best_temp) {
            best = {room, x, y: run.part.y + 0.02, is_warm: true};
            best_temp = temp;
        }
    }
    return best;
}

export default cat_step;
