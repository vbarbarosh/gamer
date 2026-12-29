import clamp from '@vbarbarosh/node-helpers/src/clamp';

const LEAK = 0.004;
const COSY = 20;
const ALMOST = 0.85;

// How the house does, for the music to tell: whether it runs, how far it has
// come from cold and dry to warm, 0 to 1, and whether something is wrong.
function music_mood(game)
{
    const {sim, progress} = game;
    if (!sim.is_on) {
        return {is_on: false, warmth: 0, is_wrong: false};
    }
    const shares = (progress.items.length > 0) ? progress.items.map(goal_share) : sim.rooms.map(v => room_share(sim, v));
    const is_leaking = sim.net.outlets.some(v => (v.kind !== 'fixture') && (v.flow > LEAK));
    const is_broken = Object.values(sim.state_by_uid).some(v => v.is_locked || v.is_boiling || v.is_burst);
    return {is_on: true, warmth: shares.reduce((sum, v) => sum + v, 0)/shares.length, is_wrong: is_leaking || is_broken};
}

// A goal is whole only once it has counted: till then the last of it lacks.
function goal_share(item)
{
    if (item.is_passed) {
        return 1;
    }
    return item.check ? item.check.share*ALMOST : 0;
}

function room_share(sim, room)
{
    const start = sim.conditions.start_temp;
    return clamp(0, 1, (room.temp - start)/(COSY - start));
}

export default music_mood;
