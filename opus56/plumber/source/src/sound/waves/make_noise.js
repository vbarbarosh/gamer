import wave_rate from './wave_rate.js';

// Plain noise, all pitches at once; `random` gives its numbers, 0 to 1.
function make_noise(seconds, random)
{
    const out = new Float32Array(Math.round(seconds*wave_rate));
    for (let i = 0, end = out.length; i < end; ++i) {
        out[i] = random()*2 - 1;
    }
    return out;
}

export default make_noise;
