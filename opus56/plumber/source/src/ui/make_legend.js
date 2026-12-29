import dom from './dom.js';
import flow_color from '../art/pipes/flow_color.js';
import heat_color from '../art/pipes/heat_color.js';
import pressure_color from '../art/pipes/pressure_color.js';

const POINTS = 24;

// `value` is what stands at a place of the scale, 0 at its left end, 1 at
// its right; the ticks are evenly apart.
const SCALES = {
    heat: {title: 'Warmth, °C', ticks: [0, 20, 40, 60], value: v => v*60, color: heat_color},
    pressure: {title: 'Pressure, bar', ticks: [0, 2, 4, 6], value: v => v*6, color: v => pressure_color(v*100)},
    flow: {title: 'Flow, litres a minute', ticks: [0, 5, 20], value: v => v*v*20, color: flow_color},
};

// What the colours and the numbers on the pipes mean in the views that are
// not the plain one.
function make_legend(app)
{
    const title = dom('span.pb-legend-title');
    const scale = dom('div.pb-legend-scale');
    const ticks = dom('div.pb-legend-ticks');
    const element = dom('section.pb-legend.pb-panel', {'aria-label': 'What the colours mean', hidden: ''}, title, scale, ticks);
    let shown = 'water';

    return {element, refresh};

    function refresh() {
        const {view} = app.game;
        element.hidden = !SCALES[view];
        if ((view === shown) || !SCALES[view]) {
            return;
        }
        shown = view;
        title.textContent = SCALES[view].title;
        scale.style.backgroundImage = scale_gradient(SCALES[view]);
        ticks.replaceChildren(...SCALES[view].ticks.map(v => dom('span', {text: String(v)})));
    }
}

function scale_gradient({value, color})
{
    const stops = [];
    for (let i = 0; i <= POINTS; ++i) {
        stops.push(color(value(i/POINTS)));
    }
    return `linear-gradient(to right, ${stops.join(', ')})`;
}

export default make_legend;
