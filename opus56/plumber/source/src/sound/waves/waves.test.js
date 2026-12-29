import assert from 'node:assert/strict';
import make_echo from './make_echo.js';
import wave_rate from './wave_rate.js';
import waves from './waves.js';
import { test } from 'node:test';

const data_by_wave = Object.fromEntries(Object.keys(waves).map(v => [v, waves[v].make()]));
const LOOPS = Object.keys(waves).filter(v => waves[v].is_loop);
const STROKES = Object.keys(waves).filter(v => !waves[v].is_loop);

test('every wave can be heard, and none has a hole in it', function () {
    for (const [name, wave] of Object.entries(data_by_wave)) {
        assert.ok(wave.every(Number.isFinite), name);
        assert.ok(loudness_of(wave) > 0.05, name);
    }
});

test('a stroke is as loud as it can be, begins at once and ends in silence', function () {
    for (const name of STROKES) {
        const wave = data_by_wave[name];
        assert.ok(Math.abs(top_of(wave) - 1) < 0.001, name);
        assert.ok(top_of(wave.subarray(0, wave_rate*0.12)) > 0.4, name);
        assert.ok(top_of(wave.subarray(-20)) < 0.001, name);
    }
});

test('the end of a loop runs into its beginning', function () {
    for (const name of LOOPS) {
        const wave = data_by_wave[name];
        const seam = Math.abs(wave[0] - wave.at(-1));
        let steepest = 0;

        for (let i = 1, end = wave.length; i < end; ++i) {
            steepest = Math.max(steepest, Math.abs(wave[i] - wave[i - 1]));
        }
        assert.ok(seam <= steepest, `${name}: ${seam} at the seam, ${steepest} at most elsewhere`);
    }
});

test('what is played as a note has the pitch it is said to have', function () {
    for (const name of Object.keys(waves).filter(v => waves[v].hertz)) {
        const {hertz} = waves[name];
        const own = tone_of(data_by_wave[name], hertz);
        for (const other of [0.944, 0.972, 1.029, 1.059]) {
            assert.ok(own > 2*tone_of(data_by_wave[name], hertz*other), `${name} at ${hertz*other}`);
        }
    }
});

test('a sound is the same each time it is made', function () {
    assert.deepEqual(waves.stream.make(), data_by_wave.stream);
});

test('an echo dies away, and each ear has its own', function () {
    const [left, right] = [make_echo(37, 48000), make_echo(41, 48000)];
    assert.ok(loudness_of(left.subarray(0, 4800)) > 20*loudness_of(left.subarray(-4800)));
    assert.notDeepEqual(left, right);
});

function loudness_of(wave)
{
    return Math.sqrt(wave.reduce((sum, v) => sum + v*v, 0)/wave.length);
}

function top_of(wave)
{
    return wave.reduce((most, v) => Math.max(most, Math.abs(v)), 0);
}

// How much of this pitch there is in the first second of a wave.
function tone_of(wave, hertz)
{
    let x = 0;
    let y = 0;

    for (let i = 0, end = Math.min(wave_rate, wave.length); i < end; ++i) {
        const turn = 2*Math.PI*hertz*i/wave_rate;
        x += wave[i]*Math.cos(turn);
        y += wave[i]*Math.sin(turn);
    }
    return Math.hypot(x, y);
}
