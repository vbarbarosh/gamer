import make_ring from './make_ring.js';
import wave_finish from './wave_finish.js';

const SECONDS = 0.09;
const SOFT_SECONDS = 0.0004;
const TONES = [
    [2350, 0.5, 0.05],
    [3710, 1, 0.045],
    [5480, 0.7, 0.03],
    [7900, 0.4, 0.02],
];

// A radiator that ticks as it gets warm, one tooth of a ratchet, the click
// of a switch: small metal, soon silent.
function make_tick()
{
    const out = make_ring(SECONDS, SOFT_SECONDS, TONES);
    wave_finish(out);
    return out;
}

export default make_tick;
