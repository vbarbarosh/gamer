import cellar_draw from './cellar_draw.js';

// The other half of the cellar: jars on a shelf, a bicycle for the summer.
function store_draw(pen, room)
{
    const x = room.x0 + 0.8;
    const y = room.y0 + 2.4;
    const jars = ['#C2563F', '#7D9B76', '#E0A84E', '#A34A6A', '#C98640', '#6E8F4E'];
    cellar_draw(pen, room);
    for (const at of [y, y + 1.75]) {
        pen.box(x, at, 5, 0.2, 0.03, '#8F6540');
        for (let i = 0; i < 6; ++i) {
            pen.box(x + 0.2 + i*0.78, at - 0.98, 0.6, 0.98, 0.14, jars[(i + Math.round(at)) % jars.length]);
            pen.box(x + 0.24 + i*0.78, at - 1.12, 0.52, 0.22, 0.05, '#E8E0D2');
            pen.box(x + 0.28 + i*0.78, at - 0.9, 0.12, 0.7, 0.05, 'rgba(255,255,255,0.35)');
        }
    }
    bicycle_draw(pen, room.x1 - 3.6, room.y1);
}

function bicycle_draw(pen, x, floor)
{
    const y = floor - 1.05;
    for (const at of [x - 1.35, x + 1.45]) {
        pen.ring(at, y, 0.95, '#3E3A38', 0.16);
        pen.ring(at, y, 0.12, '#8B8580', 0.12);
        for (let i = 0; i < 4; ++i) {
            const angle = i*Math.PI/4;
            pen.line([at - Math.cos(angle)*0.9, y - Math.sin(angle)*0.9, at + Math.cos(angle)*0.9, y + Math.sin(angle)*0.9], 'rgba(120,112,104,0.55)', 0.035);
        }
    }
    pen.line([x - 1.35, y, x - 0.75, y - 1.35, x + 0.95, y - 1.4, x + 0.05, y, x - 1.35, y], '#3E8F8A', 0.17);
    pen.line([x + 0.05, y, x - 0.85, y - 1.7], '#3E8F8A', 0.17);
    pen.line([x + 1.45, y, x + 0.85, y - 1.9, x + 1.35, y - 2.05], '#3E8F8A', 0.17);
    pen.box(x - 1.3, y - 1.92, 0.95, 0.24, 0.1, '#3E3A38');
}

export default store_draw;
