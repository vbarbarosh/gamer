import make_random from '../../helpers/make_random.js';
import wave_finish from './wave_finish.js';
import wave_rate from './wave_rate.js';

const SECONDS = 0.4;
const HIGH = 150;
const LOW = 62;
const FALL_SECONDS = 0.035;
const FADE_SECONDS = 0.075;
const DUST = 0.8;
const DUST_DULL = 0.08;
const DUST_SECONDS = 0.02;

// Something heavy set down: the floor gives a low tone that falls, and there
// is some rattle at the start.
function make_thump()
{
    const out = new Float32Array(Math.round(SECONDS*wave_rate));
    const random = make_random(5);
    let turns = 0;
    let dust = 0;

    for (let i = 0, end = out.length; i < end; ++i) {
        const t = i/wave_rate;
        turns += (LOW + (HIGH - LOW)*Math.exp(-t/FALL_SECONDS))/wave_rate;
        dust += (random()*2 - 1 - dust)*DUST_DULL;
        out[i] = Math.sin(2*Math.PI*turns)*Math.exp(-t/FADE_SECONDS) + DUST*dust*Math.exp(-t/DUST_SECONDS);
    }
    wave_finish(out);
    return out;
}

export default make_thump;
