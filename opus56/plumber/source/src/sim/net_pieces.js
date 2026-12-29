// The pieces of the network that water runs through now: the wet nodes that
// live runs join, with all that lets water in, out or holds it there. Each
// node learns its number within its piece.
function net_pieces(net, runs)
{
    const out = [];
    const runs_by_node = new Map();
    for (const node of net.nodes) {
        node.piece = -1;
        runs_by_node.set(node, []);
    }
    for (const run of runs) {
        runs_by_node.get(run.a).push(run);
        runs_by_node.get(run.b).push(run);
    }
    for (const first of net.nodes) {
        if (!first.is_wet || (first.piece !== -1)) {
            continue;
        }
        const piece = {nodes: [], runs: [], sources: [], outlets: [], stores: []};
        const open = [first];
        first.piece = out.length;
        while (open.length > 0) {
            const node = open.pop();
            node.local = piece.nodes.length;
            piece.nodes.push(node);
            for (const run of runs_by_node.get(node)) {
                const other = (run.a === node) ? run.b : run.a;
                if (other.piece === -1) {
                    other.piece = out.length;
                    open.push(other);
                }
            }
        }
        out.push(piece);
    }
    for (const run of runs) {
        out[run.a.piece].runs.push(run);
    }
    for (const name of ['sources', 'outlets', 'stores']) {
        for (const item of net[name]) {
            if (item.node.piece === -1) {
                item.flow = 0;
            }
            else {
                out[item.node.piece][name].push(item);
            }
        }
    }
    return out;
}

export default net_pieces;
