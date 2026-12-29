import acts from './acts.js';
import game_power_set from '../game/game_power_set.js';
import game_run from '../game/game_run.js';
import goal_advice from '../jobs/goal_advice.js';
import hand_listen from './hand_listen.js';
import keep_load from '../game/keep_load.js';
import keys_listen from './keys_listen.js';
import layout_measure from './layout_measure.js';
import make_bar from './make_bar.js';
import make_game from '../game/make_game.js';
import make_hint from './make_hint.js';
import make_shelf from './make_shelf.js';
import make_side from './make_side.js';
import make_sound from '../sound/make_sound.js';
import make_stage from '../art/scene/make_stage.js';
import make_tip from './make_tip.js';
import make_title from './make_title.js';
import make_win from './make_win.js';
import stage_draw from '../art/scene/stage_draw.js';
import stage_step from '../art/scene/stage_step.js';

const REFRESH_SECONDS = 0.1;
const LONGEST_FRAME = 0.05;
const SHOW_SECONDS = 75;
const REST_SECONDS = 1.6;

// Puts the game on its page and keeps it going.
function make_app(root)
{
    const keep = keep_load();
    const out = {
        root, game: make_game(keep), stage: make_stage(root.querySelector('.pb-scene')), sound: make_sound(keep),
        panels: {}, hand: null,
        is_won: false, stars: null, billed_plan: null, is_card_over_house: false, is_layout_late: false,
        is_stale: true, refresh_in: 0, now: performance.now(), show_time: 0,
        refresh: () => stale_mark(out),
        rebuild: () => app_rebuild(out),
        note: v => out.panels.hint.note_set(v),
    };
    out.game.is_dark = (document.documentElement.dataset.theme === 'dark');
    Object.assign(out.panels, {bar: make_bar(out), shelf: make_shelf(out), side: make_side(out), hint: make_hint(out), win: make_win(out), title: make_title(out), tip: make_tip(out)});
    root.append(...Object.values(out.panels).map(v => v.element));
    hand_listen(out);
    keys_listen(out);
    for (const name of ['pointerdown', 'pointerup', 'click', 'keydown']) {
        window.addEventListener(name, () => out.sound.wake());
    }
    document.addEventListener('visibilitychange', () => out.sound.rest_set(document.hidden));

    // A button clicked with the mouse does not keep the focus, or the space
    // bar would press it again instead of turning the house on.
    root.addEventListener('mousedown', function (event) {
        if (event.target.closest('button, summary')) {
            event.preventDefault();
        }
    });
    acts.title_show(out);
    layout_measure(out, true);
    const observer = new ResizeObserver(() => layout_measure(out, false));
    for (const element of [root, out.panels.bar.element, out.panels.shelf.element, out.panels.side.job, out.panels.side.inspector, out.panels.side.legend, out.panels.hint.element, out.panels.title.element]) {
        observer.observe(element);
    }
    requestAnimationFrame(v => app_frame(out, v));
    return out;
}

function stale_mark(app)
{
    app.is_stale = true;
}

// Another screen or another job: the panels are made anew for it.
function app_rebuild(app)
{
    const {panels, game, root} = app;
    const is_job = (game.screen === 'job');
    root.dataset.screen = game.screen;
    panels.title.element.hidden = is_job;
    for (const name of ['shelf', 'side', 'hint']) {
        panels[name].element.hidden = !is_job;
    }
    if (is_job) {
        panels.shelf.rebuild();
        panels.side.rebuild();
    }
    else {
        panels.title.rebuild();
    }
    app.stage.is_fitted = true;
    layout_measure(app, false);
    app_refresh(app);
}

function app_refresh(app)
{
    app.is_stale = false;
    app.refresh_in = REFRESH_SECONDS;
    app.game.advice = (app.game.screen === 'job') ? goal_advice(app.game) : null;
    app.panels.bar.refresh();
    app.panels.win.refresh();
    app.panels.hint.refresh();
    if (app.game.screen === 'job') {
        app.panels.shelf.refresh();
        app.panels.side.refresh();
    }
}

function app_frame(app, now)
{
    const {game, stage} = app;
    const seconds = Math.min(LONGEST_FRAME, Math.max(0, (now - app.now)/1000));
    requestAnimationFrame(v => app_frame(app, v));
    app.now = now;
    if ((game_run(game, seconds) === 'done') && (game.screen === 'job')) {
        acts.job_done(app);
    }
    if (app.is_layout_late && !app.hand.mode) {
        layout_measure(app, false);
    }
    stage_step(stage, game, seconds);
    stage_draw(stage, game, seconds);
    app.panels.tip.step(seconds);
    if (game.screen === 'title') {
        app.panels.title.draw(seconds);
        show_step(app, seconds);
    }
    app.sound.step(game, stage, seconds);
    app.refresh_in -= seconds;
    if (app.is_stale || (app.refresh_in <= 0)) {
        app_refresh(app);
    }
}

// Behind the first screen the house is turned on, gets warm, is turned off
// and gets cold, over and over.
function show_step(app, seconds)
{
    const {sim} = app.game;
    app.show_time += seconds;
    if (sim.is_on && (app.show_time > SHOW_SECONDS)) {
        game_power_set(app.game, false);
        app.show_time = 0;
    }
    else if (!sim.is_on && !sim.is_draining && (app.show_time > REST_SECONDS)) {
        game_power_set(app.game, true);
        app.show_time = 0;
    }
}

export default make_app;
