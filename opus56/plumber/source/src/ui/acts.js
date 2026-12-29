import camera_fit from '../art/scene/camera_fit.js';
import draft_make from '../game/draft_make.js';
import game_job_open from '../game/game_job_open.js';
import game_plan_set from '../game/game_plan_set.js';
import game_power_set from '../game/game_power_set.js';
import game_sim_refresh from '../game/game_sim_refresh.js';
import game_step_back from '../game/game_step_back.js';
import job_stars from '../jobs/job_stars.js';
import jobs from '../jobs/jobs.js';
import keep_save from '../game/keep_save.js';
import make_part from '../game/make_part.js';
import node_edges from '../helpers/node_edges.js';
import part_change from '../game/part_change.js';
import part_hold from '../game/part_hold.js';
import part_place from '../game/part_place.js';
import part_ports from '../plan/part_ports.js';
import part_turn from '../game/part_turn.js';
import plan_copy from '../plan/plan_copy.js';
import plan_from_job from '../jobs/plan_from_job.js';
import radiator_resize from '../game/radiator_resize.js';
import stage_reset from '../art/scene/stage_reset.js';
import theme_set from './theme_set.js';
import thing_remove from '../game/thing_remove.js';

const SHOW_JOB = 'upstairs';

// All that can be done on the page, by a button, a key or the hand alike.
const acts = {
    power_toggle, speed_set, view_set, undo, redo,
    pipe_take, part_take, remove_take, hand_free,
    thing_pick, thing_click, thing_take_away, part_set, part_resize, part_flip, part_put, pipe_resize, pipe_lay,
    job_open, job_next, job_done, job_restart, example_toggle, title_show, win_close,
    mute_toggle, theme_toggle, whole_house_show,
};

function power_toggle(app)
{
    const {game} = app;
    const is_on = !game.sim.is_on;
    game_power_set(game, is_on);
    app.is_won = false;
    app.sound.play(is_on ? 'turn_on' : 'turn_off');
    if (is_on) {
        house_uncover(app);
    }
    app.refresh();
}

// On a small screen the job lies over the house; it folds as soon as there
// is something to do or to watch there.
function house_uncover(app)
{
    if (app.is_card_over_house) {
        app.panels.side.fold(true);
    }
}

function speed_set(app, speed)
{
    app.game.speed = speed;
    app.refresh();
}

function view_set(app, view)
{
    app.game.view = view;
    app.refresh();
}

function undo(app)
{
    if (game_step_back(app.game, false)) {
        app.sound.play('click');
        app.refresh();
    }
}

function redo(app)
{
    if (game_step_back(app.game, true)) {
        app.sound.play('click');
        app.refresh();
    }
}

function pipe_take(app, size)
{
    const {game} = app;
    game.held = null;
    game.tool = {...game.tool, kind: 'pipe', part: null, size};
    if (game.draft) {
        game.draft = draft_make(game, game.draft.start, game.draft.goal, game.draft.axis);
    }
    house_uncover(app);
    app.refresh();
}

function part_take(app, kind)
{
    const {game} = app;
    game.draft = null;
    game.held = null;
    game.picked = null;
    game.tool = {...game.tool, kind: 'part', part: make_part(kind)};
    house_uncover(app);
    app.refresh();
}

function remove_take(app)
{
    const {game} = app;
    game.draft = null;
    game.held = null;
    game.picked = null;
    game.tool = {...game.tool, kind: (game.tool.kind === 'remove') ? 'pipe' : 'remove', part: null};
    house_uncover(app);
    app.refresh();
}

// Lets go of whatever the hand holds: the pipe being drawn first, then the
// part, then the pick.
function hand_free(app)
{
    const {game} = app;
    if (game.draft) {
        game.draft = null;
    }
    else if (game.held || (game.tool.kind !== 'pipe')) {
        game.held = null;
        game.tool = {...game.tool, kind: 'pipe', part: null};
    }
    else {
        game.picked = null;
    }
    app.refresh();
}

function thing_pick(app, thing)
{
    app.game.picked = thing;
    app.refresh();
}

// A click on a thing picks it, and does what one would do with it by hand:
// turns a lever, opens a tap, lets the air out of a radiator.
function thing_click(app, thing)
{
    const {game} = app;
    const {sim} = game;
    thing_pick(app, thing);
    if (!thing || (thing.kind !== 'part')) {
        return;
    }
    const part = game.plan.parts.find(v => v.uid === thing.uid) || game.fixtures.find(v => v.uid === thing.uid);
    const state = sim.state_by_uid[thing.uid];
    if (part.kind === 'ball_valve') {
        part_change(game, part.uid, {set: {is_open: !part.set.is_open}});
        app.sound.play('lever');
    }
    else if (thing.is_fixture && sim.is_on) {
        state.is_open = !state.is_open;
        state.is_by_hand = state.is_open;
        app.sound.play('lever');
    }
    else if ((state.air > 0) && sim.is_on) {
        state.is_bleeding = true;
        app.sound.play('hiss');
    }
    app.refresh();
}

function thing_take_away(app, thing)
{
    const {game} = app;
    const plan = thing ? thing_remove(game.plan, game.sim.net, game.base, thing) : null;
    if (!plan) {
        app.note(thing ? 'That belongs to the house and stays.' : 'Nothing there to remove.');
        app.sound.play('no');
        return;
    }
    game.picked = null;
    game.hover = null;
    game_plan_set(game, plan);
    app.sound.play('remove');
    app.refresh();
}

function part_set(app, uid, change, is_same_step)
{
    part_change(app.game, uid, change, is_same_step);
    app.refresh();
}

function part_resize(app, uid, sections)
{
    const {game} = app;
    const {plan, reason} = radiator_resize(game, uid, sections);
    if (!plan) {
        app.note(`No room for a longer one. ${reason}.`);
        app.sound.play('no');
        return;
    }
    game_plan_set(game, plan);
    app.sound.play('click');
    app.refresh();
}

// Turns the part in the hand, or the picked one where it stands.
function part_flip(app)
{
    const {game} = app;
    if (game.tool.part) {
        game.tool.part = part_turn(game.tool.part, ['up', 'right', 'left', 'down']);
        if (game.held) {
            part_hold(game, game.tool.part, app.hand.cell.x, app.hand.cell.y);
        }
        app.refresh();
        return;
    }
    const part = game.picked && game.plan.parts.find(v => v.uid === game.picked.uid);
    if (!part || part.is_locked) {
        return;
    }
    const edges = node_edges(game.plan, part.x, part.y);
    const turned = part_turn(part, ['up', 'right', 'down', 'left'].filter(v => !edges[v]));
    if (turned === part) {
        return;
    }
    part_change(game, part.uid, turned);
    app.sound.play('click');
    app.refresh();
}

function part_put(app)
{
    const {game} = app;
    const uid = part_place(game);
    if (!uid) {
        app.sound.play('no');
        return false;
    }
    game.tool = {...game.tool, kind: 'pipe', part: null};
    game.picked = {kind: 'part', uid};
    app.sound.play('place');
    app.refresh();
    return true;
}

function pipe_resize(app, thing, size)
{
    const {game} = app;
    const plan = plan_copy(game.plan);
    for (const cell of game.sim.net.run_by_edge[thing.edge].cells) {
        plan.pipe_by_edge[cell.edge] = size;
    }
    game_plan_set(game, plan);
    app.sound.play('click');
    app.refresh();
}

// Lays the pipe being drawn. Returns the place where it ends open, for the
// hand to go on from, or null.
function pipe_lay(app)
{
    const {game} = app;
    const {draft} = game;
    game.draft = null;
    if (!draft || !draft.plan) {
        if (draft && !draft.route) {
            app.sound.play('no');
        }
        return null;
    }
    const was_there = Object.keys(node_edges(game.plan, draft.goal.x, draft.goal.y)).length > 0;
    const is_port = [...game.plan.parts, ...game.fixtures].some(v => part_ports(v).some(vv => (vv.x === draft.goal.x) && (vv.y === draft.goal.y)));
    game_plan_set(game, draft.plan);
    app.sound.play('pipe');
    app.refresh();
    return (was_there || is_port) ? null : draft.goal;
}

function job_open(app, uid)
{
    const {game} = app;
    game_job_open(game, jobs.find(v => v.uid === uid), null);
    game.screen = 'job';
    game.is_example = false;
    app.is_won = false;
    app.keep_job = uid;
    stage_reset(app.stage);
    game.keep.last_job = uid;
    keep_save(game.keep);
    app.sound.play('click');
    app.rebuild();
}

function job_next(app)
{
    const index = jobs.indexOf(app.game.job);
    job_open(app, jobs[(index + 1) % jobs.length].uid);
}

// The last goal is met: the stars are counted, the best result is kept.
function job_done(app)
{
    const {game} = app;
    const stars = job_stars(game);
    app.is_won = true;
    app.stars = stars;
    if (!game.is_example) {
        const before = game.keep.stars_by_job[game.job.uid] || {};
        game.keep.stars_by_job[game.job.uid] = {
            works: true,
            budget: Boolean(before.budget || stars.budget),
            clean: Boolean(before.clean || stars.clean),
        };
        keep_save(game.keep);
    }
    app.sound.play('done');
    app.refresh();
}

function job_restart(app)
{
    const {game} = app;
    if (game.is_example) {
        example_toggle(app);
    }
    if (game.sim.is_on) {
        game_power_set(game, false);
    }
    game.picked = null;
    app.is_won = false;
    game_plan_set(game, plan_from_job(game.job, false));
    app.sound.play('remove');
    app.refresh();
}

// Shows the finished house of the job, or brings the player's own back as it
// was, with its history.
function example_toggle(app)
{
    const {game} = app;
    if (game.is_example) {
        Object.assign(game, game.own, {own: null, is_example: false});
    }
    else {
        game.own = {plan: game.plan, past: game.past, future: game.future};
        Object.assign(game, {plan: plan_from_job(game.job, true), past: [], future: [], is_example: true});
    }
    Object.assign(game, {picked: null, held: null, draft: null, hover: null});
    game.tool = {...game.tool, kind: 'pipe', part: null};
    app.is_won = false;
    game_sim_refresh(game);
    app.sound.play('pipe');
    house_uncover(app);
    app.refresh();
}

function title_show(app)
{
    const {game} = app;
    const job = jobs.find(v => v.uid === SHOW_JOB);
    game_job_open(game, job, plan_from_job(job, true));
    game.screen = 'title';
    game.is_example = false;
    app.is_won = false;
    app.show_time = 0;
    stage_reset(app.stage);
    game_power_set(game, true);
    app.rebuild();
}

function win_close(app)
{
    app.is_won = false;
    app.refresh();
}

function mute_toggle(app)
{
    const {keep} = app.game;
    keep.is_muted = !keep.is_muted;
    app.sound.mute_set(keep.is_muted);
    keep_save(keep);
    app.refresh();
}

function theme_toggle(app)
{
    theme_set(app, app.game.is_dark ? 'light' : 'dark');
    app.refresh();
}

function whole_house_show(app)
{
    app.stage.is_fitted = true;
    camera_fit(app.stage, app.game.house);
    app.refresh();
}

export default acts;
