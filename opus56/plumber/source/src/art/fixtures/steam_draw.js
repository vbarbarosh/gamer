// Warm steam: soft rings of white that rise, widen and fade.
function steam_draw(pen, x, y, wide, strength, time)
{
    for (let i = 0; i < 6; ++i) {
        const rise = (time*0.32 + i/6) % 1;
        const at = x + Math.sin(i*2.3 + time*0.7)*wide*0.5 + Math.sin(time + i)*0.15;
        pen.disc(at, y - rise*2.6, 0.25 + rise*0.6, `rgba(255,255,255,${strength*0.34*Math.sin(rise*Math.PI)})`);
    }
}

export default steam_draw;
