import make_random from '../../helpers/make_random.js';
import wave_finish from './wave_finish.js';
import wave_rate from './wave_rate.js';

const SECONDS = 1.1;
const BEND = 0.045;
const BEND_SECONDS = 0.016;
const SLAP = 0.55;
const SLAP_SECONDS = 0.006;
const SLAP_DULL = 0.2;
const LEVELS = [1, 0.36, 0.17, 0.08, 0.04];
const FADES = [1, 0.55, 0.33, 0.2, 0.13];

// A plastic tube slapped on its open end: the air in it sounds, with the
// octaves and fifths of an organ pipe, starts a little too high and is soon
// gone. The slap itself is a short dull noise.
function make_plastic_tube(hertz)
{
    const out = new Float32Array(Math.round(SECONDS*wave_rate));
    const random = make_random(7);
    const levels = LEVELS.slice();
    const keeps = FADES.map(v => 0.001**(1/(v*wave_rate)));
    let angle = 0;
    let slap = 0;

    for (let i = 0, end = out.length; i < end; ++i) {
        const t = i/wave_rate;
        angle += 2*Math.PI*hertz*(1 + BEND*Math.exp(-t/BEND_SECONDS))/wave_rate;
        out[i] = tones_sum(angle, levels);
        for (let j = 0, jj = levels.length; j < jj; ++j) {
            levels[j] *= keeps[j];
        }
        slap += (random()*2 - 1 - slap)*SLAP_DULL;
        out[i] += SLAP*slap*Math.exp(-t/SLAP_SECONDS);
    }
    wave_finish(out);
    return out;
}

// The sine of an angle, of twice the angle and so on, each from the two
// before it.
function tones_sum(angle, levels)
{
    const again = 2*Math.cos(angle);
    let last = 0;
    let now = Math.sin(angle);
    let sum = 0;

    for (const level of levels) {
        const next = again*now - last;
        sum += level*now;
        last = now;
        now = next;
    }
    return sum;
}

export default make_plastic_tube;
