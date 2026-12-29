import waves from '../waves/waves.js';

const SILENCE = 0.0001;

// Plays a wave once into `to`, a part of the mixer. `at` is in seconds of its
// clock; `pitch` is how many times as fast as it was made, and so how much
// higher; `side` goes from -1, the left, to 1. A loop sounds for `seconds`,
// and takes `swell` seconds to come and `fade` to go. `dull` takes away what
// lies above that pitch.
function stroke_play(mixer, to, {wave, at, level, pitch = 1, side = 0, seconds = 0, swell = 0.01, fade = 0.1, dull = 0})
{
    const {ctx} = mixer;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    const pan = ctx.createStereoPanner();
    source.buffer = mixer.buffer_by_wave[wave];
    source.playbackRate.value = pitch;
    gain.gain.value = level;
    pan.pan.value = side;
    gain.connect(pan).connect(to);
    if (dull > 0) {
        const filter = ctx.createBiquadFilter();
        filter.frequency.value = dull;
        source.connect(filter).connect(gain);
    }
    else {
        source.connect(gain);
    }
    if (!waves[wave].is_loop) {
        source.start(at);
        return;
    }
    source.loop = true;
    gain.gain.setValueAtTime(SILENCE, at);
    gain.gain.linearRampToValueAtTime(level, at + swell);
    gain.gain.setTargetAtTime(0, at + seconds, fade/3);
    source.start(at, (at*0.37) % source.buffer.duration);
    source.stop(at + seconds + fade*2);
}

export default stroke_play;
