const COLD_HOUSE = 6;
const WARM_HOUSE = 20;

// What a job's house is like when it is turned on. One that only gets its
// water is warm already.
function job_conditions(job)
{
    return {start_temp: (job.system === 'water') ? WARM_HOUSE : COLD_HOUSE, ...job.conditions};
}

export default job_conditions;
