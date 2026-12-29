import loop_filter from './loop_filter.js';
import loop_finish from './loop_finish.js';
import make_noise from './make_noise.js';
import make_random from '../../helpers/make_random.js';

const SECONDS = 3;
const HERTZ = 3400;

// Water or air pressed out of a narrow place: one even hiss.
function make_spray()
{
    const out = loop_filter(make_noise(SECONDS, make_random(17)), 0.6, () => HERTZ);
    loop_finish(out);
    return out;
}

export default make_spray;
