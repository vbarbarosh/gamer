import noise_at from '../noise_at.js';
import wall_draw from './wall_draw.js';

// A big old bed, a portrait, flowers on the wallpaper.
function bedroom_draw(pen, room)
{
    const floor = room.y1;
    const x = room.x0 + 0.5;
    wall_draw(pen, room, '#E9E0EF', '#D2C5DC');
    for (let i = 0; i < 70; ++i) {
        const at = room.x0 + 0.5 + (i % 12)*1.05 + ((Math.floor(i/12) % 2) ? 0.5 : 0);
        const y = room.y0 + 0.7 + Math.floor(i/12)*1.35;
        pen.disc(at, y, 0.1, (noise_at(i) > 0.5) ? '#CDB6DA' : '#DCA9BC');
    }
    pen.box(x, floor - 3.9, 0.45, 3.9, 0.14, '#7F5637');
    pen.box(x + 4.6, floor - 2.4, 0.4, 2.4, 0.14, '#7F5637');
    pen.box(x + 0.3, floor - 1.5, 4.4, 0.75, 0.08, '#8F6540');
    pen.box(x + 0.4, floor - 2.25, 4.2, 0.85, 0.24, '#F6F1EA');
    pen.box(x + 1.5, floor - 2.4, 3.15, 1.15, 0.24, '#8C74AE');
    pen.box(x + 1.5, floor - 2.4, 0.55, 1.15, 0.16, '#F6F1EA');
    for (let i = 0; i < 3; ++i) {
        pen.disc(x + 2.6 + i*0.75, floor - 1.85, 0.16, '#C9B4E0');
    }
    pen.box(x + 0.5, floor - 2.75, 1.05, 0.6, 0.24, '#FFFDF8');
    pen.oval(x + 7.6, floor - 0.06, 2.6, 0.16, '#B79CCB');
    pen.box(x + 1, room.y0 + 2.2, 1.5, 1.9, 0.06, '#B98A5E');
    pen.box(x + 1.18, room.y0 + 2.38, 1.14, 1.54, 0, '#F3EADC');
    pen.disc(x + 1.75, room.y0 + 2.95, 0.28, '#C98B7A');
    pen.oval(x + 1.75, room.y0 + 3.65, 0.42, 0.34, '#7F93A8');
}

export default bedroom_draw;
