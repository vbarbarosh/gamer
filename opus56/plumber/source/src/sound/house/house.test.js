import angry_street from '../../jobs/angry_street.js';
import assert from 'node:assert/strict';
import effects from '../effects.js';
import game_job_open from '../../game/game_job_open.js';
import game_power_set from '../../game/game_power_set.js';
import game_run from '../../game/game_run.js';
import house_levels from './house_levels.js';
import house_news from './house_news.js';
import house_voices from './house_voices.js';
import jobs from '../../jobs/jobs.js';
import make_game from '../../game/make_game.js';
import make_voice from './make_voice.js';
import music_mood from '../music/music_mood.js';
import plan_from_job from '../../jobs/plan_from_job.js';
import warm_room from '../../jobs/warm_room.js';
import waves from '../waves/waves.js';
import whole_house from '../../jobs/whole_house.js';
import { test } from 'node:test';

const FRAME = 1/20;

test('round a house that is off there is only the wind, and it drops as the rooms warm up', function () {
    const game = game_open(warm_room, true);
    const before = house_levels(game);
    assert.deepEqual(Object.keys(before), ['wind']);
    game_power_set(game, true);
    house_play(game, 60);
    assert.equal(music_mood(game).warmth, 1);
    assert.ok(house_levels(game).wind.level < before.wind.level/2);
});

test('the pipes fill with a gurgle that climbs, and a knock ends it', function () {
    const game = game_open(warm_room, true);
    game_power_set(game, true);
    const {levels, news} = house_play(game, 20);
    const pitches = levels.map(v => v.filling).filter(Boolean).map(v => v.pitch);
    assert.ok(pitches.length > 20);
    assert.ok(pitches.at(-1) > pitches[0] + 0.3);
    assert.equal(levels.at(-1).filling, undefined);
    assert.equal(news.filter(v => v.name === 'knock').length, 1);
});

test('a boiler is heard as it is lit and while it burns, and its pump hums', function () {
    const game = game_open(warm_room, true);
    game_power_set(game, true);
    const {levels, news} = house_play(game, 20);
    assert.ok(news.some(v => v.name === 'light_gas'));
    assert.ok(levels.at(-1).gas_fire.level > 0.2);
    assert.ok(levels.at(-1).pump.level > 0.5);
});

test('water that pours out is heard from where it does, and the music hears it too', function () {
    const game = game_open(warm_room, true);
    const radiator = game.plan.parts.find(v => v.kind === 'radiator');
    game_job_open(game, warm_room, {...game.plan, parts: game.plan.parts.filter(v => v !== radiator)});
    game_power_set(game, true);
    const {levels} = house_play(game, 20);
    const {leak, jet} = levels.at(-1);
    assert.ok(leak.level > 0.1);
    assert.ok(Math.abs(leak.x - radiator.x) < 8, `${leak.x} and ${radiator.x}`);
    assert.equal(jet.x, leak.x);
    assert.equal(music_mood(game).is_wrong, true);
});

test('a hose that bursts is heard once', function () {
    const game = game_open(angry_street, false);
    game_power_set(game, true);
    const {news} = house_play(game, 30);
    const bursts = news.filter(v => v.name === 'burst');
    assert.ok(bursts.length > 0);
    assert.equal(new Set(bursts.map(v => v.x)).size, bursts.length);
});

test('each goal rings as it is met, the last one leaves it to the end of the job', function () {
    const game = game_open(whole_house, true);
    game_power_set(game, true);
    const {news} = house_play(game, 200);
    const rings = news.filter(v => v.name === 'goal').map(v => v.count);
    const lost = news.filter(v => v.name === 'goal_lost').length;
    assert.equal(game.progress.is_done, true);
    assert.equal(rings.length - lost, whole_house.goals.length - 1);
    assert.equal(Math.max(...rings), whole_house.goals.length - 1);
});

test('nothing is told twice, and a house turned on anew starts anew', function () {
    const game = game_open(warm_room, true);
    const seen = {};
    game_power_set(game, true);
    const first = house_play(game, 10, seen).news;
    assert.deepEqual(house_news(seen, game), []);
    game_power_set(game, true);
    assert.deepEqual(house_play(game, 10, seen).news.map(v => v.name), first.map(v => v.name));
});

test('a voice is plugged into the mixer only while it is heard', function () {
    const ctx = {currentTime: 0, createBufferSource: make_node, createBiquadFilter: make_node, createGain: make_node, createStereoPanner: make_node};
    const mixer = {ctx, sounds: {}, buffer_by_wave: {}};
    let plugs = 0;

    const voice_set = make_voice(mixer, house_voices.tap);
    const plugs_by_second = [0, 0.7, 0.7, 0, 0, 0, 0.2].map(function (level, i) {
        ctx.currentTime = i;
        voice_set(level, 1, 0);
        return plugs;
    });
    assert.deepEqual(plugs_by_second, [0, 1, 1, 0, 0, 0, 1]);

    function make_node() {
        const param = {value: 0, setTargetAtTime: () => {}};
        return {
            gain: param, pan: param, frequency: param, playbackRate: param,
            start: () => {},
            connect: function (to) {
                plugs += (to === mixer.sounds) ? 1 : 0;
                return to;
            },
            disconnect: function () {
                plugs -= 1;
            },
        };
    }
});

for (const job of jobs.filter(v => !v.is_free)) {
    test(`${job.title}: all that is heard has a voice or an effect, none too loud, and seldom more than a few at a time`, function () {
        const game = game_open(job, true);
        game_power_set(game, true);
        const {levels, news} = house_play(game, 60);
        for (const level_by_voice of levels) {
            for (const [name, {level, pitch = 1}] of Object.entries(level_by_voice)) {
                assert.ok(house_voices[name], name);
                assert.ok((level >= 0) && (level <= 1), `${name} ${level}`);
                assert.ok((pitch > 0.1) && (pitch < 3), `${name} ${pitch}`);
            }
        }
        for (const item of news) {
            assert.ok(effects[item.name](item).every(v => waves[v.wave]), item.name);
        }
        assert.ok(news.length < 60*4, `${news.length} in a minute`);
    });
}

function game_open(job, is_solved)
{
    const out = make_game({plan_by_job: {}, stars_by_job: {}});
    game_job_open(out, job, plan_from_job(job, is_solved));
    return out;
}

// Lets the house run, and gathers what is heard of it on the way.
function house_play(game, seconds, seen = {})
{
    const levels = [];
    const news = [];
    house_news(seen, game);
    for (let i = 0, end = Math.round(seconds/FRAME); i < end; ++i) {
        game_run(game, FRAME);
        levels.push(house_levels(game));
        news.push(...house_news(seen, game));
    }
    return {levels, news};
}
