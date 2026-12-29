import acts from './acts.js';

const VIEWS = ['water', 'heat', 'pressure', 'flow'];
const EVERYWHERE = {
    m: acts.music_toggle,
    s: acts.sounds_toggle,
};
const PLAIN = {
    ' ': acts.power_toggle,
    '1': v => acts.pipe_take(v, 0),
    '2': v => acts.pipe_take(v, 1),
    '3': v => acts.pipe_take(v, 2),
    r: acts.part_flip,
    x: acts.remove_take,
    v: v => acts.view_set(v, VIEWS[(VIEWS.indexOf(v.game.view) + 1) % VIEWS.length]),
    0: acts.whole_house_show,
    enter: key_enter,
    delete: v => acts.thing_take_away(v, v.game.picked),
    backspace: v => acts.thing_take_away(v, v.game.picked),
    escape: key_escape,
};

// The keys of the game. A key pressed in a field or on a button is theirs.
function keys_listen(app)
{
    window.addEventListener('keydown', function (event) {
        const key = key_name(event);
        const is_control = event.target.closest && event.target.closest('button, input, a, summary');
        const is_plain = !event.ctrlKey && !event.metaKey && !event.altKey;
        if (EVERYWHERE[key] && is_plain && !event.repeat) {
            EVERYWHERE[key](app);
            return;
        }
        if (app.game.screen !== 'job') {
            if ((key === 'enter') && !is_control) {
                app.panels.title.play();
            }
            return;
        }
        if ((event.ctrlKey || event.metaKey) && ((key === 'z') || (key === 'y'))) {
            event.preventDefault();
            const act = ((key === 'y') || event.shiftKey) ? acts.redo : acts.undo;
            act(app);
            return;
        }
        if (!is_plain || !PLAIN[key] || (is_control && ((key === ' ') || (key === 'enter') || (event.target.type === 'range')))) {
            return;
        }
        event.preventDefault();
        PLAIN[key](app);
    });
}

// Where the letters are not Latin ones, a key goes by its place.
function key_name({key, code})
{
    return (/^[^\0-\x7f]$/.test(key) ? code.replace(/^Key/, '') : key).toLowerCase();
}

// The way on from a job that is done.
function key_enter(app)
{
    if (app.is_won) {
        acts.job_next(app);
    }
}

function key_escape(app)
{
    app.hand.is_sticky = false;
    if (app.is_won) {
        acts.win_close(app);
        return;
    }
    acts.hand_free(app);
}

export default keys_listen;
