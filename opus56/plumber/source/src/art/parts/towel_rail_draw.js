import color_mix from '../color_mix.js';

// A ladder of tubes with a towel over it.
function towel_rail_draw(pen, x, y, reading)
{
    const temps = reading.temps;
    pen.line([x + 0.35, y + 0.35, x + 0.35, y + 4.1], 'rgba(30,20,10,0.16)', 0.26);
    pen.line([x + 1.95, y + 0.35, x + 1.95, y + 4.1], 'rgba(30,20,10,0.16)', 0.26);
    for (let i = 0; i < 7; ++i) {
        const color = color_at(temps[Math.min(temps.length - 1, Math.floor(i*temps.length/7))]);
        pen.line([x + 0.25, y + 0.45 + i*0.52, x + 1.75, y + 0.45 + i*0.52], '#8E989D', 0.3);
        pen.line([x + 0.25, y + 0.45 + i*0.52, x + 1.75, y + 0.45 + i*0.52], color, 0.2);
    }
    for (const [at, temp] of [[x + 0.2, temps[0]], [x + 1.8, temps[temps.length - 1]]]) {
        pen.line([at, y + 0.2, at, y + 3.9], '#8E989D', 0.36);
        pen.line([at, y + 0.2, at, y + 3.9], color_at(temp), 0.25);
        pen.line([at - 0.05, y + 0.3, at - 0.05, y + 3.8], 'rgba(255,255,255,0.65)', 0.06);
    }
    pen.box(x + 0.42, y + 0.8, 1.15, 1.75, 0.1, '#E58A5C');
    pen.box(x + 0.42, y + 2.15, 1.15, 0.16, 0, '#FFF3E2');
    pen.box(x + 0.42, y + 0.8, 1.15, 0.18, 0.08, '#C9703F');
}

function color_at(temp)
{
    return color_mix('#EEF2F3', '#F0967A', Math.max(0, Math.min(1, (temp - 24)/46)));
}

export default towel_rail_draw;
