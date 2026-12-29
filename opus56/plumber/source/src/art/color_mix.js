// The colour on the way from one #RRGGBB to another, `t` from 0 to 1.
function color_mix(a, b, t)
{
    const from = parseInt(a.slice(1), 16);
    const to = parseInt(b.slice(1), 16);
    let out = '#';

    for (const shift of [16, 8, 0]) {
        const v = (from >> shift) & 255;
        const vv = (to >> shift) & 255;
        out += Math.round(v + (vv - v)*t).toString(16).padStart(2, '0');
    }
    return out;
}

export default color_mix;
