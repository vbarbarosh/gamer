import noise_at from '../noise_at.js';
import scatter from './scatter.js';

const STONE_STEP = 3.2;

// The earth the house stands in, cut open, with snow on top and the street's
// water pipe coming in from the left.
function ground_draw(pen, house, view, street, is_dark)
{
    const w = view.x1 - view.x0;
    const top = house.ground;
    const stops = is_dark ? ['#3B3440', '#2B2732', '#211F29'] : ['#A58A6F', '#8C7159', '#77604C'];
    pen.box(view.x0, top, w, view.y1 - top + 1, 0, pen.fade(0, top, 0, top + 16, stops));
    scatter({...view, y0: top + 1.4}, STONE_STEP, function (x, y, seed) {
        const size = 0.12 + noise_at(seed + 3)*0.34;
        pen.oval(x, y, size*1.5, size, is_dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,244,226,0.2)');
    });
    if (street) {
        street_pipe_draw(pen, house, view, street, is_dark);
    }
    snow_draw(pen, Math.floor(view.x0), -1, top, is_dark);
    snow_draw(pen, house.w + 1, view.x1, top, is_dark);
}

// The pipe of the street lies under the frost; where the house stands on the
// ground it comes up from below.
function street_pipe_draw(pen, house, view, street, is_dark)
{
    const y = Math.max(street.y + 1, house.ground + 1.9);
    const x = street.x + 0.55;
    const points = (y > street.y + 1) ? [view.x0 - 1, y, x, y, x, street.y + 2] : [view.x0 - 1, y, x, y];
    pen.line(points, is_dark ? '#15202E' : '#4A3B2F', 1.1);
    pen.line(points, '#5A8FB5', 0.78);
    pen.line([view.x0 - 1, y - 0.18, x - 0.3, y - 0.18], 'rgba(255,255,255,0.35)', 0.14);
    for (let at = -6; at > view.x0; at -= 7) {
        pen.box(at - 0.35, y - 0.68, 0.7, 1.36, 0.14, '#47789B');
    }
}

function snow_draw(pen, x0, x1, y, is_dark)
{
    if (x1 <= x0) {
        return;
    }
    const upper = [];
    const lower = [];
    for (let x = x0; x < x1 + 1; x += 1) {
        const at = Math.min(x, x1);
        upper.push(at, y - 0.55 - Math.sin(at*0.31)*0.22 - Math.sin(at*0.83)*0.1);
        lower.unshift(at, y + 0.35 + Math.sin(at*0.9)*0.16 + Math.sin(at*2.1)*0.08);
    }
    pen.poly([...upper, ...lower], is_dark ? '#8FA5C4' : '#FFFFFF');
    pen.line(upper, is_dark ? '#B4C6DE' : '#FFFFFF', 0.12);
    pen.line(lower, is_dark ? '#6C82A3' : '#D3E2EC', 0.14);
}

export default ground_draw;
