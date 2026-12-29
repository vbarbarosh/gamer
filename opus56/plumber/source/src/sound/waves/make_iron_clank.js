import make_random from '../../helpers/make_random.js';
import make_ring from './make_ring.js';
import wave_finish from './wave_finish.js';
import wave_rate from './wave_rate.js';

const SECONDS = 0.45;
const SOFT_SECONDS = 0.0008;
const TONES = [
    [437, 0.8, 0.26],
    [713, 0.7, 0.34],
    [1190, 0.9, 0.4],
    [1732, 0.5, 0.28],
    [2651, 0.36, 0.18],
    [3890, 0.2, 0.1],
    [5230, 0.1, 0.06],
];
const KNOCK = 0.5;
const KNOCK_SECONDS = 0.003;

// Iron knocked with a wrench: a heavy body with tones that make no chord,
// and the knock itself.
function make_iron_clank()
{
    const out = make_ring(SECONDS, SOFT_SECONDS, TONES);
    const random = make_random(11);
    for (let i = 0, end = Math.round(KNOCK_SECONDS*6*wave_rate); i < end; ++i) {
        out[i] += KNOCK*(random()*2 - 1)*Math.exp(-i/wave_rate/KNOCK_SECONDS);
    }
    wave_finish(out);
    return out;
}

export default make_iron_clank;
