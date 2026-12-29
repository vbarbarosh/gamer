import loop_filter from './loop_filter.js';
import loop_finish from './loop_finish.js';
import make_noise from './make_noise.js';
import make_random from '../../helpers/make_random.js';

const SECONDS = 6;
const LEVEL_EVERY = 64;

// The winter wind round the house: it rises and falls in no hurry, and
// whistles a little in the chimney when it is strong.
function make_wind()
{
    const noise = make_noise(SECONDS, make_random(23));
    const out = loop_filter(noise, 1.1, v => 230 + 210*wind_strength(v));
    const whistle = loop_filter(noise, 26, v => 560 + 260*wind_strength(v));
    let strength = 0;

    for (let i = 0, end = out.length; i < end; ++i) {
        if (i % LEVEL_EVERY === 0) {
            strength = wind_strength(i/end);
        }
        out[i] = out[i]*(0.35 + strength) + 0.7*whistle[i]*strength**3;
    }
    loop_finish(out);
    return out;
}

function wind_strength(share)
{
    const turn = 2*Math.PI*share;
    return 0.5 + 0.25*Math.sin(turn) + 0.15*Math.sin(3*turn + 1.3) + 0.1*Math.sin(7*turn + 4);
}

export default make_wind;
