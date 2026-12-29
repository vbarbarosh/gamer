// All there is to know about a game being played: the job, the plan and its
// history, the running water, and what the hand holds. `keep` is what the
// browser remembers from the last time.
function make_game(keep)
{
    return {
        screen: 'title', keep,
        job: null, house: null, fixtures: [], base: null, plan: null,
        past: [], future: [],
        sim: null, progress: null, speed: 1, view: 'water',
        tool: {kind: 'pipe', size: 1, part: null},
        draft: null, held: null, picked: null, hover: null,
        is_example: false, own: null, advice: null, pointed: null,
        cheer: 0, is_dark: false,
    };
}

export default make_game;
