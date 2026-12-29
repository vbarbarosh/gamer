import flame_draw from './flame_draw.js';

// A white box on the wall that lights when a hot tap opens.
function water_heater_draw(pen, x, y, reading, time)
{
    pen.box(x + 0.1, y + 0.14, 4, 3.9, 0.3, 'rgba(30,20,10,0.18)');
    pen.box(x, y, 4, 3.9, 0.3, pen.fade(x, 0, x + 4, 0, ['#FFFFFF', '#F1F5F6', '#D7DFE2']));
    pen.box_line(x, y, 4, 3.9, 0.3, '#98A1A5', 0.08);
    pen.box(x + 0.9, y + 2.1, 2.2, 1, 0.2, '#23272C');
    pen.ctx.save();
    pen.ctx.beginPath();
    pen.ctx.roundRect(x + 1, y + 2.2, 2, 0.8, 0.12);
    pen.ctx.clip();
    pen.box(x + 1, y + 2.2, 2, 0.8, 0, (reading.strength > 0) ? '#172A4C' : '#30363C');
    flame_draw(pen, x + 1.05, y + 3.02, 1.9, 0.85, reading.strength, time);
    pen.ctx.restore();
    pen.box(x + 1.05, y + 0.55, 1.9, 0.98, 0.14, '#27323B');
    pen.text(reading.label, x + 2, y + 1.07, 0.8, 'rgb(140,206,236)');
    pen.disc(x + 1, y + 3.55, 0.15, '#3A93DC');
    pen.disc(x + 3, y + 3.55, 0.15, '#E8602D');
}

export default water_heater_draw;
