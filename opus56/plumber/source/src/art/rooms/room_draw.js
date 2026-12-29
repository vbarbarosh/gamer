import bath_draw from './bath_draw.js';
import bedroom_draw from './bedroom_draw.js';
import cellar_draw from './cellar_draw.js';
import hall_draw from './hall_draw.js';
import kids_draw from './kids_draw.js';
import kitchen_draw from './kitchen_draw.js';
import living_draw from './living_draw.js';
import store_draw from './store_draw.js';
import study_draw from './study_draw.js';
import window_draw from './window_draw.js';

const DRAW_BY_KIND = {
    bath: bath_draw,
    bedroom: bedroom_draw,
    cellar: cellar_draw,
    hall: hall_draw,
    kids: kids_draw,
    kitchen: kitchen_draw,
    living: living_draw,
    store: store_draw,
    study: study_draw,
};

// A furnished room: walls and things of its kind, windows, a lamp, and at
// night the dark with the light of the lamp in it.
function room_draw(pen, house, room, is_dark)
{
    const w = room.x1 - room.x0;
    const h = room.y1 - room.y0;
    const has_ceiling_lamp = (room.lamp !== undefined);
    DRAW_BY_KIND[room.kind](pen, room, house);
    pen.box(room.x0, room.y0, w, 1.6, 0, pen.fade(0, room.y0, 0, room.y0 + 1.6, ['rgba(40,30,24,0.14)', 'rgba(40,30,24,0)']));
    if (is_dark) {
        night_fall(pen, room, w, h);
    }

    // The windows come after the dark: the night in them is another one.
    pen.night = is_dark ? 0.7 : 0;
    for (const item of room.windows || []) {
        window_draw(pen, room, item, is_dark);
    }
    pen.night = 0;
    if (has_ceiling_lamp) {
        lamp_draw(pen, room, is_dark);
    }
}

function night_fall(pen, room, w, h)
{
    const ctx = pen.ctx;
    const x = (room.lamp === undefined) ? room.x0 + w/2 : room.lamp;
    const y = room.y0 + 1.9;
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = '#59638A';
    ctx.fillRect(room.x0, room.y0 - 0.1, w, h + 0.2);
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = pen.glow(x, y, 12.5, ['rgba(255,196,112,0.66)', 'rgba(236,154,80,0.34)', 'rgba(190,114,64,0.1)', 'rgba(190,110,60,0)']);
    ctx.fillRect(room.x0, room.y0 - 0.1, w, h + 0.2);
    ctx.globalCompositeOperation = 'source-over';
}

function lamp_draw(pen, room, is_dark)
{
    const x = room.lamp;
    const y = room.y0;
    const is_bare = (room.kind === 'cellar') || (room.kind === 'store');
    pen.line([x, y, x, y + 1.1], '#4B4540', 0.07);
    if (is_bare) {
        pen.box(x - 0.16, y + 1, 0.32, 0.3, 0.05, '#4B4540');
    }
    else {
        pen.poly([x - 0.3, y + 1.05, x + 0.3, y + 1.05, x + 0.95, y + 1.95, x - 0.95, y + 1.95], '#D9774A');
        pen.poly([x - 0.3, y + 1.05, x - 0.05, y + 1.05, x - 0.45, y + 1.95, x - 0.95, y + 1.95], 'rgba(255,255,255,0.22)');
    }
    pen.disc(x, y + (is_bare ? 1.55 : 2), is_bare ? 0.3 : 0.34, is_dark ? '#FFF3CE' : '#FFFBEC');
    if (is_dark) {
        pen.disc(x, y + 2, 1.7, pen.glow(x, y + 2, 1.7, ['rgba(255,236,180,0.75)', 'rgba(255,220,150,0)']));
    }
}

export default room_draw;
