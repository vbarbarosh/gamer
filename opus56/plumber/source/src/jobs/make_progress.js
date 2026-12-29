const TAP_SECONDS = 3;
const ROOM_SECONDS = 2;

// How far a job has come since the system was turned on: for each goal how
// long it has held, and whether it has held long enough to count.
function make_progress(goals)
{
    const items = goals.map(function (goal) {
        return {
            goal, uid: goal.fixture || goal.room, check: null, is_passed: false, is_wrong: false,
            held: 0, missed: 0, long: (goal.kind === 'tap') ? TAP_SECONDS : ROOM_SECONDS,
            still_temp: 0, still_from: 0,
        };
    });
    return {items, uses: items.filter(v => v.goal.kind === 'tap'), is_done: false, done_at: null};
}

export default make_progress;
