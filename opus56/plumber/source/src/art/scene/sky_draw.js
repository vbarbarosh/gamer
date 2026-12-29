import noise_at from '../noise_at.js';
import scatter from './scatter.js';

const SKY_HIGH = 32;
const STAR_STEP = 4.6;
const CLOUD_STEP = 13;
const CLOUDLESS = 0.45;

// The winter outside: sky, sun or moon, hills and firs down to the snow.
// `view` is the part of the world to draw, in cells.
function sky_draw(pen, house, view, is_dark)
{
    const w = view.x1 - view.x0;
    const horizon = house.ground - 1.5;
    const stops = is_dark ? ['#0C1424', '#172338', '#2B3C58'] : ['#A9CDE6', '#CFE4F0', '#F1F6F6'];
    pen.box(view.x0, view.y0, w, view.y1 - view.y0, 0, pen.fade(0, horizon - SKY_HIGH, 0, horizon, stops));
    if (is_dark) {
        night_lights_draw(pen, house, view, horizon);
    }
    else {
        sun_and_clouds_draw(pen, house, view, horizon);
    }
    hills_draw(pen, view, horizon, is_dark);
    for (let i = -14; i <= 16; ++i) {
        const x = house.w/2 + i*5.6 + noise_at(i + 40)*4;
        if ((x < -4) || (x > house.w + 4)) {
            fir_draw(pen, x, house.ground + 0.2, 5 + noise_at(i + 90)*5, is_dark);
        }
    }
}

// Where the sun and the moon stand: over the right end of the roof.
function lamp_place(house)
{
    return {x: house.w + 1.2, y: house.roof.peak + 1.6};
}

function night_lights_draw(pen, house, view, horizon)
{
    scatter({...view, y1: horizon - 7}, STAR_STEP, function (x, y, seed) {
        pen.disc(x, y, 0.04 + noise_at(seed + 3)*0.07, `rgba(255,255,255,${0.25 + noise_at(seed + 4)*0.6})`);
    });
    const {x, y} = lamp_place(house);
    pen.disc(x, y, 9, pen.glow(x, y, 9, ['rgba(243,235,208,0.32)', 'rgba(243,235,208,0)']));
    pen.disc(x, y, 1.9, '#F5EED8');
    pen.disc(x - 0.6, y - 0.4, 0.4, '#E3D9BC');
    pen.disc(x + 0.5, y + 0.6, 0.55, '#E8DFC5');
    pen.disc(x + 0.7, y - 0.8, 0.25, '#E3D9BC');
}

function sun_and_clouds_draw(pen, house, view, horizon)
{
    const {x, y} = lamp_place(house);
    pen.disc(x, y, 11, pen.glow(x, y, 11, ['rgba(255,246,214,0.95)', 'rgba(255,246,214,0.25)', 'rgba(255,246,214,0)']));
    pen.disc(x, y, 1.8, '#FFF8E2');
    scatter({x0: view.x0 - CLOUD_STEP, x1: view.x1 + CLOUD_STEP, y0: view.y0 - CLOUD_STEP, y1: horizon - CLOUD_STEP}, CLOUD_STEP, function (at, high, seed) {
        if (noise_at(seed + 5) < CLOUDLESS) {
            return;
        }
        const size = 1.2 + noise_at(seed + 3)*1.3;
        const color = 'rgba(255,255,255,0.55)';
        pen.oval(at, high, size*2.6, size*0.55, color);
        pen.oval(at - size*0.8, high - size*0.4, size*1.1, size*0.6, color);
        pen.oval(at + size*0.6, high - size*0.55, size*1.3, size*0.75, color);
    });
}

function hills_draw(pen, view, horizon, is_dark)
{
    const layers = is_dark
        ? [{y: 7, color: '#24344E', wave: 0.11}, {y: 4, color: '#2F4260', wave: 0.17}, {y: 1.6, color: '#3C5273', wave: 0.23}]
        : [{y: 7, color: '#C9DCE8', wave: 0.11}, {y: 4, color: '#DCE9F1', wave: 0.17}, {y: 1.6, color: '#EDF4F8', wave: 0.23}];
    for (const layer of layers) {
        const points = [view.x0, view.y1];
        for (let x = Math.floor(view.x0); x <= view.x1 + 1; x += 1) {
            points.push(x, horizon - layer.y + Math.sin(x*layer.wave + layer.y)*1.5 + Math.sin(x*layer.wave*2.3 + layer.y*3)*0.5);
        }
        points.push(view.x1 + 1, view.y1);
        pen.poly(points, layer.color);
    }
}

function fir_draw(pen, x, y, h, is_dark)
{
    const green = is_dark ? '#27405A' : '#7FA39B';
    const snow = is_dark ? '#4F6788' : '#F8FBFC';
    pen.box(x - 0.18, y - h*0.14, 0.36, h*0.14, 0, is_dark ? '#22303F' : '#9A8069');
    for (let i = 0; i < 3; ++i) {
        const top = y - h + i*h*0.24;
        const low = top + h*0.42;
        const half = h*(0.13 + i*0.06);
        pen.poly([x, top, x + half, low, x - half, low], green);
        pen.poly([x, top, x + half*0.62, top + h*0.26, x + half*0.2, top + h*0.2, x - half*0.25, top + h*0.27, x - half*0.6, top + h*0.25], snow);
    }
}

export default sky_draw;
