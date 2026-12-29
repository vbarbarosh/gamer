import part_kinds from '../parts/part_kinds.js';
import part_ports from '../plan/part_ports.js';

// What each pipe is there for, told before any water runs: `hot` when it
// starts at a hot outlet, `cold` at the street or at the way back of a
// boiler, `both` when somebody joined the two. Valves and pumps let the tone
// through, boilers and radiators do not.
function net_tones(net, parts)
{
    const tones_by_run = {};
    for (const part of parts) {
        for (const port of part_ports(part)) {
            const node = net.node_by_key[`${port.x},${port.y}`];
            const is_source = (port.tone !== 'any') && (part_kinds[part.kind].form !== 'fixture' || (part.kind === 'street'));
            if (node && is_source) {
                tone_spread(net, node, port.tone, tones_by_run);
            }
        }
    }
    const out = {};
    for (const uid of Object.keys(tones_by_run)) {
        out[uid] = (tones_by_run[uid].size > 1) ? 'both' : [...tones_by_run[uid]][0];
    }
    return out;
}

function tone_spread(net, first, tone, tones_by_run)
{
    const seen = new Set([first]);
    const open = [first];
    while (open.length > 0) {
        const node = open.pop();
        for (const run of node.runs) {
            const is_way = (run.kind === 'pipe') || (part_kinds[run.kind] && (part_kinds[run.kind].form === 'inline'));
            if (!is_way) {
                continue;
            }
            const other = (run.a === node) ? run.b : run.a;
            tones_by_run[run.uid] = tones_by_run[run.uid] || new Set();
            tones_by_run[run.uid].add(tone);
            if (!seen.has(other)) {
                seen.add(other);
                open.push(other);
            }
        }
    }
}

export default net_tones;
