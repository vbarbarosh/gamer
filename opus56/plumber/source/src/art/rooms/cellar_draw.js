import noise_at from '../noise_at.js';
import wall_draw from './wall_draw.js';

// Bare bricks with old plaster on them, a drain in the floor.
function cellar_draw(pen, room)
{
    const ctx = pen.ctx;
    const w = room.x1 - room.x0;
    wall_draw(pen, room, '#D9CFC2', null);
    ctx.strokeStyle = pen.tone('#C4B8A8');
    ctx.lineWidth = 0.06;
    ctx.beginPath();
    for (let row = 0; row < 18; ++row) {
        const y = room.y0 + row*0.52;
        ctx.moveTo(room.x0, y);
        ctx.lineTo(room.x1, y);
        for (let x = room.x0 + ((row % 2) ? 0.55 : 1.1); x < room.x1; x += 1.1) {
            ctx.moveTo(x, y);
            ctx.lineTo(x, y + 0.52);
        }
    }
    ctx.stroke();
    for (let i = 0; i < 30; ++i) {
        const row = Math.floor(noise_at(i + 17)*17);
        const x = room.x0 + ((row % 2) ? 0.55 : 0) + Math.floor(noise_at(i + 71)*w/1.1)*1.1;
        pen.box(x + 0.06, room.y0 + row*0.52 + 0.06, 0.98, 0.4, 0.04, ['#C98F74', '#CDB9A3', '#BFA58D'][i % 3]);
    }
    pen.box(room.x0, room.y1 - 0.2, w, 0.2, 0, 'rgba(60,46,36,0.28)');
}

export default cellar_draw;
