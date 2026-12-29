import noise_at from '../noise_at.js';

const FROST_BELOW = 11;
const WARM_FROM = 18;

// The feel of a room: blue and frost on its panes while it is cold, a warm
// shine when it is not.
function room_air_draw(pen, sim, is_dark)
{
    for (const item of sim.rooms) {
        const {room, temp} = item;
        if (room.kind === 'attic') {
            continue;
        }
        const w = room.x1 - room.x0;
        const h = room.y1 - room.y0;
        const cold = Math.max(0, Math.min(1, (14 - temp)/12));
        const warm = Math.max(0, Math.min(1, (temp - WARM_FROM)/9));
        if (cold > 0.02) {
            pen.box(room.x0, room.y0, w, h, 0, `rgba(96,150,214,${cold*(is_dark ? 0.2 : 0.26)})`);
        }
        if (warm > 0.02) {
            pen.box(room.x0, room.y0, w, h, 0, pen.fade(0, room.y0, 0, room.y1, [`rgba(255,170,84,${warm*0.1})`, `rgba(255,140,60,${warm*0.24})`]));
        }
        for (const pane of room.windows || []) {
            frost_draw(pen, room, pane, Math.max(0, Math.min(1, (FROST_BELOW - temp)/5)));
        }
    }
}

// Ice grows from the lower corners of a pane.
function frost_draw(pen, room, pane, strength)
{
    const ctx = pen.ctx;
    const x = pane.x;
    const y = room.y0 + pane.y;
    if (strength <= 0.02) {
        return;
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, pane.w, pane.h);
    ctx.clip();
    ctx.globalAlpha = strength*0.9;
    pen.box(x, y, pane.w, pane.h, 0, 'rgba(236,246,252,0.32)');
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 0.07;
    ctx.beginPath();
    for (const side of [0, 1]) {
        for (let i = 0; i < 7; ++i) {
            const angle = (side ? Math.PI : 0) + (side ? 1 : -1)*(0.12 + i*0.21);
            const long = (0.7 + noise_at(i + side*9)*1.1)*(0.5 + strength*0.6);
            const at = {x: side ? x + pane.w : x, y: y + pane.h};
            ctx.moveTo(at.x, at.y);
            ctx.lineTo(at.x + Math.cos(angle)*long, at.y + Math.sin(angle)*long);
            for (const part of [0.45, 0.7]) {
                const px = at.x + Math.cos(angle)*long*part;
                const py = at.y + Math.sin(angle)*long*part;
                for (const turn of [-0.7, 0.7]) {
                    ctx.moveTo(px, py);
                    ctx.lineTo(px + Math.cos(angle + turn)*0.26, py + Math.sin(angle + turn)*0.26);
                }
            }
        }
    }
    ctx.stroke();
    ctx.restore();
}

export default room_air_draw;
