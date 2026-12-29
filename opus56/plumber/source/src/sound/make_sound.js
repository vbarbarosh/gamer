const VOLUME = 1;
const NOISE_SECONDS = 2;
const NOTES = {c4: 261.6, e4: 329.6, g4: 392, c5: 523.3, e5: 659.3, g5: 784, c6: 1046.5};

// All the sounds of the game, made on the spot: the clinks and clicks of
// the work, and the hum, the hiss and the splash of a running house. A
// browser lets a page sound only after the first click: `wake` is for that.
function make_sound(is_muted)
{
    const state = {ctx: null, master: null, noise: null, voices: {}, is_muted};
    return {
        wake: () => sound_wake(state),
        mute_set: v => sound_mute(state, v),
        rest_set: v => sound_rest(state, v),
        play: v => sound_play(state, v),
        step: v => sound_step(state, v),
    };
}

function sound_wake(state)
{
    const Context = window.AudioContext || window.webkitAudioContext;
    if (state.ctx || !Context) {
        return;
    }
    const ctx = new Context();
    const noise = ctx.createBuffer(1, ctx.sampleRate*NOISE_SECONDS, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0, end = samples.length; i < end; ++i) {
        samples[i] = Math.random()*2 - 1;
    }
    const master = ctx.createGain();
    master.gain.value = state.is_muted ? 0 : VOLUME;
    master.connect(ctx.destination);
    Object.assign(state, {ctx, noise, master});
    state.voices = {
        water: noise_voice(state, 'bandpass', 1100, 0.7),
        leak: noise_voice(state, 'highpass', 2600, 0.5),
        fire: noise_voice(state, 'lowpass', 170, 0.8),
        pump: hum_voice(state, 58),
    };
}

function sound_mute(state, is_muted)
{
    state.is_muted = is_muted;
    if (state.ctx) {
        state.master.gain.setTargetAtTime(is_muted ? 0 : VOLUME, state.ctx.currentTime, 0.04);
    }
}

// A page nobody looks at stands still, and has to be silent too.
function sound_rest(state, is_resting)
{
    if (state.ctx) {
        state.ctx[is_resting ? 'suspend' : 'resume']();
    }
}

function noise_voice(state, type, frequency, q)
{
    const {ctx, noise, master} = state;
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = noise;
    source.loop = true;
    Object.assign(filter, {type});
    filter.frequency.value = frequency;
    filter.Q.value = q;
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(master);
    source.start();
    return gain;
}

function hum_voice(state, frequency)
{
    const {ctx, master} = state;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(master);
    for (const [k, share] of [[1, 1], [2, 0.5], [3, 0.12]]) {
        const tone = ctx.createOscillator();
        const part = ctx.createGain();
        tone.frequency.value = frequency*k;
        part.gain.value = share;
        tone.connect(part).connect(gain);
        tone.start();
    }
    return gain;
}

// The running house: as loud as its water runs, its fire burns.
function sound_step(state, game)
{
    if (!state.ctx) {
        return;
    }
    const {sim} = game;
    const is_heard = sim.is_on && (game.screen === 'job');
    let tap = 0;
    let leak = 0;
    let fire = 0;
    let pump = 0;

    for (const outlet of is_heard ? sim.net.outlets : []) {
        if (outlet.kind === 'fixture') {
            tap += outlet.flow;
        }
        else {
            leak += outlet.flow;
        }
    }
    for (const run of is_heard ? sim.net.runs : []) {
        const power = run.part ? sim.state_by_uid[run.part.uid].power : 0;
        fire += ((run.kind === 'boiler') || (run.kind === 'wood_boiler') || (run.kind === 'water_heater')) ? power : 0;
        pump += ((run.kind === 'pump') && (Math.abs(run.flow) > 0.001)) ? 1 : 0;
    }
    const levels = {water: Math.min(0.14, tap*0.5), leak: Math.min(0.24, leak*0.75), fire: Math.min(0.26, fire*0.018), pump: Math.min(0.03, pump*0.021)};
    for (const [name, voice] of Object.entries(state.voices)) {
        voice.gain.setTargetAtTime(levels[name], state.ctx.currentTime, 0.12);
    }
}

function sound_play(state, name)
{
    if (!state.ctx || state.is_muted) {
        return;
    }
    switch (name) {
    case 'click':
        tone_play(state, {from: 1500, to: 1100, type: 'triangle', seconds: 0.04, level: 0.1});
        break;
    case 'lever':
        tone_play(state, {from: 900, to: 500, type: 'square', seconds: 0.03, level: 0.09});
        tone_play(state, {from: 1300, to: 700, type: 'square', seconds: 0.03, level: 0.09, wait: 0.07});
        break;
    case 'pipe':
        clink_play(state, 1320, 0.09, 0);
        break;
    case 'place':
        tone_play(state, {from: 190, to: 90, type: 'sine', seconds: 0.14, level: 0.3});
        clink_play(state, 980, 0.05, 0.02);
        break;
    case 'remove':
        tone_play(state, {from: 620, to: 240, type: 'triangle', seconds: 0.12, level: 0.14});
        break;
    case 'no':
        tone_play(state, {from: 196, to: 190, type: 'triangle', seconds: 0.1, level: 0.2});
        tone_play(state, {from: 156, to: 150, type: 'triangle', seconds: 0.14, level: 0.2, wait: 0.1});
        break;
    case 'hiss':
        noise_play(state, {frequency: 3800, seconds: 1.3, level: 0.2});
        break;
    case 'turn_on':
        noise_play(state, {frequency: 900, seconds: 0.9, level: 0.13});
        [NOTES.c4, NOTES.e4, NOTES.g4].map((v, i) => tone_play(state, {from: v, to: v, type: 'triangle', seconds: 0.45, level: 0.13, wait: i*0.09}));
        break;
    case 'turn_off':
        [NOTES.g4, NOTES.e4, NOTES.c4].map((v, i) => tone_play(state, {from: v, to: v, type: 'triangle', seconds: 0.3, level: 0.12, wait: i*0.08}));
        break;
    case 'done':
        [NOTES.c5, NOTES.e5, NOTES.g5, NOTES.c6].map((v, i) => tone_play(state, {from: v, to: v, type: 'triangle', seconds: 0.8, level: 0.19, wait: i*0.13}));
        clink_play(state, 2093, 0.05, 0.52);
        break;
    default:
        throw new Error(`No such sound: ${name}`);
    }
}

function tone_play(state, {from, to, type, seconds, level, wait})
{
    const {ctx, master} = state;
    const start = ctx.currentTime + (wait || 0);
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    tone.type = type;
    tone.frequency.setValueAtTime(from, start);
    tone.frequency.exponentialRampToValueAtTime(to, start + seconds);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(level, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    tone.connect(gain).connect(master);
    tone.start(start);
    tone.stop(start + seconds + 0.02);
}

// Two pieces of metal that touch: tones that belong to no chord.
function clink_play(state, frequency, level, wait)
{
    for (const [k, seconds] of [[1, 0.28], [1.64, 0.2], [2.51, 0.12]]) {
        tone_play(state, {from: frequency*k, to: frequency*k*0.995, type: 'sine', seconds, level, wait});
    }
}

function noise_play(state, {frequency, seconds, level})
{
    const {ctx, noise, master} = state;
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    gain.gain.setValueAtTime(level, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
    source.connect(filter).connect(gain).connect(master);
    source.start();
    source.stop(ctx.currentTime + seconds);
}

export default make_sound;
