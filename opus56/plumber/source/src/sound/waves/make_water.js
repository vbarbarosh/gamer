import loop_finish from './loop_finish.js';
import make_random from '../../helpers/make_random.js';
import wave_rate from './wave_rate.js';

const LONGEST = 0.25;

// Water sounds because of the bubbles that close in it: each rings once,
// the small ones high and short, the big ones low and long, and its pitch
// climbs as it comes up. `count` a second of them, their pitches spread
// between `low` and `high`, make a drip, a tap or a flood. A bubble that
// runs over the end of the loop goes on at its beginning.
function make_water(seconds, {count, low, high, seed})
{
    const out = new Float32Array(Math.round(seconds*wave_rate));
    const random = make_random(seed);
    for (let i = 0, end = Math.round(count*seconds); i < end; ++i) {
        const start = Math.floor(random()*out.length);
        const hertz = low*(high/low)**random();
        const level = random()**2*Math.sqrt(low/hertz);
        bubble_add(out, start, {hertz, level, climb: 0.02 + 0.1*random()});
    }
    loop_finish(out);
    return out;
}

// The tone is a point that goes round: turned a little further by each step,
// and the step itself turns too, as the pitch climbs.
function bubble_add(wave, start, {hertz, level, climb})
{
    const radius = 3/hertz;
    const fade = 0.13/radius + 0.0072/radius**1.5;
    const keep = Math.exp(-fade/wave_rate);
    const step = 2*Math.PI*hertz/wave_rate;
    const bend = step*climb*fade/wave_rate;
    const bend_x = Math.cos(bend);
    const bend_y = Math.sin(bend);
    let x = level;
    let y = 0;
    let step_x = keep*Math.cos(step);
    let step_y = keep*Math.sin(step);

    for (let i = 0, end = Math.round(Math.min(LONGEST, 6/fade)*wave_rate); i < end; ++i) {
        const next_x = x*step_x - y*step_y;
        const next_step_x = step_x*bend_x - step_y*bend_y;
        wave[(start + i) % wave.length] += y;
        y = x*step_y + y*step_x;
        x = next_x;
        step_y = step_x*bend_y + step_y*bend_x;
        step_x = next_step_x;
    }
}

export default make_water;
