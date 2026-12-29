import plan_copy from '../plan/plan_copy.js';
import plan_tidy from '../plan/plan_tidy.js';

// The plan without a thing: a part, or the length of pipe between two
// joints. What the house came with stays; then null.
function thing_remove(plan, net, base, thing)
{
    const out = plan_copy(plan);
    if (thing.kind === 'part') {
        const part = out.parts.find(v => v.uid === thing.uid);
        if (!part || part.is_locked) {
            return null;
        }
        out.parts = out.parts.filter(v => v !== part);
        return out;
    }
    const run = net.run_by_edge[thing.edge];
    let count = 0;

    for (const cell of run ? run.cells : []) {
        if (base.pipe_by_edge[cell.edge] === undefined) {
            delete out.pipe_by_edge[cell.edge];
            count += 1;
        }
    }
    if (count === 0) {
        return null;
    }
    plan_tidy(out);
    return out;
}

export default thing_remove;
