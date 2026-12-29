import clamp from '@vbarbarosh/node-helpers/src/clamp';
import effects from './effects.js';
import house_levels from './house/house_levels.js';
import house_news from './house/house_news.js';
import house_voices from './house/house_voices.js';
import ignore from '@vbarbarosh/node-helpers/src/ignore';
import make_dial from './mixer/make_dial.js';
import make_mixer from './mixer/make_mixer.js';
import make_voice from './house/make_voice.js';
import music_mood from './music/music_mood.js';
import music_step from './music/music_step.js';
import stroke_play from './mixer/stroke_play.js';
import waves from './waves/waves.js';

const SWITCH_SECONDS = 0.08;
const MUFFLER_SECONDS = 0.4;
const DONE_SECONDS = 3.3;
const WIDEST = 0.7;
const OPEN_HERTZ = 5200;
const COLD_HERTZ = 3600;
const WARM_HERTZ = 12000;
const WALL_HERTZ = 480;

// All that is heard in the game, made on the spot: the music, the strokes of
// the work, and the hum, the hiss and the splash of a running house. A
// browser lets a page sound only after the first click or key: `wake` is for
// that, and brings it back when the browser has put it to sleep. The waves
// are made one a frame, from the first frame on, so that nobody waits.
function make_sound({is_muted, is_music_off})
{
    const state = {
        ctx: null, mixer: null, muffler_turn: null, data_by_wave: {}, voice_by_name: {}, seen: {},
        music: {beat: 0, next: 0, layers: null},
        is_muted, is_music_off, is_resting: false,
        stage: null,
    };
    return {
        wake: () => sound_wake(state),
        sounds_set: v => switch_set(state, {is_muted: !v}),
        music_set: v => switch_set(state, {is_music_off: !v}),
        rest_set: v => switch_set(state, {is_resting: v}),
        play: (name, about) => sound_play(state, name, about),
        step: (game, stage, seconds) => sound_step(state, game, stage, seconds),
    };
}

function sound_wake(state)
{
    if (!window.AudioContext) {
        return;
    }
    state.ctx = state.ctx || new window.AudioContext();
    mixer_start(state);
    context_steer(state);
}

function wave_missing(state)
{
    return Object.keys(waves).find(v => !state.data_by_wave[v]);
}

function mixer_start(state)
{
    if (state.mixer || !state.ctx || wave_missing(state)) {
        return;
    }
    state.mixer = make_mixer(state.ctx, state.data_by_wave);
    state.muffler_turn = make_dial(state.mixer.muffler.frequency);
    for (const [name, voice] of Object.entries(house_voices)) {
        state.voice_by_name[name] = make_voice(state.mixer, voice);
    }
    state.mixer.music.gain.value = state.is_music_off ? 0 : 1;
    state.mixer.sounds.gain.value = state.is_muted ? 0 : 1;
}

function switch_set(state, change)
{
    Object.assign(state, change);
    if (state.mixer) {
        const {ctx, music, sounds} = state.mixer;
        music.gain.setTargetAtTime(state.is_music_off ? 0 : 1, ctx.currentTime, SWITCH_SECONDS);
        sounds.gain.setTargetAtTime(state.is_muted ? 0 : 1, ctx.currentTime, SWITCH_SECONDS);
    }
    context_steer(state);
}

// A page nobody looks at stands still, and has to be silent too.
function context_steer(state)
{
    const {ctx, is_resting} = state;
    if (!ctx) {
        return;
    }
    if (is_resting) {
        ctx.suspend().catch(ignore);
    }
    else if (ctx.state !== 'running') {
        ctx.resume().catch(ignore);
    }
}

function sound_step(state, game, stage, seconds)
{
    const news = house_news(state.seen, game);
    const missing = wave_missing(state);
    state.stage = stage;
    if (missing) {
        state.data_by_wave[missing] = waves[missing].make();
    }
    mixer_start(state);
    if (!state.mixer) {
        return;
    }
    if (game.screen === 'job') {
        for (const item of news) {
            sound_play(state, item.name, item);
        }
    }
    voices_step(state, ((game.screen === 'job') && !state.is_muted) ? house_levels(game) : {});
    if (!state.is_music_off) {
        const mood = music_mood(game);
        muffler_step(state, mood);
        music_step(state.music, state.mixer, mood, seconds);
    }
}

function voices_step(state, levels)
{
    for (const [name, voice_set] of Object.entries(state.voice_by_name)) {
        const {level = 0, pitch = 1, x} = levels[name] || {};
        voice_set(level, pitch, side_from_x(state.stage, x));
    }
}

// The music opens up as the house warms, and goes behind a wall while
// something is wrong.
function muffler_step(state, {is_on, warmth, is_wrong})
{
    const on_hertz = is_wrong ? WALL_HERTZ : COLD_HERTZ*(WARM_HERTZ/COLD_HERTZ)**warmth;
    state.muffler_turn(is_on ? on_hertz : OPEN_HERTZ, state.mixer.ctx.currentTime, MUFFLER_SECONDS);
}

// What happens at `x` in the house is heard from its side of the picture.
function side_from_x(stage, x)
{
    if ((x === undefined) || !stage) {
        return 0;
    }
    return clamp(-1, 1, (x - stage.camera.x)*stage.camera.scale/(stage.w/2))*WIDEST;
}

function sound_play(state, name, about = {})
{
    if (!state.mixer || state.is_muted) {
        return;
    }
    const {mixer} = state;
    const {currentTime} = mixer.ctx;
    const side = side_from_x(state.stage, about.x);
    for (const item of effects[name](about)) {
        stroke_play(mixer, mixer.sounds, {side, ...item, at: currentTime + item.at});
    }
    if (name === 'done') {
        tune_pause(state, DONE_SECONDS);
    }
}

// The tune makes way for the sound of a job done, and begins anew after it.
function tune_pause(state, seconds)
{
    const {ctx, tune} = state.mixer;
    const again = ctx.currentTime + seconds;
    tune.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    tune.gain.setTargetAtTime(1, again - 0.05, 0.01);
    Object.assign(state.music, {beat: 0, next: again});
}

export default make_sound;
