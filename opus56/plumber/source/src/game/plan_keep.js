import keep_save from './keep_save.js';

// Keeps the player's plan of this job for the next time; the example is not
// theirs.
function plan_keep(game)
{
    if (!game.is_example) {
        game.keep.plan_by_job[game.job.uid] = game.plan;
        keep_save(game.keep);
    }
}

export default plan_keep;
