import water_color from '../water_color.js';

// A zinc box open at the top; its water rises as the system warms.
function open_tank_draw(pen, x, y, reading, time)
{
    const level = reading.share;
    pen.box(x + 0.1, y + 0.14, 4, 1.96, 0.1, 'rgba(30,20,10,0.2)');
    pen.box(x, y, 4, 2, 0.1, pen.fade(x, 0, x + 4, 0, ['#D4DBDE', '#B4BDC2', '#8E999F']));
    pen.box(x + 0.2, y + 0.16, 3.6, 1.66, 0.06, '#4B555B');
    if (level > 0) {
        const top = y + 1.82 - level*1.5;
        pen.ctx.globalAlpha = 0.92;
        pen.box(x + 0.2, top, 3.6, y + 1.82 - top, 0.04, water_color(reading.temp));
        pen.ctx.globalAlpha = 1;
        const points = [];
        for (let i = 0; i <= 12; ++i) {
            points.push(x + 0.24 + i*0.293, top + Math.sin(time*2.2 + i*0.9)*0.035);
        }
        pen.line(points, 'rgba(255,255,255,0.75)', 0.07);
    }
    pen.box_line(x, y, 4, 2, 0.1, '#68737A', 0.09);
    pen.box(x - 0.14, y - 0.12, 4.28, 0.24, 0.06, '#9AA5AB');
    for (let i = 0; i < 4; ++i) {
        pen.disc(x + 0.1 + i*1.27, y + 1.91, 0.05, '#68737A');
    }
    pen.box(x + 1.72, y + 1.9, 0.56, 0.22, 0.04, '#8C6420');
}

export default open_tank_draw;
