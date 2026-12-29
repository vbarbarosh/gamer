// Smoke from the chimney while something burns in the house, leaning with
// the wind.
function smoke_draw(pen, house, strength, is_dark, time)
{
    const x = house.chimney.x;
    const y = house.roof.peak - 1.2;
    if (strength <= 0.02) {
        return;
    }
    for (let i = 0; i < 12; ++i) {
        const rise = (time*0.11 + i/12) % 1;
        const at = x + rise*rise*5 + Math.sin(rise*7 + i*2)*0.35;
        const alpha = Math.sin(Math.min(1, rise*4)*Math.PI/2)*(1 - rise)*0.6*Math.min(1, strength*2.5);
        pen.disc(at, y - rise*7, 0.35 + rise*1.7, is_dark ? `rgba(150,166,194,${alpha*0.75})` : `rgba(255,255,255,${alpha})`);
    }
}

export default smoke_draw;
