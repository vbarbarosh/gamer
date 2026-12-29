import part_kinds from '../parts/part_kinds.js';
import part_ports from '../plan/part_ports.js';
import pipe_sizes from '../parts/pipe_sizes.js';
import thing_state_text from './thing_state_text.js';

// What stands under the hand, in a few words: its name, and how it does or
// what a click would do to it. Null where there is nothing to tell.
function thing_tip(game, hover)
{
    if (hover.ring) {
        return ring_tip(game, hover.ring);
    }
    const {thing} = hover;
    if (!thing) {
        return null;
    }
    const state = thing_state_text(game, thing);
    if (thing.kind === 'pipe') {
        const run = game.sim.net.run_by_edge[thing.edge];
        return run ? {name: `${pipe_sizes[run.size].name} pipe`, text: state} : null;
    }
    const part = game.plan.parts.find(v => v.uid === thing.uid) || game.fixtures.find(v => v.uid === thing.uid);
    if (!part) {
        return null;
    }
    return {name: part_kinds[part.kind].name, text: [state, click_text(game, part, thing)].filter(v => v).join('. ')};
}

function ring_tip(game, {x, y, is_end})
{
    if (is_end) {
        return {name: 'Open end', text: 'Drag a pipe on from here'};
    }
    for (const part of [...game.plan.parts, ...game.fixtures]) {
        const port = part_ports(part).find(v => (v.x === x) && (v.y === y));
        if (port) {
            return {name: part_kinds[part.kind].name, text: port.label};
        }
    }
    return null;
}

function click_text(game, part, thing)
{
    const state = game.sim.state_by_uid[part.uid];
    if (part.kind === 'ball_valve') {
        return part.set.is_open ? 'Click to close' : 'Closed. Click to open';
    }
    if (thing.is_fixture) {
        return game.sim.is_on ? (state.is_open ? 'Click to close' : 'Click to open') : '';
    }
    return (game.sim.is_on && (state.air > 0.02)) ? 'Click to let the air out' : '';
}

export default thing_tip;
