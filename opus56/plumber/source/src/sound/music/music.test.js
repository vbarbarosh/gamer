import assert from 'node:assert/strict';
import music_beat from './music_beat.js';
import music_layers from './music_layers.js';
import music_step from './music_step.js';
import note_hertz from './note_hertz.js';
import tune from './tune.js';
import waves from '../waves/waves.js';
import { test } from 'node:test';

const BUILDING = {is_on: false, warmth: 0, is_wrong: false};
const COLD = {is_on: true, warmth: 0, is_wrong: false};
const WARM = {is_on: true, warmth: 1, is_wrong: false};
const WRONG = {is_on: true, warmth: 0.8, is_wrong: true};
const BEATS = tune.length*4;
const COPPER_NOTES = 'fgacd';

test('a note has the pitch of its name', function () {
    assert.equal(note_hertz('a4'), 440);
    assert.equal(note_hertz('a3'), 220);
    assert.ok(Math.abs(note_hertz('c4') - 261.63) < 0.01);
    assert.ok(Math.abs(note_hertz('bb3') - 233.08) < 0.01);
});

test('every bar of the tune is whole: a bass, a chord from low to high, eight steps of the song', function () {
    assert.equal(tune.length % 8, 0);
    for (const {bass, chord, song} of tune) {
        const pitches = chord.split(' ').map(note_hertz);
        assert.equal(pitches.length, 4);
        assert.deepEqual(pitches, pitches.toSorted((v, vv) => v - vv));
        assert.ok(note_hertz(bass) < pitches[0]);
        assert.equal(song.split(' ').length, 8);
    }
});

test('the song never rubs against what still rings', function () {
    for (const {chord, song} of tune) {
        const letters = chord.split(' ').map(v => v.slice(0, -1));
        for (const note of song.split(' ').filter(v => v !== '.')) {
            const letter = note.slice(0, -1);
            assert.ok(COPPER_NOTES.includes(letter) || letters.includes(letter), `${note} over ${chord}`);
        }
    }
});

test('the band plays only waves there are, within their beat and not far from their own pitch', function () {
    for (let i = 0; i < BEATS; ++i) {
        for (const {wave, at, level, pitch} of music_beat(i, music_layers(WARM), false)) {
            assert.ok(waves[wave], wave);
            assert.ok((at >= 0) && (at < 1));
            assert.ok((level > 0) && (level < 0.6), `${wave} ${level}`);
            assert.ok((pitch > 0.3) && (pitch < 5), `${wave} ${pitch}`);
        }
    }
});

test('the band grows with the warmth of the house, and falls silent but for the low ones when something is wrong', function () {
    const [building, cold, warm, wrong] = [BUILDING, COLD, WARM, WRONG].map(strokes_of);
    assert.ok(building.length < warm.length*0.6);
    assert.ok(cold.length < warm.length*0.8);
    assert.deepEqual(names_of(warm), ['clank', 'copper', 'low_tube', 'organ', 'thump', 'tick', 'tube']);
    assert.deepEqual(names_of(wrong), ['low_tube', 'organ', 'tube']);
});

test('while a house is built the song opens the tune, and every phrase of it is heard in two rounds', function () {
    const sung_by_bar = Array.from({length: tune.length*2}, function (_, bar) {
        return [0, 1, 2, 3].some(v => music_beat(bar*4 + v, music_layers(BUILDING), true).some(vv => vv.wave === 'copper'));
    });
    assert.equal(sung_by_bar[0], true);
    for (let i = 0, end = tune.length; i < end; ++i) {
        assert.equal(sung_by_bar[i] !== sung_by_bar[i + end], true, `bar ${i}`);
    }
});

test('the tune goes on by its own clock, a little ahead of what is heard, and leaves out what it has missed', function () {
    const mixer = make_mixer_stub();
    const music = {beat: 0, next: 0, layers: null};
    for (let i = 0; i < 600; ++i) {
        mixer.ctx.currentTime = i/60;
        music_step(music, mixer, WARM, 1/60);
    }
    assert.equal(music.beat, Math.ceil(10.3*88/60));
    assert.ok(mixer.starts.every(v => v.at >= v.now));
    mixer.ctx.currentTime = 100;
    music_step(music, mixer, WARM, 1/60);
    assert.equal(music.beat, Math.ceil(10.3*88/60) + 1);
    assert.ok(music.next > 100);
});

function strokes_of(mood)
{
    return Array.from({length: BEATS}, (_, i) => music_beat(i, music_layers(mood), !mood.is_on)).flat();
}

function names_of(strokes)
{
    return Array.from(new Set(strokes.map(v => v.wave))).sort();
}

// A mixer that plays nothing and writes down when each stroke was to start.
function make_mixer_stub()
{
    const starts = [];
    const ctx = {currentTime: 0, createBufferSource: make_node, createGain: make_node, createStereoPanner: make_node, createBiquadFilter: make_node};
    return {ctx, starts, tune: null, buffer_by_wave: Object.fromEntries(Object.keys(waves).map(v => [v, {duration: 1}]))};

    function make_node() {
        const param = {setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, setTargetAtTime: () => {}};
        return {
            playbackRate: {}, gain: param, pan: {}, frequency: {},
            connect: v => v,
            start: v => starts.push({at: v, now: ctx.currentTime}),
            stop: () => {},
        };
    }
}
