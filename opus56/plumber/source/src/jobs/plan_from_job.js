import part_kinds from '../parts/part_kinds.js';
import plan_from_sketch from '../plan/plan_from_sketch.js';

// The plan a job begins with, or, with its example, the finished one. What
// stands in the house from the start is locked: it is set, not taken away.
function plan_from_job(job, has_solution)
{
    const locked = job.base.parts.map(v => ({...v, is_locked: true}));
    if (!has_solution) {
        return plan_from_sketch({parts: locked, pipes: job.base.pipes});
    }
    const plan = plan_from_sketch({
        parts: [...locked, ...(job.solution.parts || [])],
        pipes: [...job.base.pipes, ...(job.solution.pipes || [])],
    });
    for (const uid of Object.keys(job.solution.sets || {})) {
        const part = plan.parts.find(v => v.uid === uid);
        part.set = {...part_kinds[part.kind].set, ...job.solution.sets[uid]};
    }
    return plan;
}

export default plan_from_job;
