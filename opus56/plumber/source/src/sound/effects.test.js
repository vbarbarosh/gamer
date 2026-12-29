import assert from 'node:assert/strict';
import effects from './effects.js';
import waves from './waves/waves.js';
import { test } from 'node:test';

const ABOUT = {cells: 6, size: 1, weight: 0.5, turn: 3, count: 2, stars: 3};

test('every effect is made of waves there are, begins at once and is not too loud', function () {
    for (const [name, make] of Object.entries(effects)) {
        const strokes = make(ABOUT);
        assert.equal(Math.min(...strokes.map(v => v.at)), 0, name);
        for (const {wave, level, pitch = 1, seconds = 0} of strokes) {
            assert.ok(waves[wave], `${name}: ${wave}`);
            assert.ok((level > 0) && (level <= 1), `${name}: ${level}`);
            assert.ok((pitch > 0.3) && (pitch < 4), `${name}: ${pitch}`);
            assert.equal(seconds > 0, Boolean(waves[wave].is_loop), `${name}: ${wave}`);
        }
    }
});

test('a longer pipe sounds lower, and so does a thicker one', function () {
    const pitches = [[1, 0], [4, 0], [12, 0], [30, 0], [30, 2], [400, 2]].map(v => copper_pitch(effects.pipe({cells: v[0], size: v[1]})));
    assert.deepEqual(pitches, pitches.toSorted((v, vv) => vv - v));
    assert.ok(copper_pitch(effects.pipe({cells: 6, size: 2})) < copper_pitch(effects.pipe({cells: 6, size: 0})));
});

test('a heavier part comes down louder and lower', function () {
    const [light, heavy] = [0.1, 1].map(v => effects.place({weight: v}).find(vv => vv.wave === 'thump'));
    assert.ok(heavy.level > light.level*2);
    assert.ok(heavy.pitch < light.pitch);
});

test('goals ring higher one after another, and a job done has a bell for each star', function () {
    const pitches = [1, 2, 3, 4, 5, 6].map(v => effects.goal({count: v}).at(-1).pitch);
    assert.deepEqual(pitches, pitches.toSorted((v, vv) => v - vv));
    assert.equal(new Set(pitches).size, 6);
    assert.ok(effects.goal({count: 60}).every(v => v.pitch > 0));
    const [one, three] = [1, 3].map(v => effects.done({stars: v}).length);
    assert.equal(three - one, 2);
});

function copper_pitch(strokes)
{
    return strokes.find(v => v.wave === 'copper').pitch;
}
