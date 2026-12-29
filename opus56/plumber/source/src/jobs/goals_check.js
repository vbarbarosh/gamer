import clamp from '@vbarbarosh/node-helpers/src/clamp';
import part_kinds from '../parts/part_kinds.js';

// How each goal of a job stands now: what is measured, whether it is met,
// and how far it has come, 0 to 1.
function goals_check(sim, goals)
{
    return goals.map(v => (v.kind === 'room') ? room_goal_check(sim, v) : tap_goal_check(sim, v));
}

function room_goal_check(sim, goal)
{
    const temp = sim.room_by_uid[goal.room].temp;
    const start = sim.conditions.start_temp;
    const is_warm = (temp >= goal.from);
    const is_hot = (goal.to !== undefined) && (temp > goal.to);
    return {goal, temp, is_warm, is_hot, is_met: is_warm && !is_hot, share: clamp(0, 1, (temp - start)/(goal.from - start))};
}

function tap_goal_check(sim, goal)
{
    const state = sim.state_by_uid[goal.fixture];
    const kind = part_kinds[sim.fixtures.find(v => v.uid === goal.fixture).kind];
    const is_enough = (state.flow >= goal.need);
    const is_warm = (goal.from === undefined) || ((state.temp >= goal.from) && (state.temp <= goal.to));
    const is_met = state.is_open && is_enough && is_warm && !state.is_burst;
    return {goal, name: kind.name, flow: state.flow, temp: state.temp, is_open: state.is_open, is_enough, is_warm, is_met, share: clamp(0, 1, state.flow/goal.need)};
}

export default goals_check;
