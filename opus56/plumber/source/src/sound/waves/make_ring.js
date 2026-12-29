import wave_rate from './wave_rate.js';

// Several tones that begin at once, and each dies away in its own time. A
// tone is its pitch, its loudness, and the seconds after which it is all but
// gone: `Infinity` for one that stays. `soft` seconds take the edge off the
// start.
function make_ring(seconds, soft, tones)
{
    const out = new Float32Array(Math.round(seconds*wave_rate));
    for (const [hertz, level, fade] of tones) {
        const keep = 0.001**(1/(fade*wave_rate));
        const turn = 2*Math.PI*hertz/wave_rate;
        const again = 2*keep*Math.cos(turn);
        let last = 0;
        let now = level*keep*Math.sin(turn);

        for (let i = 1, end = out.length; i < end; ++i) {
            const next = again*now - keep*keep*last;
            out[i] += now;
            last = now;
            now = next;
        }
    }
    for (let i = 0, end = Math.round(soft*wave_rate); i < end; ++i) {
        out[i] *= i/end;
    }
    return out;
}

export default make_ring;
