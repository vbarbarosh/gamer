import loop_filter from './loop_filter.js';
import loop_finish from './loop_finish.js';
import make_noise from './make_noise.js';
import make_random from '../../helpers/make_random.js';
import wave_rate from './wave_rate.js';

const SECONDS = 5;
const ROAR_HERTZ = 95;
const FLICKERS = 13;
const LEVEL_EVERY = 16;

// A fire: a low roar that flickers, and as many sparks a second as the wood
// gives. Gas has none.
function make_fire(sparks)
{
    const random = make_random(19);
    const out = loop_filter(make_noise(SECONDS, random), 0.5, () => ROAR_HERTZ);
    let level = 1;

    loop_finish(out);
    for (let i = 0, end = out.length; i < end; ++i) {
        if (i % LEVEL_EVERY === 0) {
            const turn = 2*Math.PI*i/end;
            level = 1 + 0.25*Math.sin(turn*FLICKERS) + 0.2*Math.sin(turn*(FLICKERS*2 + 5) + 1);
        }
        out[i] *= level;
    }
    for (let i = 0, end = sparks*SECONDS; i < end; ++i) {
        spark_add(out, random);
    }
    loop_finish(out);
    return out;
}

function spark_add(wave, random)
{
    const start = Math.floor(random()*wave.length);
    const level = 0.3 + 1.7*random()**4;
    const fade = wave_rate*(0.0006 + 0.004*random()**2);
    const dull = 0.25 + 0.6*random();
    let now = 0;

    for (let i = 0, end = Math.round(fade*6); i < end; ++i) {
        now += (random()*2 - 1 - now)*dull;
        wave[(start + i) % wave.length] += level*now*Math.exp(-i/fade);
    }
}

export default make_fire;
