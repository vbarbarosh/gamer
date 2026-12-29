import part_kinds from '../parts/part_kinds.js';
import part_ports from '../plan/part_ports.js';

const USE_SECONDS = 5;

// The taps the household turns: those of the job's goals or, where nobody
// asks for anything, every one that has a pipe.
function house_uses(game, seconds)
{
    const {progress, job, sim, fixtures} = game;
    if (!job.is_free) {
        return progress.uses;
    }
    if (game.free_net !== sim.net) {
        const before = game.free_uses || [];
        game.free_net = sim.net;
        game.free_uses = fixtures.filter(v => is_tap_joined(sim, v)).map(v => before.find(vv => vv.uid === v.uid) || {uid: v.uid, held: 0, long: USE_SECONDS});
    }
    for (const use of game.free_uses) {
        use.held += (sim.state_by_uid[use.uid].flow > 1) ? seconds : 0;
    }
    return game.free_uses;
}

function is_tap_joined(sim, fixture)
{
    const is_tap = (fixture.kind !== 'street') && (part_kinds[fixture.kind].form === 'fixture');
    return is_tap && part_ports(fixture).some(v => sim.net.node_by_key[`${v.x},${v.y}`].pipes > 0);
}

export default house_uses;
