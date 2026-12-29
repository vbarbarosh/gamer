import wall_draw from './wall_draw.js';

// A sofa between the windows, a picture over it, a plant, a rug.
function living_draw(pen, room)
{
    const [first, second] = room.windows;
    const middle = (first.x + first.w + second.x)/2;
    const floor = room.y1;
    wall_draw(pen, room, '#DDE9DE', '#C4D3C4');
    for (let x = room.x0 + 0.4; x < room.x1; x += 1.4) {
        pen.box(x, room.y0, 0.45, floor - room.y0 - 0.5, 0, 'rgba(255,255,255,0.26)');
    }
    pen.oval(middle, floor - 0.06, 5.6, 0.2, '#B85C48');
    pen.oval(middle, floor - 0.08, 4.6, 0.12, '#E2B07A');
    picture_draw(pen, middle, room.y0 + 2.7);
    sofa_draw(pen, middle, floor);
    plant_draw(pen, Math.min(second.x + second.w + 1.05, room.x1 - 0.85), floor);
    shelf_draw(pen, room.x0 + 0.5, room.y0 + 2, first.x - room.x0 - 1.6);
}

function picture_draw(pen, x, y)
{
    pen.box(x - 1.9, y, 3.8, 2.4, 0.08, '#9A6B42');
    pen.box(x - 1.65, y + 0.25, 3.3, 1.9, 0, pen.fade(0, y, 0, y + 2.2, ['#F6D9A8', '#E8A77A']));
    pen.poly([x - 1.65, y + 2.15, x - 0.7, y + 1, x + 0.1, y + 1.7, x + 0.8, y + 0.9, x + 1.65, y + 2.15], '#6E8A9C');
    pen.disc(x + 0.95, y + 0.72, 0.24, '#FFF4DC');
}

function sofa_draw(pen, x, floor)
{
    pen.box(x - 3.6, floor - 3.3, 7.2, 2.4, 0.5, '#4F7F86');
    pen.box(x - 4.1, floor - 2.5, 1.2, 2.1, 0.4, '#447078');
    pen.box(x + 2.9, floor - 2.5, 1.2, 2.1, 0.4, '#447078');
    pen.box(x - 3, floor - 1.75, 2.95, 0.8, 0.22, '#639AA1');
    pen.box(x + 0.05, floor - 1.75, 2.95, 0.8, 0.22, '#639AA1');
    pen.box(x - 3.2, floor - 1, 6.4, 0.6, 0.12, '#3C646B');
    pen.box(x - 3, floor - 0.42, 0.3, 0.42, 0, '#6B4A30');
    pen.box(x + 2.7, floor - 0.42, 0.3, 0.42, 0, '#6B4A30');
    pen.box(x + 1.6, floor - 2.75, 1.1, 1.05, 0.22, '#E0A84E');
}

function plant_draw(pen, x, floor)
{
    pen.poly([x - 0.5, floor - 1.1, x + 0.5, floor - 1.1, x + 0.36, floor, x - 0.36, floor], '#C96F4A');
    for (const leaf of [[-0.75, -3.1], [-0.35, -3.8], [0.1, -4.1], [0.5, -3.5], [0.7, -2.7], [-0.6, -2.4]]) {
        pen.line([x, floor - 1.1, x + leaf[0]*0.5, floor + leaf[1]*0.7, x + leaf[0], floor + leaf[1]], '#4F8A5B', 0.24);
    }
}

function shelf_draw(pen, x, y, w)
{
    if (w < 1.2) {
        return;
    }
    const colors = ['#C2563F', '#E0A84E', '#4F7F86', '#7D9B76', '#9A86B8', '#D98F56'];
    for (const at of [y + 1.6, y + 3.6]) {
        pen.box(x, at, w, 0.2, 0.04, '#9A6B42');
        for (let i = 0; i*0.36 + 0.4 < w; ++i) {
            const h = 0.95 + ((i*7 + Math.round(at)) % 4)*0.13;
            pen.box(x + 0.1 + i*0.36, at - h, 0.3, h, 0.03, colors[(i + Math.round(at)) % colors.length]);
        }
    }
}

export default living_draw;
