import make_echo from '../waves/make_echo.js';
import wave_rate from '../waves/wave_rate.js';

const VOLUME = 0.8;
const MUSIC_VOLUME = 0.64;
const MUSIC_ECHO = 0.4;
const SOUNDS_ECHO = 0.16;
const ECHO_LOW_CUT = 280;
const LOUDEST_DB = -9;

// The way of every sound out of the game. Music and sounds have a switch
// each, `music` and `sounds`; `tune` is what is written in the notes, and
// goes through the muffler, which can put it behind a wall. All of it leaves
// something in the room, whose walls give it back, and none of it gets too
// loud together. `data_by_wave` are the sounds ready made.
function make_mixer(ctx, data_by_wave)
{
    const out = {
        ctx, buffer_by_wave: {},
        tune: ctx.createGain(), muffler: ctx.createBiquadFilter(), music: ctx.createGain(), sounds: ctx.createGain(),
    };
    for (const name of Object.keys(data_by_wave)) {
        out.buffer_by_wave[name] = buffer_from_channels([data_by_wave[name]], wave_rate);
    }
    const limiter = ctx.createDynamicsCompressor();
    const volume = ctx.createGain();
    limiter.threshold.value = LOUDEST_DB;
    limiter.knee.value = 6;
    limiter.ratio.value = 14;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.2;
    volume.gain.value = VOLUME;
    limiter.connect(volume).connect(ctx.destination);

    const echo = ctx.createConvolver();
    const low_cut = ctx.createBiquadFilter();
    echo.buffer = buffer_from_channels([make_echo(37, ctx.sampleRate), make_echo(41, ctx.sampleRate)], ctx.sampleRate);
    low_cut.type = 'highpass';
    low_cut.frequency.value = ECHO_LOW_CUT;
    low_cut.connect(echo).connect(limiter);

    const band = ctx.createGain();
    band.gain.value = MUSIC_VOLUME;
    out.tune.connect(out.muffler).connect(band).connect(out.music);
    for (const [from, share] of [[out.music, MUSIC_ECHO], [out.sounds, SOUNDS_ECHO]]) {
        const sent = ctx.createGain();
        sent.gain.value = share;
        from.connect(limiter);
        from.connect(sent).connect(low_cut);
    }
    return out;
}

function buffer_from_channels(channels, rate)
{
    const out = new AudioBuffer({length: channels[0].length, numberOfChannels: channels.length, sampleRate: rate});
    for (let i = 0, end = channels.length; i < end; ++i) {
        out.copyToChannel(channels[i], i);
    }
    return out;
}

export default make_mixer;
