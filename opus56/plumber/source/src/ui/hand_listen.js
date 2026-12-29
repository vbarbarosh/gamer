import acts from './acts.js';
import camera_pan from '../art/scene/camera_pan.js';
import camera_zoom from '../art/scene/camera_zoom.js';
import cell_from_point from '../art/scene/cell_from_point.js';
import draft_make from '../game/draft_make.js';
import node_near from '../game/node_near.js';
import part_body from '../plan/part_body.js';
import part_hold from '../game/part_hold.js';
import thing_at from '../game/thing_at.js';

const PULL_PIXELS = 6;
const FINGER_LIFT = 46;
const RING_REACH = 0.75;
const FINGER_REACH = 22;
const MIDDLE_BUTTON = 1;
const RIGHT_BUTTON = 2;

// The hand over the house. A pull draws a pipe, or moves a part; a click
// picks a thing or uses it; a click on a ring begins a pipe that the next
// click ends. Two fingers, the wheel and the middle button move the camera.
function hand_listen(app)
{
    const {canvas} = app.stage;
    app.hand = {mode: null, x: 0, y: 0, cell: {x: 0, y: 0}, reach: 0, start: null, ring: null, thing: null, axis: null, is_sticky: false, points: new Map(), pinch: null, is_from_shelf: false, shelf_pull: null};
    canvas.addEventListener('pointerdown', v => hand_down(app, v));
    window.addEventListener('pointermove', v => hand_move(app, v));
    window.addEventListener('pointerup', v => hand_up(app, v));
    window.addEventListener('pointercancel', v => hand_cancel(app, v));
    canvas.addEventListener('pointerleave', () => hand_leave(app));
    canvas.addEventListener('contextmenu', v => v.preventDefault());
    canvas.addEventListener('wheel', v => hand_wheel(app, v), {passive: false});
}

function hand_down(app, event)
{
    const {game, hand, stage} = app;
    if (game.screen !== 'job') {
        return;
    }
    hand.points.set(event.pointerId, {x: event.clientX, y: event.clientY});
    if (hand.points.size === 2) {
        pinch_begin(app);
        return;
    }
    hand_place(app, event);
    app.panels.side.fold(true);
    if (document.activeElement && (document.activeElement !== document.body)) {
        document.activeElement.blur();
    }
    if (event.button === MIDDLE_BUTTON) {
        event.preventDefault();
        hand.mode = 'pan';
        return;
    }
    if (event.button === RIGHT_BUTTON) {
        right_click(app);
        return;
    }
    stage.canvas.setPointerCapture(event.pointerId);
    if (game.tool.kind === 'part') {
        part_hold(game, game.tool.part, hand.cell.x, hand.cell.y);
        hand.mode = 'put';
        return;
    }
    if (hand.is_sticky && game.draft) {
        draft_move(app);
        hand.mode = 'sticky_end';
        return;
    }
    hand.start = {x: event.clientX, y: event.clientY};
    hand.ring = ring_near(app);
    hand.thing = hand.ring ? null : thing_at(game, hand.cell.x, hand.cell.y, hand.reach/2);
    hand.mode = 'press';
}

function right_click(app)
{
    const {game, hand} = app;
    if (game.draft || game.held || (game.tool.kind !== 'pipe')) {
        hand.is_sticky = false;
        acts.hand_free(app);
        return;
    }
    const thing = thing_at(game, hand.cell.x, hand.cell.y, 0);
    if (thing && !thing.is_fixture) {
        acts.thing_take_away(app, thing);
    }
}

function hand_move(app, event)
{
    const {game, hand} = app;
    if (game.screen !== 'job') {
        return;
    }
    if (hand.points.has(event.pointerId)) {
        const before = hand.points.get(event.pointerId);
        hand.points.set(event.pointerId, {x: event.clientX, y: event.clientY});
        if (hand.mode === 'pinch') {
            pinch_move(app);
            return;
        }
        if (hand.mode === 'pan') {
            camera_pan(app.stage, event.clientX - before.x, event.clientY - before.y);
            return;
        }
    }
    hand_place(app, event);
    shelf_pull_begin(app, event);
    if (hand.is_from_shelf || ((game.tool.kind === 'part') && (event.target === app.stage.canvas))) {
        const lift = (event.pointerType === 'touch') ? FINGER_LIFT/app.stage.camera.scale : 0;
        part_hold(game, game.tool.part, hand.cell.x, hand.cell.y - lift);
        return;
    }
    switch (hand.mode) {
    case 'press':
        press_move(app, event);
        break;
    case 'draw':
    case 'sticky_end':
        draft_move(app);
        break;
    case 'move':
        part_hold(game, hand.part, hand.cell.x - hand.grip.x, hand.cell.y - hand.grip.y);
        break;
    default:
        if (hand.is_sticky && game.draft) {
            draft_move(app);
        }
        hover_find(app, event);
    }
}

// A finger that goes along the shelf scrolls it; one that goes out of it
// pulls the part along.
function shelf_pull_begin(app, event)
{
    const {hand} = app;
    const pull = hand.shelf_pull;
    if (!pull) {
        return;
    }
    const dx = Math.abs(event.clientX - pull.x);
    const dy = Math.abs(event.clientY - pull.y);
    const [along, out] = app.is_card_over_house ? [dx, dy] : [dy, dx];
    if ((out >= PULL_PIXELS) && (out > along)) {
        hand.shelf_pull = null;
        hand.is_from_shelf = true;
        acts.part_take(app, pull.kind);
    }
}

// The press became a pull: a pipe begins, or a part leaves its place.
function press_move(app, event)
{
    const {game, hand} = app;
    if (Math.hypot(event.clientX - hand.start.x, event.clientY - hand.start.y) < PULL_PIXELS) {
        return;
    }
    const thing = hand.thing;
    const part = (thing && (thing.kind === 'part')) ? game.plan.parts.find(v => v.uid === thing.uid) : null;
    if (game.tool.kind === 'remove') {
        return;
    }
    if (part && !part.is_locked) {
        const middle = part_middle(part);
        hand.mode = 'move';
        hand.part = part;
        hand.grip = {x: hand.press_cell.x - middle.x, y: hand.press_cell.y - middle.y};
        game.picked = null;
        part_hold(game, part, hand.cell.x - hand.grip.x, hand.cell.y - hand.grip.y);
        return;
    }
    if (part || (thing && thing.is_fixture)) {
        return;
    }
    draft_begin(app, hand.ring || node_near(game, hand.press_cell.x, hand.press_cell.y, hand.reach));
    hand.mode = 'draw';
    draft_move(app);
}

function part_middle(part)
{
    const body = part_body(part);
    return {x: part.x + body.w/2, y: part.y + body.h/2};
}

function draft_begin(app, node)
{
    const {game, hand} = app;
    hand.axis = null;
    game.picked = null;
    game.hover = null;
    game.draft = draft_make(game, node, node, 'h');
}

// The pipe follows the hand; the way it leaves its first cell is the way it
// runs first.
function draft_move(app)
{
    const {game, hand} = app;
    const {draft} = game;
    const goal = node_near(game, hand.cell.x, hand.cell.y, hand.reach);
    const dx = Math.abs(hand.cell.x - draft.start.x);
    const dy = Math.abs(hand.cell.y - draft.start.y);
    if (Math.max(dx, dy) < 0.8) {
        hand.axis = null;
    }
    else if (!hand.axis) {
        hand.axis = (dx >= dy) ? 'h' : 'v';
    }
    if ((goal.x !== draft.goal.x) || (goal.y !== draft.goal.y) || (hand.axis !== draft.axis)) {
        game.draft = draft_make(game, draft.start, goal, hand.axis || 'h');
        game.draft.axis = hand.axis;
    }
}

function hand_up(app, event)
{
    const {game, hand} = app;
    hand.points.delete(event.pointerId);
    hand.shelf_pull = null;
    if (hand.is_from_shelf) {
        shelf_drop(app, event);
        return;
    }
    const {mode} = hand;
    hand.mode = (hand.points.size > 0) ? 'spent' : null;
    switch (mode) {
    case 'press':
        press_end(app);
        break;
    case 'draw':
        acts.pipe_lay(app);
        break;
    case 'sticky_end': {
        const end = acts.pipe_lay(app);
        hand.is_sticky = Boolean(end);
        if (end) {
            draft_begin(app, end);
        }
        break;
    }
    case 'put':
        acts.part_put(app);
        break;
    case 'move':
        if (!acts.part_put(app)) {
            game.held = null;
            game.picked = {kind: 'part', uid: hand.part.uid};
            app.refresh();
        }
        break;
    default:
    }
}

function press_end(app)
{
    const {game, hand} = app;
    if (game.tool.kind === 'remove') {
        acts.thing_take_away(app, thing_at(game, hand.press_cell.x, hand.press_cell.y, hand.reach/2));
        return;
    }
    if (hand.ring) {
        draft_begin(app, hand.ring);
        hand.is_sticky = true;
        app.sound.play('click');
        app.refresh();
        return;
    }
    acts.thing_click(app, hand.thing);
}

// A part carried from the shelf is put where it is let go; let go over the
// shelf it stays in the hand for the next click.
function shelf_drop(app, event)
{
    const {game, hand, stage} = app;
    const is_over_house = document.elementFromPoint(event.clientX, event.clientY) === stage.canvas;
    hand.is_from_shelf = false;
    if (is_over_house && game.held) {
        acts.part_put(app);
        return;
    }
    game.held = null;
}

function hand_cancel(app, event)
{
    const {game, hand} = app;
    const is_from_shelf = hand.is_from_shelf;
    hand.points.delete(event.pointerId);
    Object.assign(hand, {mode: null, is_from_shelf: false, shelf_pull: null, is_sticky: false});
    game.draft = null;
    game.held = null;
    if (is_from_shelf) {
        acts.hand_free(app);
    }
}

function hand_leave(app)
{
    const {game, hand} = app;
    game.hover = null;
    if (!hand.mode && !hand.is_from_shelf) {
        game.held = null;
    }
}

function hand_wheel(app, event)
{
    if (app.game.screen !== 'job') {
        return;
    }
    event.preventDefault();
    const by = event.deltaY*(event.deltaMode ? 24 : 1);
    camera_zoom(app.stage, Math.exp(-by*(event.ctrlKey ? 0.012 : 0.0016)), event.clientX, event.clientY);
    app.refresh();
}

function hand_place(app, event)
{
    const {hand, stage} = app;
    hand.x = event.clientX;
    hand.y = event.clientY;
    hand.cell = cell_from_point(stage, event.clientX, event.clientY);
    hand.reach = (event.pointerType === 'touch') ? FINGER_REACH/stage.camera.scale : 0;
    if (event.type === 'pointerdown') {
        hand.press_cell = hand.cell;
    }
}

function hover_find(app, event)
{
    const {game, hand, stage} = app;
    if ((event.target !== stage.canvas) || (event.pointerType === 'touch')) {
        game.hover = null;
        return;
    }
    const ring = ring_near(app);
    game.hover = {
        ring,
        node: ring || node_near(game, hand.cell.x, hand.cell.y, 0),
        thing: ring ? null : thing_at(game, hand.cell.x, hand.cell.y, 0),
    };
    stage.canvas.style.cursor = cursor_name(game, game.hover);
}

function cursor_name(game, hover)
{
    if (game.draft || (game.tool.kind === 'part')) {
        return 'crosshair';
    }
    return hover.thing ? 'pointer' : 'crosshair';
}

// The ring under the hand: a port or a pipe's end that waits for a pipe.
function ring_near(app)
{
    const {game, hand, stage} = app;
    let nearest = null;
    let nearest_far = Math.max(RING_REACH, hand.reach);

    if (game.tool.kind !== 'pipe') {
        return null;
    }
    for (const ring of stage.rings) {
        const far = Math.hypot(ring.x - hand.cell.x, ring.y - hand.cell.y);
        if (far < nearest_far) {
            nearest = ring;
            nearest_far = far;
        }
    }
    return nearest;
}

function pinch_begin(app)
{
    const {game, hand} = app;
    game.draft = null;
    game.held = null;
    Object.assign(hand, {mode: 'pinch', is_sticky: false, pinch: pinch_of(hand)});
}

function pinch_of(hand)
{
    const [a, b] = [...hand.points.values()];
    return {x: (a.x + b.x)/2, y: (a.y + b.y)/2, far: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y))};
}

function pinch_move(app)
{
    const {hand, stage} = app;
    if (hand.points.size < 2) {
        return;
    }
    const now = pinch_of(hand);
    camera_pan(stage, now.x - hand.pinch.x, now.y - hand.pinch.y);
    camera_zoom(stage, now.far/hand.pinch.far, now.x, now.y);
    hand.pinch = now;
}

export default hand_listen;
