import make_ring from './make_ring.js';
import wave_finish from './wave_finish.js';

const SECONDS = 2.4;
const SOFT_SECONDS = 0.0015;
const APART = 0.0008;
const TONES = [
    [1, 1, 2.6],
    [2.757, 0.26, 0.8],
    [5.404, 0.09, 0.3],
    [8.933, 0.035, 0.12],
];

// A copper pipe that hangs free and is struck. Its tones are those of a rod
// with both ends free, far from the octaves of a string. Each is there
// twice, a hair apart, for no pipe is quite round: so it shimmers.
function make_copper_pipe(hertz)
{
    const tones = [];
    for (const [k, level, fade] of TONES) {
        tones.push([hertz*k*(1 - APART), level, fade], [hertz*k*(1 + APART), level*0.8, fade]);
    }
    const out = make_ring(SECONDS, SOFT_SECONDS, tones);
    wave_finish(out);
    return out;
}

export default make_copper_pipe;
