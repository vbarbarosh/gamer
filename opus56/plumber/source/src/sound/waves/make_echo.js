import make_random from '../../helpers/make_random.js';

const SECONDS = 1.2;
const FADE = 6;
const DULLING = 4;
const COMING_SECONDS = 0.02;
const FIRST = [0.011, 0.017, 0.026, 0.037, 0.049];

// What the walls of a room give back of one clap: first a few of them one by
// one, then all of it at once, ever weaker and duller. `seed` is another for
// each ear. A browser takes an echo only at the rate it sounds at itself.
function make_echo(seed, rate)
{
    const out = new Float32Array(Math.round(SECONDS*rate));
    const random = make_random(seed);
    const fade = Math.exp(-FADE/rate);
    const dulling = Math.exp(-DULLING/rate);
    let now = 0;
    let level = 1;
    let bright = 0.55;

    for (let i = 0, end = out.length; i < end; ++i) {
        now += (random()*2 - 1 - now)*(0.05 + bright);
        out[i] = now*level*Math.min(1, i/(COMING_SECONDS*rate));
        level *= fade;
        bright *= dulling;
    }
    for (const time of FIRST) {
        const k = Math.round(time*(0.9 + 0.2*random())*rate);
        out[k] += (1 - time*12)*((random() < 0.5) ? -0.7 : 0.7);
    }
    return out;
}

export default make_echo;
