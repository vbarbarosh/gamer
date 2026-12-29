import metals from '../metals.js';

const DRAW_BY_KIND = {safety_valve, air_vent, gauge, plug};

// What hangs on a pipe by one end. Drawn standing up from 0, 0.
function stub_draw(pen, kind, reading, time)
{
    DRAW_BY_KIND[kind](pen, reading, time);
}

function safety_valve(pen, reading)
{
    const {brass} = metals;
    const lift = reading.is_open ? 0.12 : 0;
    pen.box(-0.17, -0.72, 0.34, 0.62, 0.04, brass.body);
    pen.box(-0.34, -1.02, 0.68, 0.5, 0.1, pen.fade(-0.34, 0, 0.34, 0, [brass.light, brass.body, brass.edge]));
    pen.box(0.22, -0.92, 0.42, 0.28, 0.06, brass.edge);
    pen.box(-0.32, -1.52 - lift, 0.64, 0.52, 0.16, pen.fade(-0.32, 0, 0.32, 0, ['#F26B5B', '#D53F31', '#8E211A']));
    pen.line([-0.12, -1.5 - lift, -0.12, -1.06 - lift], 'rgba(255,255,255,0.3)', 0.06);
    pen.box_line(-0.34, -1.02, 0.68, 0.5, 0.1, brass.edge, 0.05);
}

function air_vent(pen, reading, time)
{
    const {brass} = metals;
    pen.box(-0.15, -0.5, 0.3, 0.4, 0.03, brass.body);
    pen.box(-0.36, -1.38, 0.72, 0.95, 0.16, pen.fade(-0.36, 0, 0.36, 0, [brass.light, brass.body, brass.edge]));
    pen.box_line(-0.36, -1.38, 0.72, 0.95, 0.16, brass.edge, 0.05);
    pen.box(-0.13, -1.62, 0.26, 0.28, 0.06, brass.edge);
    pen.line([-0.36, -1.12, 0.36, -1.12], brass.edge, 0.05);
    if (reading.is_open) {
        for (let i = 0; i < 4; ++i) {
            const rise = (time*0.9 + i*0.25) % 1;
            pen.ring(Math.sin(i*2.4 + time)*0.2, -1.75 - rise*1.1, 0.08 + rise*0.08, `rgba(255,255,255,${0.95 - rise*0.9})`, 0.05);
        }
    }
}

function gauge(pen, reading)
{
    const share = Math.max(0, Math.min(1, reading.pressure/600));
    const angle = -2.3 + share*4.6 - Math.PI/2;
    pen.box(-0.14, -0.5, 0.28, 0.4, 0.03, metals.brass.body);
    pen.disc(0.06, -1.14, 0.78, 'rgba(30,20,10,0.18)');
    pen.disc(0, -1.2, 0.76, '#5B656B');
    pen.disc(0, -1.2, 0.65, '#FFFDF6');
    pen.arc(0, -1.2, 0.5, Math.PI*0.72, Math.PI*1.42, '#4CB86F', 0.1);
    pen.arc(0, -1.2, 0.5, Math.PI*1.46, Math.PI*1.72, '#F0B23E', 0.1);
    pen.arc(0, -1.2, 0.5, Math.PI*1.76, Math.PI*2.28, '#E0392B', 0.1);
    pen.line([0, -1.2, Math.cos(angle)*0.46, -1.2 + Math.sin(angle)*0.46], '#23272C', 0.09);
    pen.disc(0, -1.2, 0.1, '#23272C');
}

function plug(pen)
{
    const {brass} = metals;
    pen.box(-0.32, -0.36, 0.64, 0.46, 0.1, pen.fade(-0.32, 0, 0.32, 0, [brass.light, brass.body, brass.edge]));
    pen.box_line(-0.32, -0.36, 0.64, 0.46, 0.1, brass.edge, 0.05);
    pen.box(-0.2, -0.56, 0.4, 0.24, 0.05, brass.body);
    pen.box_line(-0.2, -0.56, 0.4, 0.24, 0.05, brass.edge, 0.05);
}

export default stub_draw;
