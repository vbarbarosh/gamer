import house_roof_y from '../../plan/house_roof_y.js';
import noise_at from '../noise_at.js';
import room_draw from '../rooms/room_draw.js';

const ROOF_THICK = 0.95;

// The house cut open: roof, walls, floors and the furnished rooms.
function house_draw(pen, house, is_dark)
{
    const ctx = pen.ctx;
    pen.night = is_dark ? 0.9 : 0;
    chimney_draw(pen, house);
    attic_draw(pen, house);
    pen.night = 0;
    for (const room of house.rooms) {
        if (room.kind !== 'attic') {
            ctx.save();
            ctx.beginPath();
            ctx.rect(room.x0, room.y0 - 0.02, room.x1 - room.x0, room.y1 - room.y0 + 0.04);
            ctx.clip();
            room_draw(pen, house, room, is_dark);
            ctx.restore();
        }
    }
    pen.night = is_dark ? 0.8 : 0;
    slabs_draw(pen, house);
    partitions_draw(pen, house);
    walls_draw(pen, house);
    roof_draw(pen, house, is_dark);
    pen.night = 0;
}

function chimney_draw(pen, house)
{
    const x = house.chimney.x;
    const top = house.roof.peak - 0.3;
    const low = house_roof_y(house, x) + 1;
    pen.box(x - 1, top, 2, low - top, 0, pen.fade(x - 1, 0, x + 1, 0, ['#C07A5E', '#A9634A', '#8F513B']));
    bricks_draw(pen, x - 1, top, 2, low - top, 'rgba(70,30,18,0.28)', 0.42, 0.8);
    pen.box(x - 1.25, top - 0.35, 2.5, 0.45, 0.08, '#8A7F78');
    pen.box(x - 0.55, top - 0.8, 1.1, 0.5, 0.06, '#5E5753');
    pen.box(x - 1.3, top - 0.62, 0.72, 0.34, 0.16, '#FFFFFF');
    pen.box(x + 0.58, top - 0.6, 0.72, 0.32, 0.16, '#FFFFFF');
}

function bricks_draw(pen, x, y, w, h, color, row, brick)
{
    const ctx = pen.ctx;
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.05;
    ctx.beginPath();
    for (let i = 1, end = Math.floor(h/row); i <= end; ++i) {
        ctx.moveTo(x, y + i*row);
        ctx.lineTo(x + w, y + i*row);
    }
    for (let i = 0, ii = Math.ceil(h/row); i < ii; ++i) {
        for (let at = (i % 2) ? brick/2 : brick; at < w; at += brick) {
            ctx.moveTo(x + at, y + i*row);
            ctx.lineTo(x + at, Math.min(y + (i + 1)*row, y + h));
        }
    }
    ctx.stroke();
}

function attic_draw(pen, house)
{
    const ctx = pen.ctx;
    const {peak, eaves, floor} = house.roof;
    const half = house.w/2;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-1.2, eaves);
    ctx.lineTo(half, peak);
    ctx.lineTo(house.w + 1.2, eaves);
    ctx.lineTo(house.w + 1.2, floor + 0.05);
    ctx.lineTo(-1.2, floor + 0.05);
    ctx.clip();
    pen.box(-2, peak, house.w + 4, floor - peak + 1, 0, pen.fade(0, peak, 0, floor, ['#B8946A', '#CDAA7E']));
    for (let x = -1; x < house.w + 1; x += 1.3) {
        pen.box(x, peak, 0.05, floor - peak, 0, 'rgba(90,56,26,0.28)');
        pen.disc(x + 0.6, peak + 3 + noise_at(x + 50)*7, 0.08, 'rgba(90,56,26,0.3)');
    }
    for (const x of [half - 11, half - 5.5, half + 5.5, half + 11]) {
        pen.box(x - 0.24, house_roof_y(house, x), 0.48, floor - house_roof_y(house, x), 0, '#8F6540');
        pen.box(x + 0.12, house_roof_y(house, x), 0.12, floor - house_roof_y(house, x), 0, 'rgba(60,34,14,0.25)');
    }
    pen.box(half - 13, peak + 2.8, 26, 0.5, 0, '#8F6540');
    pen.box(half - 13, peak + 3.15, 26, 0.15, 0, 'rgba(60,34,14,0.3)');
    attic_things_draw(pen, half, floor);
    ctx.restore();
}

// What people keep under a roof: a trunk, boxes, a sledge, a string of
// lights.
function attic_things_draw(pen, half, floor)
{
    pen.box(half + 6.6, floor - 1.9, 3, 1.9, 0.25, '#7A5236');
    pen.box(half + 6.6, floor - 1.2, 3, 0.14, 0, '#543621');
    pen.box(half + 7.9, floor - 1.42, 0.42, 0.55, 0.08, '#D3A94C');
    pen.box(half - 9.9, floor - 1.6, 2.1, 1.6, 0.06, '#C99F68');
    pen.box(half - 9.05, floor - 1.6, 0.4, 1.6, 0, 'rgba(255,246,222,0.45)');
    pen.box(half - 9.5, floor - 2.7, 1.5, 1.1, 0.06, '#BA8E58');
    pen.box(half - 8.92, floor - 2.7, 0.3, 1.1, 0, 'rgba(255,246,222,0.45)');
    pen.line([half + 11.6, floor - 0.12, half + 14.4, floor - 0.12, half + 14.8, floor - 0.6], '#9C3F33', 0.2);
    pen.line([half + 12, floor - 0.8, half + 14.2, floor - 0.8], '#C98B55', 0.24);
    pen.line([half + 12.3, floor - 0.8, half + 12.3, floor - 0.15], '#9C3F33', 0.14);
    pen.line([half + 13.8, floor - 0.8, half + 13.8, floor - 0.15], '#9C3F33', 0.14);
}

function slabs_draw(pen, house)
{
    const ys = new Set(house.rooms.filter(v => v.kind !== 'attic').map(v => v.y0 - 1));
    for (const y of ys) {
        const is_attic = (y === house.roof.floor);
        pen.box(-0.4, y, house.w + 0.8, 1, 0, '#CBC2B4');
        for (let i = 0; i < 60; ++i) {
            pen.disc(noise_at(i + y*13)*house.w, y + 0.4 + noise_at(i + y*29)*0.45, 0.05 + noise_at(i)*0.06, 'rgba(110,96,80,0.3)');
        }
        pen.box(-0.4, y, house.w + 0.8, 0.26, 0, is_attic ? '#A67C50' : '#B5855A');
        pen.box(-0.4, y + 0.22, house.w + 0.8, 0.06, 0, 'rgba(70,42,20,0.4)');
        pen.box(-0.4, y + 0.88, house.w + 0.8, 0.12, 0, '#F4EFE6');
        for (let x = 1.7; (x < house.w) && !is_attic; x += 2.6) {
            pen.box(x, y, 0.05, 0.22, 0, 'rgba(70,42,20,0.35)');
        }
    }

    // The lowest floor lies on the ground.
    pen.box(-1, house.bottom, house.w + 2, 1, 0, '#A9A097');
    pen.box(-1, house.bottom, house.w + 2, 0.16, 0, '#C4BCB2');
    pen.box(-1, house.bottom + 0.94, house.w + 2, 0.08, 0, 'rgba(40,30,24,0.35)');
}

function partitions_draw(pen, house)
{
    for (const room of house.rooms) {
        if ((room.x0 > 0) && (room.kind !== 'attic')) {
            pen.box(room.x0 - 0.2, room.y0, 0.4, room.y1 - room.y0, 0, pen.fade(room.x0 - 0.2, 0, room.x0 + 0.2, 0, ['#EFE8DC', '#D8CFC0']));
            pen.box(room.x0 + 0.2, room.y0, 0.5, room.y1 - room.y0, 0, pen.fade(room.x0 + 0.2, 0, room.x0 + 0.7, 0, ['rgba(40,30,24,0.16)', 'rgba(40,30,24,0)']));
        }
    }
}

function walls_draw(pen, house)
{
    const top = house.roof.eaves - 0.3;
    const low = Math.min(house.ground + 0.4, house.bottom);
    for (const x of [-1, house.w]) {
        pen.box(x, top, 1, low - top, 0, '#B96F52');
        bricks_draw(pen, x, top, 1, low - top, 'rgba(80,34,20,0.35)', 0.4, 0.9);
        pen.box(x, low, 1, house.bottom + 1 - low, 0, '#9B938B');
        bricks_draw(pen, x, low, 1, house.bottom + 1 - low, 'rgba(40,34,30,0.22)', 0.9, 2);
        pen.box((x < 0) ? -0.16 : house.w, top, 0.16, house.bottom - top, 0, '#F1EADF');
    }
}

function roof_draw(pen, house, is_dark)
{
    const {peak, eaves} = house.roof;
    const half = house.w/2;
    const left = -1.9;
    const right = house.w + 1.9;
    const low = eaves + 0.25;
    pen.poly([left, low, half, peak, right, low, right, low - ROOF_THICK, half, peak - ROOF_THICK, left, low - ROOF_THICK], '#8C4A3A');
    pen.line([left, low, half, peak, right, low], '#6B4A30', 0.22);
    for (let i = 1; i < 26; ++i) {
        const t = i/26;
        for (const side of [left, right]) {
            const x = side + (half - side)*t;
            const y = low + (peak - low)*t;
            pen.line([x, y - ROOF_THICK + 0.12, x, y - 0.14], 'rgba(60,20,12,0.35)', 0.07);
        }
    }
    snow_on_roof_draw(pen, {left, right, half, low, peak}, is_dark);
}

function snow_on_roof_draw(pen, {left, right, half, low, peak}, is_dark)
{
    for (const side of [left, right]) {
        const upper = [];
        const lower = [];
        for (let i = 0; i <= 40; ++i) {
            const t = i/40;
            const x = side - Math.sign(half - side)*0.25*(1 - t) + (half - side)*t;
            const y = low + (peak - low)*t - ROOF_THICK;
            const thick = 0.62 + Math.sin(i*0.7)*0.08 + ((i === 0) ? -0.3 : 0);
            upper.push(x, y - thick);
            lower.unshift(x, y + 0.16 + Math.sin(i*1.9)*0.13 + noise_at(i + 5)*0.12);
        }
        pen.poly([...upper, ...lower], is_dark ? 'rgb(150,172,204)' : '#FFFFFF');
        pen.line(lower, is_dark ? 'rgb(112,134,168)' : '#D6E4EE', 0.12);
    }
    for (let i = 0; i < 7; ++i) {
        const long = 0.4 + noise_at(i + 70)*0.7;
        for (const side of [left, right]) {
            const x = side + Math.sign(half - side)*(0.1 + i*0.26);
            pen.poly([x - 0.08, low - 0.1, x + 0.08, low - 0.1, x, low + long], is_dark ? 'rgba(190,212,238,0.65)' : 'rgba(225,240,250,0.95)');
        }
    }
}

export default house_draw;
