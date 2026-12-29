import flame_draw from './flame_draw.js';

// A black iron boiler with logs beside its fire.
function wood_boiler_draw(pen, x, y, reading, time)
{
    const glow = reading.strength;
    pen.box(x + 0.12, y + 0.16, 4, 4.95, 0.3, 'rgba(30,20,10,0.22)');
    pen.box(x + 1.35, y - 0.02, 1.3, 0.5, 0.1, '#5A626B');
    pen.box(x, y + 0.25, 4, 4.45, 0.36, pen.fade(x, 0, x + 4, 0, ['#5D6670', '#454C54', '#333940']));
    pen.box_line(x, y + 0.25, 4, 4.45, 0.36, '#1E2226', 0.1);
    pen.box(x - 0.1, y + 0.2, 4.2, 0.45, 0.16, '#5D6670');
    pen.box(x + 0.3, y + 4.6, 0.6, 0.4, 0.05, '#23272C');
    pen.box(x + 3.1, y + 4.6, 0.6, 0.4, 0.05, '#23272C');
    pen.box(x + 0.5, y + 1.9, 3, 2.2, 0.3, '#23272C');
    pen.ctx.save();
    pen.ctx.beginPath();
    pen.ctx.roundRect(x + 0.68, y + 2.08, 2.64, 1.84, 0.2);
    pen.ctx.clip();
    pen.box(x + 0.68, y + 2.08, 2.64, 1.84, 0, (glow > 0) ? '#54200F' : '#1A1D20');
    pen.box(x + 0.8, y + 3.4, 2.4, 0.32, 0.16, '#7A4F31');
    pen.box(x + 1.1, y + 3.14, 1.9, 0.32, 0.16, '#8C5D3B');
    pen.disc(x + 0.95, y + 3.56, 0.15, '#C99A6B');
    pen.disc(x + 1.25, y + 3.3, 0.15, '#C99A6B');
    flame_draw(pen, x + 0.8, y + 3.72, 2.4, 1.6, glow, time);
    pen.ctx.restore();
    for (let i = 1; i < 5; ++i) {
        pen.line([x + 0.68 + i*0.53, y + 2.1, x + 0.68 + i*0.53, y + 3.9], '#23272C', 0.09);
    }
    pen.line([x + 3.62, y + 2.7, x + 3.62, y + 3.3], '#C9A26A', 0.14);

    // A round thermometer.
    pen.disc(x + 2, y + 1.22, 0.5, '#F6F1E4');
    pen.ring(x + 2, y + 1.22, 0.5, '#C9A26A', 0.1);
    const angle = -2.2 + reading.dial*4.4 - Math.PI/2;
    pen.line([x + 2, y + 1.22, x + 2 + Math.cos(angle)*0.36, y + 1.22 + Math.sin(angle)*0.36], (reading.mood === 'locked') ? '#E0392B' : '#3A3D42', 0.09);
}

export default wood_boiler_draw;
