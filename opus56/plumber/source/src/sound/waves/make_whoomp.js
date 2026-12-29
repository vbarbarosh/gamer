import make_random from '../../helpers/make_random.js';
import wave_finish from './wave_finish.js';
import wave_rate from './wave_rate.js';

const SECONDS = 0.9;
const RISE_SECONDS = 0.05;
const FADE_SECONDS = 0.17;
const BRIGHT = 0.16;
const DULL = 0.02;
const BODY_HERTZ = 74;

// Gas that catches fire all at once: a soft blow of air, bright for a moment
// and then dull, over the tone of the chamber it burns in.
function make_whoomp()
{
    const out = new Float32Array(Math.round(SECONDS*wave_rate));
    const random = make_random(13);
    let near = 0;
    let far = 0;

    for (let i = 0, end = out.length; i < end; ++i) {
        const t = i/wave_rate;
        const blow = (1 - Math.exp(-t/RISE_SECONDS))*Math.exp(-t/FADE_SECONDS);
        const dull = DULL + BRIGHT*blow;
        near += (random()*2 - 1 - near)*dull;
        far += (near - far)*dull;
        out[i] = blow*(far*3 + 0.5*Math.sin(2*Math.PI*BODY_HERTZ*t));
    }
    wave_finish(out);
    return out;
}

export default make_whoomp;
