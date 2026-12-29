import color_mix from './color_mix.js';

const STOPS = [
    [4, '#2B66CC'],
    [12, '#3B8FDD'],
    [22, '#56B2DF'],
    [30, '#A8CDD3'],
    [37, '#F4D283'],
    [45, '#F5B23F'],
    [56, '#F08A2E'],
    [68, '#E4572B'],
    [82, '#CF2C2A'],
    [100, '#A9142B'],
];
const FIRST = 0;
const LAST = 104;
const colors = [];

// The colour water has in the picture at a temperature: blue from the
// street, amber for a shower, red out of a boiler.
function water_color(temp)
{
    if (colors.length === 0) {
        for (let i = FIRST; i <= LAST; ++i) {
            colors.push(stop_color(i));
        }
    }
    return colors[Math.max(FIRST, Math.min(LAST, Math.round(temp)))];
}

function stop_color(temp)
{
    for (let i = 1, end = STOPS.length; i < end; ++i) {
        if (temp <= STOPS[i][0]) {
            const [from, to] = [STOPS[i - 1], STOPS[i]];
            return color_mix(from[1], to[1], Math.max(0, (temp - from[0])/(to[0] - from[0])));
        }
    }
    return STOPS[STOPS.length - 1][1];
}

export default water_color;
