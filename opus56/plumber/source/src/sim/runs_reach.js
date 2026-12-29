// The nodes water can get to from one of them, but not through the runs of
// `barred`.
function runs_reach(node, barred)
{
    const out = new Set([node]);
    const queue = [node];
    while (queue.length > 0) {
        const at = queue.pop();
        for (const run of at.runs) {
            const next = (run.a === at) ? run.b : run.a;
            if (!out.has(next) && !(barred && barred.has(run))) {
                out.add(next);
                queue.push(next);
            }
        }
    }
    return out;
}

export default runs_reach;
