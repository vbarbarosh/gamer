const HIGH = 1.1;
const RISE = 1.9;

// Warm air that rises from a radiator, up to the ceiling at `top`.
function heat_waves_draw(pen, x, y, w, top, strength, time)
{
    if (strength < 0.08) {
        return;
    }
    for (let i = 0, end = Math.max(2, Math.round(w*0.8)); i < end; ++i) {
        const at = x + (i + 0.5)*w/end;
        const rise = (time*0.36 + i*0.37) % 1;
        const from = y - 0.25 - rise*RISE;
        if (from - HIGH < top) {
            continue;
        }
        const points = [];
        for (let j = 0; j <= 8; ++j) {
            points.push(at + Math.sin(j*0.8 + time*2.2 + i*1.7)*0.15, from - j*HIGH/8);
        }
        pen.line(points, `rgba(240,112,62,${Math.sin(rise*Math.PI)*0.5*Math.min(1, strength)})`, 0.11);
    }
}

export default heat_waves_draw;
