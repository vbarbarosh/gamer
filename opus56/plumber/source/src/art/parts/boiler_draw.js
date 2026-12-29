import flame_draw from './flame_draw.js';

const LAMP_BY_MOOD = {off: '#9AA3A8', wait: '#F0B23E', lit: '#4CB86F', ready: '#4CB86F', locked: '#E0392B'};

// A white gas boiler: a window with the burner behind it, a display, a lamp
// that tells how it feels.
function boiler_draw(pen, x, y, reading, time)
{
    pen.box(x + 0.12, y + 0.16, 4, 4.95, 0.3, 'rgba(30,20,10,0.2)');
    pen.box(x + 1.35, y - 0.02, 1.3, 0.4, 0.1, '#AEB7BC');
    pen.box(x, y + 0.2, 4, 4.7, 0.32, pen.fade(x, 0, x + 4, 0, ['#FFFFFF', '#F4F5F4', '#DDE1E1']));
    pen.box_line(x, y + 0.2, 4, 4.7, 0.32, '#98A1A5', 0.09);
    pen.box(x + 0.25, y + 4.7, 0.6, 0.3, 0.05, '#6E777D');
    pen.box(x + 3.15, y + 4.7, 0.6, 0.3, 0.05, '#6E777D');

    // The burner behind its window.
    pen.box(x + 0.75, y + 2.45, 2.5, 1.65, 0.24, '#23272C');
    pen.ctx.save();
    pen.ctx.beginPath();
    pen.ctx.roundRect(x + 0.87, y + 2.57, 2.26, 1.41, 0.16);
    pen.ctx.clip();
    pen.box(x + 0.87, y + 2.57, 2.26, 1.41, 0, (reading.strength > 0) ? '#4A1D10' : '#30363C');
    flame_draw(pen, x + 0.95, y + 4, 2.1, 1.3, reading.strength, time);
    pen.box(x + 0.87, y + 3.84, 2.26, 0.16, 0, '#6E777D');
    pen.ctx.restore();
    pen.poly([x + 0.95, y + 2.65, x + 1.55, y + 2.65, x + 1.05, y + 3.8, x + 0.95, y + 3.8], 'rgba(255,255,255,0.13)');

    // Display, dial, lamp.
    pen.box(x + 0.45, y + 0.72, 1.85, 1.05, 0.14, '#27323B');
    pen.text(reading.label, x + 1.37, y + 1.28, 0.86, (reading.mood === 'locked') ? 'rgb(255,120,100)' : 'rgb(140,226,190)');
    pen.disc(x + 3, y + 1.25, 0.46, '#D3D9DB');
    pen.ring(x + 3, y + 1.25, 0.46, '#98A1A5', 0.07);
    const angle = -2.3 + reading.dial*4.6 - Math.PI/2;
    pen.line([x + 3, y + 1.25, x + 3 + Math.cos(angle)*0.34, y + 1.25 + Math.sin(angle)*0.34], '#C4602F', 0.12);
    const color = LAMP_BY_MOOD[reading.mood];
    const is_blinking = (reading.mood === 'locked') || (reading.mood === 'wait');
    if (!is_blinking || (Math.sin(time*7) > -0.2)) {
        pen.ctx.globalAlpha = 0.35;
        pen.disc(x + 0.62, y + 2.1, 0.26, color);
        pen.ctx.globalAlpha = 1;
        pen.disc(x + 0.62, y + 2.1, 0.13, color);
    }
}

export default boiler_draw;
