import wave_rate from './wave_rate.js';

const TUNE_EVERY = 64;
const RUN_UP_SECONDS = 0.25;

// Lets through what lies round a pitch, `hertz_at(share)` for each place of
// the loop, the narrower the higher `q`. It takes a run-up over the end of
// the loop, and so begins as if it had gone round already: there is no seam.
function loop_filter(wave, q, hertz_at)
{
    const n = wave.length;
    const out = new Float32Array(n);
    let low = 0;
    let band = 0;
    let g = 0;

    for (let i = -Math.round(RUN_UP_SECONDS*wave_rate); i < n; ++i) {
        const k = (i < 0) ? i + n : i;
        if (i % TUNE_EVERY === 0) {
            g = Math.tan(Math.PI*hertz_at(k/n)/wave_rate);
        }
        const high = (wave[k] - (1/q + g)*band - low)/(1 + g*(g + 1/q));
        const middle = band + g*high;
        low += 2*g*middle;
        band = middle + g*high;
        out[k] = middle/q;
    }
    return out;
}

export default loop_filter;
