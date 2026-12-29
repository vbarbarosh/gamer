import wave_finish from './wave_finish.js';
import wave_rate from './wave_rate.js';

const SECONDS = 0.2;
const LOW = 880;
const RISE = 420;
const CATCHES = 34;

// The stem of an old valve: it sticks and slips many times in a turn, so
// its high tone trembles as it climbs and falls again.
function make_squeak()
{
    const out = new Float32Array(Math.round(SECONDS*wave_rate));
    let turns = 0;

    for (let i = 0, end = out.length; i < end; ++i) {
        const share = i/end;
        const arc = Math.sin(Math.PI*share);
        turns += (LOW + RISE*arc)/wave_rate;
        const slip = 0.55 + 0.45*Math.cos(2*Math.PI*CATCHES*i/wave_rate);
        out[i] = arc*slip*(Math.sin(2*Math.PI*turns) + 0.45*Math.sin(4*Math.PI*turns) + 0.25*Math.sin(6*Math.PI*turns));
    }
    wave_finish(out);
    return out;
}

export default make_squeak;
