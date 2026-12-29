import water_color from '../water_color.js';

// Water falling from a tap: as wide as it is strong, with light moving in it.
function stream_draw(pen, x, y, low, flow, temp, time)
{
    const wide = Math.min(0.42, 0.1 + flow*0.035);
    if (flow < 0.3) {
        return;
    }
    pen.ctx.globalAlpha = 0.85;
    pen.line([x, y, x, low], water_color(temp), wide);
    pen.ctx.globalAlpha = 1;
    pen.ctx.setLineDash([0.22, 0.34]);
    pen.ctx.lineDashOffset = -time*5;
    pen.line([x - wide*0.15, y, x - wide*0.15, low], 'rgba(255,255,255,0.7)', wide*0.3);
    pen.ctx.setLineDash([]);
    for (let i = 0; i < 4; ++i) {
        const rise = (time*2.4 + i*0.25) % 1;
        const side = (i % 2) ? 1 : -1;
        pen.disc(x + side*(0.12 + rise*0.42), low - Math.sin(rise*Math.PI)*0.3, 0.06, 'rgba(255,255,255,0.85)');
    }
}

export default stream_draw;
