import loop_filter from './loop_filter.js';
import loop_finish from './loop_finish.js';
import make_noise from './make_noise.js';
import make_random from '../../helpers/make_random.js';
import make_ring from './make_ring.js';

const SECONDS = 2;
const BREATH = 0.05;
const LEVELS = [1, 0.42, 0.2, 0.12, 0.05, 0.03];

// An organ pipe that is blown: its tones are whole multiples of one, and
// some of the breath is heard. A second pipe sounds along, half a turn a
// second away, so that the two float. Every tone makes whole turns in the
// loop, which has no seam then: the pitch has to be a multiple of 0.5.
function make_organ_pipe(hertz)
{
    const tones = [];
    for (let i = 0, end = LEVELS.length; i < end; ++i) {
        const tone = hertz*(i + 1);
        tones.push([tone, LEVELS[i], Infinity], [tone + 0.5, LEVELS[i]*0.7, Infinity]);
    }
    const out = make_ring(SECONDS, 0, tones);
    const breath = loop_filter(make_noise(SECONDS, make_random(3)), 3, () => hertz*3);
    for (let i = 0, end = out.length; i < end; ++i) {
        out[i] += breath[i]*BREATH;
    }
    loop_finish(out);
    return out;
}

export default make_organ_pipe;
