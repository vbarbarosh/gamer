import wall_draw from './wall_draw.js';

// Tiles, cupboards and a stove; the sink itself is a fixture and stands
// where the house says.
function kitchen_draw(pen, room, house)
{
    const sink = house.fixtures.find(v => v.kind === 'sink');
    const floor = room.y1;
    const x = sink.x;
    wall_draw(pen, room, '#F5E6C4', '#E2CFA6');
    tiles_draw(pen, room, x, floor);
    stove_draw(pen, x + 4.02, floor);

    // Cupboards over the sink, a hood over the stove.
    pen.box(x - 0.6, room.y0 + 0.5, 4.5, 2.4, 0.12, '#D98F56');
    pen.box(x - 0.4, room.y0 + 0.7, 1.95, 2, 0.1, '#E5A46C');
    pen.box(x + 1.75, room.y0 + 0.7, 1.95, 2, 0.1, '#E5A46C');
    pen.disc(x + 1.3, room.y0 + 2.35, 0.1, '#8E5A30');
    pen.disc(x + 2, room.y0 + 2.35, 0.1, '#8E5A30');
    pen.poly([x + 4.5, room.y0 + 2.9, x + 7.2, room.y0 + 2.9, x + 6.5, room.y0 + 2, x + 5.2, room.y0 + 2], '#A9B2B5');
    pen.box(x + 5.4, room.y0, 0.9, 2.05, 0, '#BCC4C6');
}

function tiles_draw(pen, room, x, floor)
{
    const top = room.y0 + 3.1;
    const left = x - 1;
    const right = x + 7.6;
    pen.box(left, top, right - left, floor - top - 0.5, 0, '#FAF3E2');
    for (let at = left; at <= right + 0.01; at += 0.86) {
        pen.box(at, top, 0.05, floor - top - 0.5, 0, '#E5D5B2');
    }
    for (let at = top; at < floor - 0.5; at += 0.86) {
        pen.box(left, at, right - left, 0.05, 0, '#E5D5B2');
    }
}

function stove_draw(pen, x, floor)
{
    pen.box(x, floor - 3.9, 2.95, 3.9, 0.14, '#F2F2EF');
    pen.box(x, floor - 3.9, 2.95, 0.34, 0.08, '#4A4C50');
    pen.box(x + 0.4, floor - 2.5, 2.3, 1.7, 0.12, '#3A3D42');
    pen.box(x + 0.6, floor - 2.3, 1.9, 1.25, 0.08, '#585E66');
    pen.line([x + 0.5, floor - 2.75, x + 2.6, floor - 2.75], '#A6ABB0', 0.12);
    for (let i = 0; i < 4; ++i) {
        pen.disc(x + 0.55 + i*0.67, floor - 3.24, 0.15, '#8B9096');
    }

    // A pot is always on.
    pen.box(x + 0.5, floor - 4.75, 1.5, 0.85, 0.14, '#C2563F');
    pen.box(x + 0.4, floor - 4.86, 1.7, 0.18, 0.08, '#A24532');
    pen.disc(x + 1.25, floor - 4.98, 0.12, '#3A3D42');
}

export default kitchen_draw;
