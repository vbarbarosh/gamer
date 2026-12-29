import color_mix from '../color_mix.js';

const STOPS = ['#56687A', '#4A93C9', '#3FB8A8', '#8CC152', '#F0C040', '#F08A2E'];

// The colour of a flow, in l/min: grey when it stands, blue for a trickle,
// orange for twenty and more.
function flow_color(litres)
{
    const at = Math.max(0, Math.min(STOPS.length - 1.001, Math.sqrt(Math.abs(litres))*1.1));
    const i = Math.floor(at);
    return color_mix(STOPS[i], STOPS[i + 1], Math.round((at - i)*10)/10);
}

export default flow_color;
