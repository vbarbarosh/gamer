import water_color from '../water_color.js';

// A tall tank cut open: four layers of tap water, and the coil of the boiler
// winding down through them.
function hot_tank_draw(pen, x, y, reading)
{
    const {layers, coil, is_flipped} = reading;
    pen.box(x + 0.12, y + 0.16, 4, 6.9, 0.9, 'rgba(30,20,10,0.2)');
    pen.box(x, y, 4, 6.75, 0.9, pen.fade(x, 0, x + 4, 0, ['#FBFCFC', '#E6ECEE', '#C2CCD0']));
    pen.box_line(x, y, 4, 6.75, 0.9, '#8D989D', 0.09);
    pen.box(x + 0.4, y + 6.6, 0.55, 0.4, 0.05, '#6E777D');
    pen.box(x + 3.05, y + 6.6, 0.55, 0.4, 0.05, '#6E777D');
    pen.box(x + 0.6, y + 0.75, 2.8, 5.35, 0.45, '#2C363C');
    pen.ctx.save();
    pen.ctx.beginPath();
    pen.ctx.roundRect(x + 0.72, y + 0.87, 2.56, 5.11, 0.36);
    pen.ctx.clip();
    if (layers) {
        const colors = layers.map(v => water_color(v)).reverse();
        pen.box(x + 0.72, y + 0.87, 2.56, 5.11, 0, pen.fade(0, y + 1, 0, y + 5.9, colors));
    }
    pen.ctx.restore();
    const points = [];
    const side = is_flipped ? -1 : 1;
    for (let i = 0; i <= 6; ++i) {
        points.push(x + 2 - side*((i % 2) ? -0.95 : 0.95), y + 2.6 + i*0.5);
    }
    pen.line(points, '#6B3A20', 0.36);
    pen.line(points, coil ? water_color(coil) : '#C77B4B', 0.22);
    pen.line([x + 0.98, y + 1.3, x + 0.98, y + 5.5], 'rgba(255,255,255,0.3)', 0.12);
}

export default hot_tank_draw;
