import clamp from '@vbarbarosh/node-helpers/src/clamp';
import note_hertz from './music/note_hertz.js';
import waves from './waves/waves.js';

const PIPE_NOTES = ['f4', 'g4', 'a4', 'c5', 'd5', 'f5', 'g5', 'a5', 'c6', 'd6', 'f6'];
const GOALS = ['f5', 'a5', 'c6', 'd6', 'f6', 'a6'];
const STARS = ['a5', 'c6', 'f6'];
const RATCHET = 0.045;

// The sounds of single things: for each the strokes it is made of, their
// times in seconds after it began. What rings is tuned to the music, so that
// work and tune go together.
const effects = {
    click: () => [{wave: 'tick', at: 0, level: 0.16, pitch: 0.62}],
    draw: v => [{wave: 'tick', at: 0, level: 0.07, pitch: 0.8 + Math.min(v.cells, 40)*0.012}],
    take: v => [{wave: 'clank', at: 0, level: 0.15, pitch: 1.9 - 0.8*v.weight}, {wave: 'tick', at: 0, level: 0.1, pitch: 0.8}],
    pipe: function ({cells, size}) {
        const note = PIPE_NOTES[clamp(0, 10, Math.round(10 - Math.log2(Math.max(cells, 1))*1.6 - size))];
        return [...ratchet(3, 0.13, 1), copper(note, 0.15, 0.25), {wave: 'clank', at: 0.15, level: 0.07, pitch: 1.7}];
    },
    place: function ({weight}) {
        const pitch = 1.35 - 0.6*weight;
        return [{wave: 'thump', at: 0, level: 0.2 + 0.32*weight, pitch}, {wave: 'clank', at: 0.012, level: 0.2, pitch}, ...ratchet(3, 0.09, 0.9, 0.16)];
    },
    remove: () => [...ratchet(4, 0.12, 0.8), {wave: 'tube', at: 0.2, level: 0.2, pitch: 0.75}],
    no: () => [{wave: 'low_tube', at: 0, level: 0.23, pitch: 1.12, dull: 700}, {wave: 'low_tube', at: 0.13, level: 0.23, pitch: 0.94, dull: 700}],
    key: () => [{wave: 'tick', at: 0, level: 0.12, pitch: 1}, {wave: 'squeak', at: 0.03, level: 0.05, pitch: 1.5}],
    lever: () => [{wave: 'squeak', at: 0, level: 0.09}, {wave: 'clank', at: 0.15, level: 0.34, pitch: 1.35}],
    turn_on: function () {
        return [
            {wave: 'clank', at: 0, level: 0.3, pitch: 0.8},
            {wave: 'thump', at: 0, level: 0.43, pitch: 1.1},
            {wave: 'spray', at: 0.06, level: 0.54, seconds: 0.35, swell: 0.12, fade: 1.1, dull: 1900},
        ];
    },
    turn_off: function () {
        return [
            {wave: 'clank', at: 0, level: 0.26, pitch: 0.7},
            {wave: 'thump', at: 0, level: 0.36, pitch: 0.9},
            {wave: 'spray', at: 0.02, level: 0.25, seconds: 0.05, fade: 0.5, dull: 1200},
        ];
    },
    light_gas: () => [...ratchet(3, 0.08, 1.3), {wave: 'whoomp', at: 0.2, level: 0.38}],
    light_wood: () => [{wave: 'spray', at: 0, level: 0.2, seconds: 0.06, fade: 0.4, dull: 6000}, {wave: 'whoomp', at: 0.2, level: 0.32, pitch: 0.8}],
    cut_out: () => [{wave: 'whoomp', at: 0, level: 0.4, pitch: 0.62}, {wave: 'clank', at: 0.16, level: 0.24, pitch: 0.62}],
    burst: function () {
        return [
            {wave: 'thump', at: 0, level: 0.6, pitch: 1.3},
            {wave: 'clank', at: 0, level: 0.4, pitch: 0.55},
            {wave: 'spray', at: 0, level: 1, seconds: 0.12, fade: 0.9, dull: 7000},
        ];
    },
    pop: () => [{wave: 'clank', at: 0, level: 0.2, pitch: 2.1}, {wave: 'spray', at: 0, level: 0.62, seconds: 0.08, fade: 0.5, dull: 9000}],
    knock: () => [{wave: 'thump', at: 0, level: 0.26, pitch: 1.5}, {wave: 'clank', at: 0.01, level: 0.06, pitch: 0.7}],
    tick: v => [{wave: 'tick', at: 0, level: 0.05 + 0.02*(v.turn % 3), pitch: 0.55 + 0.09*(v.turn % 5)}],
    goal: function ({count}) {
        const k = Math.min(count, GOALS.length) - 1;
        return [copper(GOALS[Math.max(0, k - 1)], 0, 0.16), copper(GOALS[k], 0.11, 0.26)];
    },
    goal_lost: () => [copper('d5', 0, 0.12), copper('c5', 0.14, 0.12)],
    done: function ({stars}) {
        const bells = STARS.slice(0, stars).map((v, i) => copper(v, 1.05 + i*0.3, 0.26));
        return [
            copper('c5', 0, 0.19), copper('f5', 0.14, 0.2), copper('a5', 0.28, 0.22), copper('c6', 0.42, 0.3),
            ...['f3', 'c4', 'f4', 'a4'].map((v, i) => ({wave: 'organ', at: 0.42, level: 0.3, seconds: 1.7, swell: 0.06, fade: 1.2, side: i*0.3 - 0.45, pitch: note_hertz(v)/waves.organ.hertz})),
            {wave: 'low_tube', at: 0.42, level: 0.43, pitch: note_hertz('f3')/waves.low_tube.hertz},
            {wave: 'thump', at: 0.42, level: 0.4},
            ...bells,
        ];
    },
};

function copper(note, at, level)
{
    return {wave: 'copper', at, level, pitch: note_hertz(note)/waves.copper.hertz};
}

function ratchet(teeth, level, pitch, at = 0)
{
    return Array.from({length: teeth}, (_, i) => ({wave: 'tick', at: at + i*RATCHET, level, pitch: pitch*(0.95 + 0.05*(i % 2))}));
}

export default effects;
