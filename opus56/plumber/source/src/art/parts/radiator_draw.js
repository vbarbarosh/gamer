import color_mix from '../color_mix.js';

const COLD_ENAMEL = '#F7F6F2';
const HOT_ENAMEL = '#F0967A';

// White enamel sections. Each blushes as its water gets hot; air keeps their
// tops cold and blue.
function radiator_draw(pen, x, y, reading, time)
{
    const temps = reading.temps;
    const count = temps.length;
    const w = count/2;
    pen.box(x + 0.1, y + 0.16, w, 2, 0.2, 'rgba(30,20,10,0.18)');
    for (let i = 0; i < count; ++i) {
        const at = x + i*0.5;
        const heat = Math.max(0, Math.min(1, (temps[i] - 24)/46));
        const color = color_mix(COLD_ENAMEL, HOT_ENAMEL, heat);
        pen.box(at + 0.03, y, 0.44, 2, 0.2, pen.fade(at, 0, at + 0.5, 0, [color_mix(color, '#FFFFFF', 0.5), color, color_mix(color, '#8A7468', 0.34)]));
        pen.box(at + 0.13, y + 0.26, 0.12, 1.36, 0.06, 'rgba(255,255,255,0.6)');
        pen.box(at + 0.3, y + 0.26, 0.05, 1.36, 0.02, 'rgba(70,46,36,0.16)');
        if (reading.air > 0) {
            pen.box(at + 0.03, y, 0.44, 0.25 + reading.air*1.5, 0.2, 'rgba(122,178,222,0.62)');
        }
    }
    pen.line([x + 0.12, y + 1.82, x + w - 0.12, y + 1.82], 'rgba(120,96,84,0.3)', 0.08);
    pen.box_line(x + 0.02, y, w - 0.04, 2, 0.2, '#A89C92', 0.06);

    // The key that lets the air out.
    pen.disc(x + w - 0.24, y + 0.2, 0.13, '#D6A443');
    pen.ring(x + w - 0.24, y + 0.2, 0.13, '#8C6420', 0.04);
    if (reading.air > 0.02) {
        for (let i = 0; i < 4; ++i) {
            const rise = (time*0.35 + i*0.27) % 1;
            pen.ring(x + 0.5 + ((i*0.77 + 0.2) % 1)*(w - 1), y + 0.9 - rise*0.7, 0.09, `rgba(255,255,255,${0.9 - rise*0.7})`, 0.045);
        }
    }
    if (reading.is_burst) {
        pen.line([x + w*0.42, y + 0.2, x + w*0.52, y + 0.75, x + w*0.44, y + 1.1, x + w*0.56, y + 1.8], '#3A2A22', 0.13);
    }
}

export default radiator_draw;
