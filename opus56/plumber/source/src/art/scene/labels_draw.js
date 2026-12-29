import format_temp from '../../helpers/format_temp.js';
import part_kinds from '../../parts/part_kinds.js';
import pill_draw from './pill_draw.js';
import pill_measure from './pill_measure.js';

const LEAST_PIXELS = 12.5;
const GOOD = '#3FA564';
const HOT = '#E0452F';
const COLD = '#3E86D0';
const FROM_WALL = 0.45;
const ROUND_RING = 0.55;
const GLIDE_SPEED = 7;
const RISE_BY_KIND = {sink: 0.2, basin: 0.2, shower: 0, toilet: 0, washer: 0.1};

// The words on the picture: every room's warmth, what the open taps give,
// and a mark at each goal. None covers another, nor a place that waits for
// a pipe. Returns their boxes.
function labels_draw(pen, stage, game, dt)
{
    const {sim, job, progress} = game;
    const size = Math.max(0.7, LEAST_PIXELS/stage.camera.scale);
    const ink = game.is_dark
        ? {back: 'rgba(24,32,42,0.88)', text: '#F1ECE1', quiet: '#A9B4BF', edge: 'rgba(255,255,255,0.14)'}
        : {back: 'rgba(255,253,248,0.94)', text: '#22303C', quiet: '#6C7A86', edge: 'rgba(60,40,20,0.16)'};
    const out = [];
    if (job.system !== 'water') {
        for (const item of sim.rooms) {
            if (item.room.kind !== 'attic') {
                out.push(room_label_draw(pen, stage, item, progress.items.find(v => v.goal.room === item.uid), {size, ink, dt}));
            }
        }
    }
    for (const fixture of game.fixtures) {
        const goal = progress.items.find(v => v.goal.fixture === fixture.uid);
        const state = sim.state_by_uid[fixture.uid];
        const is_shown = goal || (state.is_open && (part_kinds[fixture.kind].form === 'fixture') && (fixture.kind !== 'street'));
        if (is_shown) {
            out.push(tap_label_draw(pen, fixture, state, goal, {size, ink, taken: out}));
        }
    }
    return out;
}

function room_label_draw(pen, stage, item, goal, {size, ink, dt})
{
    const {room} = item;
    const icon = goal ? goal_icon(pen, goal) : null;
    const wide = room.x1 - room.x0 - FROM_WALL*1.4;
    const variants = room_words(item, goal, ink);
    const parts = variants.find(v => pill_measure(pen, v, {size, icon}) < wide) || variants[variants.length - 1];
    const wanted = room_label_x(stage, room, pill_measure(pen, parts, {size, icon}), size*1.5);
    const now = stage.label_by_room[room.uid];
    stage.label_by_room[room.uid] = (now === undefined) ? wanted : now + (wanted - now)*Math.min(1, dt*GLIDE_SPEED);
    return pill_draw(pen, stage.label_by_room[room.uid], room.y0 + 0.3, parts, {size, back: ink.back, edge: ink.edge, at: 0, icon});
}

// What a room's label says, from all of it to the bare warmth, for the one
// that the room has space for.
function room_words({room, temp}, goal, ink)
{
    const warmth = {text: goal ? format_temp(temp) : `${Math.round(temp)}°`, color: temp_color(temp, goal, ink), weight: 700};
    if (!goal) {
        return [[warmth]];
    }
    const {from, to} = goal.goal;
    const name = {text: room.name, color: ink.text};
    const wish = {text: (to === undefined) ? `of ${from}°` : `of ${from}–${to}°`, color: ink.quiet, weight: 500};
    return [[name, warmth, wish], [warmth, wish], [warmth]];
}

// A room's label stands in its upper left corner, or where the first ring
// under it leaves room.
function room_label_x(stage, room, w, h)
{
    const rings = stage.rings.filter(v => (v.y > room.y0 + 0.3 - ROUND_RING) && (v.y < room.y0 + 0.3 + h + ROUND_RING) && (v.x > room.x0) && (v.x < room.x1)).sort((a, b) => a.x - b.x);
    let x = room.x0 + FROM_WALL;

    for (const ring of rings) {
        if ((ring.x > x - ROUND_RING) && (ring.x < x + w + ROUND_RING)) {
            x = ring.x + ROUND_RING;
        }
    }
    return (x + w < room.x1) ? x : room.x0 + FROM_WALL;
}

function temp_color(temp, goal, ink)
{
    if (goal && goal.check && goal.check.is_met) {
        return GOOD;
    }
    if (goal && goal.check && goal.check.is_hot) {
        return HOT;
    }
    if (temp < 14) {
        return COLD;
    }
    return (temp > 26) ? HOT : ink.text;
}

// A ring that fills as the goal comes nearer, a tick when it is there.
function goal_icon(pen, goal)
{
    return function (x, y, r) {
        if (goal.is_passed) {
            pen.disc(x, y, r, GOOD);
            pen.line([x - r*0.45, y + r*0.02, x - r*0.1, y + r*0.38, x + r*0.5, y - r*0.36], '#FFFFFF', r*0.3);
            return;
        }
        pen.ring(x, y, r*0.8, 'rgba(130,140,150,0.45)', r*0.36);
        if (goal.check && (goal.check.share > 0.01)) {
            pen.arc(x, y, r*0.8, -Math.PI/2, -Math.PI/2 + goal.check.share*Math.PI*2, goal.check.is_hot ? HOT : '#E8963A', r*0.36);
        }
    };
}

// A closed tap shows the ring of its goal, an open one what runs from it.
function tap_label_draw(pen, fixture, state, goal, {size, ink, taken})
{
    const kind = part_kinds[fixture.kind];
    const parts = state.is_open ? tap_words(kind, state, goal, ink) : [];
    const w = size*(state.is_open ? ((kind.ports.length > 1) ? 7.2 : 5) : 1.95);
    const box = box_free({x0: fixture.x + kind.w/2 - w/2, y0: fixture.y + RISE_BY_KIND[fixture.kind] - size*1.5}, w, size*1.5, taken);
    return pill_draw(pen, box.x0 + w/2, box.y0, parts, {size, back: ink.back, edge: ink.edge, at: 0.5, icon: goal ? goal_icon(pen, goal) : null});
}

function tap_words(kind, state, goal, ink)
{
    const is_weak = goal && goal.is_wrong && (state.flow < goal.goal.need);
    const out = [{text: `${state.flow.toFixed(1)} l/min`, color: is_weak ? HOT : ink.text, weight: 700}];
    if (kind.ports.length > 1) {
        const is_cold = goal && goal.goal.from && (state.temp < goal.goal.from);
        const is_hot = goal && goal.goal.to && (state.temp > goal.goal.to);
        out.push({text: `${Math.round(state.temp)}°`, color: is_cold ? COLD : (is_hot ? HOT : ink.text), weight: 700});
    }
    return out;
}

// The place asked for, or the first one under it that covers no other label.
function box_free(place, w, h, taken)
{
    const out = {x0: place.x0, y0: place.y0, x1: place.x0 + w, y1: place.y0 + h};
    for (const other of [...taken].sort((a, b) => a.y0 - b.y0)) {
        const is_over = (out.x0 < other.x1 + 0.1) && (out.x1 > other.x0 - 0.1) && (out.y0 < other.y1 + 0.1) && (out.y1 > other.y0 - 0.1);
        if (is_over) {
            out.y0 = other.y1 + 0.15;
            out.y1 = out.y0 + h;
        }
    }
    return out;
}

export default labels_draw;
