import acts from './acts.js';
import dom from './dom.js';
import icons from './icons.js';
import part_kinds from '../parts/part_kinds.js';

const SLIDERS = {
    boiler: {name: 'temp', label: 'Water leaves at', least: 40, most: 85, step: 1, text: v => `${v}°`},
    wood_boiler: {name: 'temp', label: 'Its door keeps to', least: 60, most: 90, step: 1, text: v => `${v}°`},
    water_heater: {name: 'temp', label: 'Water leaves at', least: 38, most: 65, step: 1, text: v => `${v}°`},
    balancing_valve: {name: 'opening', label: 'Open', least: 0, most: 100, step: 5, text: v => `${v} %`},
    thermostatic_valve: {name: 'temp', label: 'Closes when the room has', least: 8, most: 28, step: 1, text: v => `${v}°`},
    pressure_reducer: {name: 'pressure', label: 'Lets through at most', least: 100, most: 600, step: 25, text: v => `${(v/100).toFixed(2)} bar`},
};
const SPEEDS = [{speed: 1, name: 'Slow'}, {speed: 2, name: 'Medium'}, {speed: 3, name: 'Fast'}];
const LEAST_SECTIONS = 4;
const MOST_SECTIONS = 16;

// What can be set on a part, as controls for the card that shows it.
function part_controls(app, part)
{
    const out = [];
    const kind = part_kinds[part.kind];
    if (SLIDERS[part.kind]) {
        out.push(slider_make(app, part, SLIDERS[part.kind]));
    }
    if (part.kind === 'radiator') {
        out.push(sections_make(app, part));
    }
    if (part.kind === 'pump') {
        out.push(choices_make('Speed', SPEEDS.map(v => ({text: v.name, is_chosen: part.set.speed === v.speed, click: () => acts.part_set(app, part.uid, {set: {speed: v.speed}})}))));
    }
    if (part.kind === 'ball_valve') {
        out.push(choices_make('Valve', [true, false].map(v => ({text: v ? 'Open' : 'Closed', is_chosen: part.set.is_open === v, click: () => acts.part_set(app, part.uid, {set: {is_open: v}})}))));
    }
    if ((kind.can_flip || kind.can_turn || (kind.form === 'stub')) && !part.is_locked) {
        out.push(dom('button.pb-button', {type: 'button', title: 'Also with the R key', onclick: () => acts.part_flip(app)}, dom('span.pb-choice-icon', {html: icons.flip}), dom('span', {text: 'Turn it round'})));
    }
    return out;
}

function slider_make(app, part, {name, label, least, most, step, text})
{
    const value = part.set[name];
    const output = dom('output.pb-slider-value', {text: text(value)});
    const input = dom('input.pb-slider', {type: 'range', min: least, max: most, step, value, 'aria-label': label, 'aria-valuetext': text(value)});
    let is_pulled = false;

    slider_fill(input, least, most);
    input.addEventListener('input', function () {
        output.textContent = text(Number(input.value));
        input.setAttribute('aria-valuetext', output.textContent);
        slider_fill(input, least, most);
        acts.part_set(app, part.uid, {set: {[name]: Number(input.value)}}, is_pulled);
        is_pulled = true;
    });
    input.addEventListener('change', function () {
        is_pulled = false;
    });
    return dom('label.pb-control', null, dom('span.pb-control-name', {text: label}), output, input);
}

function slider_fill(input, least, most)
{
    input.style.setProperty('--pb-slider-share', `${(input.value - least)/(most - least)*100}%`);
}

function sections_make(app, part)
{
    const {sections} = part;
    const fewer = dom('button.pb-icon', {type: 'button', title: 'Fewer sections', 'aria-label': 'Fewer sections', html: icons.minus, onclick: () => acts.part_resize(app, part.uid, sections - 2)});
    const more = dom('button.pb-icon', {type: 'button', title: 'More sections', 'aria-label': 'More sections', html: icons.plus, onclick: () => acts.part_resize(app, part.uid, sections + 2)});
    if (part.is_locked) {
        return dom('p.pb-note', {text: `${sections} sections. It came with the house and stays as it is.`});
    }
    fewer.disabled = (sections <= LEAST_SECTIONS);
    more.disabled = (sections >= MOST_SECTIONS);
    return dom('div.pb-control', null, dom('span.pb-control-name', {text: 'Sections'}), dom('div.pb-stepper', null, fewer, dom('span.pb-stepper-value', {text: String(sections)}), more));
}

function choices_make(label, choices)
{
    const buttons = choices.map(v => dom(v.is_chosen ? 'button.pb-choice.pb-choice-chosen' : 'button.pb-choice', {type: 'button', 'aria-pressed': v.is_chosen, onclick: v.click}, v.text));
    return dom('div.pb-control', null, dom('span.pb-control-name', {text: label}), dom('div.pb-choices', {role: 'group', 'aria-label': label}, buttons));
}

export default part_controls;
