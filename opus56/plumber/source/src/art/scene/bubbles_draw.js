import pill_draw from './pill_draw.js';
import pill_measure from './pill_measure.js';

const SAY_SECONDS = 2.8;
const LEAST_PIXELS = 13;
const FROM_HEAD = 1.35;
const FROM_LABEL = 0.05;
const INTO_WALL = 0.5;
const MOST_LIFT = 2.6;
const LIFT_SPEED = 9;

// What people say: at a tap while the water is not right, in a room when the
// warmth changes for them. `labels` are the boxes it keeps clear of. Returns
// the boxes of what is said just now.
function bubbles_draw(pen, stage, game, {dt, labels})
{
    const {sim} = game;
    const out = [];
    const size = Math.max(0.78, LEAST_PIXELS/stage.camera.scale);
    if (sim.is_on) {
        for (const item of sim.rooms) {
            const place = stage.place_by_person[item.room.person];
            if (place && (place.room === item.room) && (game.job.system !== 'water')) {
                room_saying(stage, item);
            }
        }
        for (const fixture of game.fixtures) {
            shower_saying(stage, game, fixture);
        }
    }
    else {
        stage.sayings = {};
    }
    for (const saying of Object.values(stage.sayings).filter(v => v.age < SAY_SECONDS)) {
        const words = [{text: saying.text, color: '#22303C'}];
        const place = bubble_place(saying, {w: pill_measure(pen, words, {size}), h: size*1.5}, labels);

        // With no place free of labels a saying waits; once begun, it is
        // said to its end.
        if (place || (saying.age > 0)) {
            saying.age += dt;
            bubble_move(saying, place || saying, dt);
            out.push(bubble_draw(pen, saying, words, size));
        }
    }
    return out;
}

function say(stage, key, mood, text, place)
{
    const saying = stage.sayings[key];
    if (!saying || (saying.mood !== mood)) {
        stage.sayings[key] = {mood, text, place, age: 0};
    }
}

function room_saying(stage, item)
{
    const {room, temp} = item;
    const place = stage.place_by_person[room.person];
    if (temp < 13) {
        say(stage, room.uid, 'cold', 'Brr…', place);
    }
    else if (temp > 28) {
        say(stage, room.uid, 'hot', 'Phew, hot!', place);
    }
    else if ((temp > 19) && (temp < 26)) {
        say(stage, room.uid, 'fine', 'Ah, warm!', place);
    }
}

function shower_saying(stage, game, fixture)
{
    const state = game.sim.state_by_uid[fixture.uid];
    if (fixture.kind !== 'shower') {
        return;
    }
    if (!state.is_open) {
        delete stage.sayings[fixture.uid];
        return;
    }
    const room = game.house.rooms.find(v => (fixture.x >= v.x0) && (fixture.x < v.x1) && (fixture.y >= v.y0) && (fixture.y < v.y1));
    const place = {x: fixture.x + 3.4, y: fixture.y + 3.3, room};
    if (state.flow < 3) {
        say(stage, fixture.uid, 'weak', 'Just drops!', place);
    }
    else if (state.temp < 30) {
        say(stage, fixture.uid, 'cold', 'Brrr!', place);
    }
    else if (state.temp > 47) {
        say(stage, fixture.uid, 'hot', 'Ouch!', place);
    }
    else {
        say(stage, fixture.uid, 'fine', 'La la la', place);
    }
}

// A bubble stands beside the head, right before left, on the side that has
// room for it, and stays on its side; it rises over the labels that are
// there. Returns nothing where it would cover one.
function bubble_place({place, way}, {w, h}, labels)
{
    const {room} = place;
    const free = ((way === -1) ? [-1, 1] : [1, -1]).map(function (v) {
        const x0 = place.x + ((v > 0) ? FROM_HEAD : -FROM_HEAD - w);
        const lift = lift_over({x0, y0: place.y - h/2, x1: x0 + w, y1: place.y + h/2}, labels);
        return {way: v, lift, outside: Math.max(0, room.x0 - x0 - INTO_WALL, x0 + w - room.x1 - INTO_WALL)};
    }).filter(v => v.lift <= MOST_LIFT);
    return free.sort((a, b) => a.outside - b.outside)[0];
}

// How far a box has to rise to cover none of the labels.
function lift_over(box, labels)
{
    let out = 0;

    for (const label of [...labels].sort((a, b) => b.y1 - a.y1)) {
        const is_beside = (box.x0 < label.x1 + FROM_LABEL) && (box.x1 > label.x0 - FROM_LABEL);
        if (is_beside && (box.y0 - out < label.y1 + FROM_LABEL) && (box.y1 - out > label.y0 - FROM_LABEL)) {
            out = box.y1 - label.y0 + FROM_LABEL;
        }
    }
    return out;
}

// On its side a bubble glides up and down; to the other it goes at once.
function bubble_move(saying, {way, lift}, dt)
{
    const share = (saying.way === way) ? Math.min(1, dt*LIFT_SPEED) : 1;
    saying.lift = (saying.lift || 0) + (lift - (saying.lift || 0))*share;
    saying.way = way;
}

function bubble_draw(pen, saying, words, size)
{
    const {ctx} = pen;
    const {place, way, lift, age} = saying;
    const shown = Math.max(0, Math.min(1, age*6, (SAY_SECONDS - age)*4));
    const x = place.x + way*(FROM_HEAD - (1 - shown)*0.4);
    ctx.globalAlpha = shown;
    const box = pill_draw(pen, x, place.y - size*0.75 - lift, words, {size, back: '#FFFFFF', edge: 'rgba(60,40,20,0.22)', at: (way > 0) ? 0 : 1});
    pen.poly(tail_corners(lift/size).flatMap(v => [x + way*size*v.x, box.y0 + size*(0.75 + v.y)]), 'rgb(255,255,255)');
    ctx.globalAlpha = 1;
    return box;
}

// The tail's three corners, from the end of the bubble and from its middle
// line: it points aside at the head, and down once the bubble has risen.
function tail_corners(lift)
{
    const share = Math.min(1, lift);
    return [
        {x: 0.3 + share*0.1, y: -0.32 + share*0.82},
        {x: -0.5 + share*0.62, y: 0.12 + share*0.9},
        {x: 0.3 + share*0.75, y: 0.36 + share*0.3},
    ];
}

export default bubbles_draw;
