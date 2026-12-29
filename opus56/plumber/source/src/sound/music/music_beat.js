import noise_at from '../../art/noise_at.js';
import note_hertz from './note_hertz.js';
import tune from './tune.js';
import waves from '../waves/waves.js';

const BEATS = 4;
const LATE_HALF = 0.57;
const PHRASE_BARS = 4;
const SECTION_BARS = 8;
const LEAST = 0.003;
const LOUDNESS = {organ: 0.13, tubes: 0.26, bass: 0.34, song: 0.25, bells: 0.05, tick: 0.045, thump: 0.28, clank: 0.045};
const TUBE_STEPS = [
    '0 . 2 . 3 . 1 .',
    '0 . 2 3 . 1 2 .',
    '0 . 3 . 2 1 . 2',
    '0 2 . 1 3 . 2 .',
];
const BASS_STEPS = [
    '0 . . 1 . . 0 .',
    '0 . . . 0 . 1 .',
];
const BELL_STEPS = [
    '. . 3 . . 2 3 .',
    '. 2 . 3 . . 2 .',
];
const BREATH_STEPS = '0 . 2 . . . . .';

// How much of every part of the band the tune takes: the verse, the verse
// again and fuller, the quiet middle, and all of them to the end.
const SECTIONS = [
    {organ: 1, tubes: 0.9, bass: 0.9, beat: 0.7, song: 0.9, bells: 0},
    {organ: 1, tubes: 1, bass: 1, beat: 1, song: 1, bells: 1},
    {organ: 1.7, tubes: 0.6, bass: 0.8, beat: 0.35, song: 0.85, bells: 0.4},
    {organ: 1, tubes: 1, bass: 1, beat: 1, song: 1, bells: 1},
];

// What the band plays in one beat, counted from the start of the tune: the
// strokes, each with its time after the beat, in beats. The second half of
// every beat comes a little late, and no two strokes are quite alike. In a
// sketch the song rests every other phrase, and the tubes take a breath at
// the end of each.
function music_beat(beat, layers, is_sketch)
{
    const bar = Math.floor(beat/BEATS);
    const step = (beat % BEATS)*2;
    const {bass, chord, song} = tune[bar % tune.length];
    const notes = chord.split(' ');
    const section = SECTIONS[Math.floor(bar/SECTION_BARS) % SECTIONS.length];
    const is_breath = is_sketch && (bar % PHRASE_BARS === PHRASE_BARS - 1);
    const tube_steps = is_breath ? BREATH_STEPS : pattern_pick(TUBE_STEPS, bar);
    const song_steps = (is_sketch && !is_hummed(bar)) ? '' : song;
    const strokes = [];
    if (step === 0) {
        for (let i = 0, end = notes.length; i < end; ++i) {
            strokes.push(stroke('organ', notes[i], {at: 0, level: LOUDNESS.organ*layers.organ*section.organ, side: (i % 2 === 0) ? -0.5 : 0.5, beats: BEATS}));
        }
    }
    for (const half of [0, 1]) {
        const at = half*LATE_HALF;
        const k = step + half;
        const seed = bar*8 + k + 1;
        const tube = step_at(tube_steps, k);
        const low = step_at(pattern_pick(BASS_STEPS, bar), k);
        const bell = step_at(pattern_pick(BELL_STEPS, bar), k);
        const sung = step_at(song_steps, k);
        if (tube) {
            strokes.push(stroke('tube', notes[tube], {at, level: LOUDNESS.tubes*layers.tubes*section.tubes, side: tube*0.25 - 0.4, seed}));
        }
        if (low) {
            strokes.push(stroke('low_tube', bass, {at, level: LOUDNESS.bass*layers.bass*section.bass, side: 0, seed, octave: Number(low)}));
        }
        if (sung) {
            strokes.push(stroke('copper', sung, {at, level: LOUDNESS.song*layers.song*section.song, side: 0.15, seed: seed + 0.3}));
        }
        if (bell) {
            strokes.push(stroke('copper', notes[bell], {at, level: LOUDNESS.bells*layers.bells*section.bells, side: 0.6, seed: seed + 0.6, octave: 2}));
        }
        if (half === 1) {
            strokes.push({wave: 'tick', at, level: LOUDNESS.tick*layers.beat*section.beat*(0.7 + 0.6*noise_at(seed)), pitch: 1.1, side: -0.35});
        }
    }
    strokes.push((step % 4 === 0)
        ? {wave: 'thump', at: 0, level: LOUDNESS.thump*layers.beat*section.beat, pitch: 1, side: 0}
        : {wave: 'clank', at: 0, level: LOUDNESS.clank*layers.beat*section.beat, pitch: 1.5, side: 0.3});
    return strokes.filter(v => v.level > LEAST);
}

function pattern_pick(patterns, bar)
{
    return patterns[Math.floor(noise_at(bar + 0.5)*patterns.length)];
}

// The note in one eighth of a bar, or null where there is a rest.
function step_at(steps, k)
{
    const note = steps.split(' ')[k];
    return (!note || (note === '.')) ? null : note;
}

// While a house is built every other phrase of the song is heard, as from
// somebody who hums at work; those left out come the next time round.
function is_hummed(bar)
{
    const phrase = Math.floor((bar % tune.length)/PHRASE_BARS);
    const round = Math.floor(bar/tune.length);
    return (phrase + round) % 2 === 0;
}

function stroke(wave, note, {at, level, side, seed = 0, octave = 0, beats = 0})
{
    const life = (seed > 0) ? 0.8 + 0.4*noise_at(seed) : 1;
    return {wave, at, level: level*life, side, beats, pitch: note_hertz(note)*2**octave/waves[wave].hertz};
}

export default music_beat;
