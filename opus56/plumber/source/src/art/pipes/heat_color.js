import color_mix from '../color_mix.js';

const STOPS = [
    [-10, '#0B0B2E'],
    [4, '#1D1B6B'],
    [12, '#5A1E8C'],
    [18, '#A3287E'],
    [22, '#DD4A4A'],
    [27, '#F58A2C'],
    [40, '#FBC93D'],
    [60, '#FEEFA0'],
    [80, '#FFFFFF'],
];

// The colours of a heat camera: from the black of the frost to the white of
// a boiler.
function heat_color(temp)
{
    for (let i = 1, end = STOPS.length; i < end; ++i) {
        if (temp <= STOPS[i][0]) {
            const [from, to] = [STOPS[i - 1], STOPS[i]];
            return color_mix(from[1], to[1], Math.max(0, Math.round((temp - from[0])/(to[0] - from[0])*24)/24));
        }
    }
    return STOPS[STOPS.length - 1][1];
}

export default heat_color;
