import heat_color from '../pipes/heat_color.js';

// What a heat camera would see: every room in the colour of its warmth, the
// radiators and the people shining in it.
function heat_view_draw(pen, house, sim, view)
{
    const ctx = pen.ctx;
    ctx.save();
    ctx.globalAlpha = 0.74;
    pen.box(view.x0, view.y0, view.x1 - view.x0, view.y1 - view.y0, 0, '#070718');
    ctx.globalAlpha = 0.86;
    for (const item of sim.rooms) {
        const {room, temp} = item;
        if (room.kind === 'attic') {
            continue;
        }
        const upper = heat_color(temp + 1.6);
        const lower = heat_color(temp - 1.6);
        pen.box(room.x0, room.y0, room.x1 - room.x0, room.y1 - room.y0, 0, pen.fade(0, room.y0, 0, room.y1, [upper, heat_color(temp), lower]));
    }
    for (const run of sim.net.runs) {
        if ((run.kind === 'radiator') && (run.filled_a + run.filled_b >= run.cells.length)) {
            const temp = run.cells.reduce((sum, v) => sum + v.temp, 0)/run.cells.length;
            const {room} = run.cells[0];
            const x = (run.a.x + run.b.x)/2;
            const y = run.part.y + 1;
            const r = 6.5;
            ctx.save();
            ctx.beginPath();
            ctx.rect(room.x0, room.y0, room.x1 - room.x0, room.y1 - room.y0);
            ctx.clip();
            ctx.globalAlpha = Math.min(0.75, Math.max(0, (temp - 20)/50));
            pen.disc(x, y, r, pen.glow(x, y, r, ['rgba(255,214,90,0.95)', 'rgba(245,138,44,0.6)', 'rgba(221,74,74,0)']));
            ctx.restore();
        }
    }
    ctx.restore();
}

export default heat_view_draw;
