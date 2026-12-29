import plan_bill from '../plan/plan_bill.js';

// The three stars of a job that is done: it works, it kept to the money,
// and nothing leaked, burst or went out on the way.
function job_stars(game)
{
    const {job, plan, base, sim} = game;
    return {works: true, budget: plan_bill(plan, base).total <= job.budget, clean: sim.faults === 0};
}

export default job_stars;
