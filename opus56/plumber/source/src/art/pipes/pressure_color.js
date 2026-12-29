import color_mix from '../color_mix.js';

const STOPS = ['#5F7C98', '#3FA5B5', '#4DB06A', '#E9BC3F', '#E57A2C', '#D4342C', '#A9142B'];

// The colour of a pressure, in kPa: grey-blue for none, green for a good 1.5
// to 2 bar, red from 5 on.
function pressure_color(pressure)
{
    const at = Math.max(0, Math.min(STOPS.length - 1.001, pressure/100));
    const i = Math.floor(at);
    return color_mix(STOPS[i], STOPS[i + 1], Math.round((at - i)*10)/10);
}

export default pressure_color;
