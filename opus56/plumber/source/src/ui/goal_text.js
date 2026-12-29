import part_kinds from '../parts/part_kinds.js';

// A goal in words: who it is for, and what they want.
function goal_text(game, goal)
{
    if (goal.kind === 'room') {
        const room = game.house.rooms.find(v => v.uid === goal.room);
        return {name: room.name, wants: (goal.to === undefined) ? `${goal.from}° or more` : `${goal.from} to ${goal.to}°`};
    }
    const {name} = part_kinds[game.house.fixtures.find(v => v.uid === goal.fixture).kind];
    return {name, wants: (goal.from === undefined) ? `${goal.need} l/min` : `${goal.need} l/min, ${goal.from} to ${goal.to}°`};
}

export default goal_text;
