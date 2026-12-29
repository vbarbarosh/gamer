import metals from '../metals.js';

const DRAW_BY_KIND = {ball_valve, balancing_valve, thermostatic_valve, check_valve, pressure_reducer};

// What sits on a straight pipe. Drawn round 0, 0 on a pipe that runs from
// left to right.
function valve_draw(pen, kind, reading)
{
    DRAW_BY_KIND[kind](pen, reading);
}

function body_draw(pen, wide, high)
{
    const {brass} = metals;
    pen.box(-wide + 0.08, -high + 0.12, wide*2, high*2, 0.16, 'rgba(30,20,10,0.2)');
    pen.box(-wide, -high, wide*2, high*2, 0.16, pen.fade(0, -high, 0, high, [brass.light, brass.body, brass.edge]));
    pen.box_line(-wide, -high, wide*2, high*2, 0.16, brass.edge, 0.06);
    pen.box(-wide - 0.1, -high - 0.06, 0.28, high*2 + 0.12, 0.05, brass.body);
    pen.box(wide - 0.18, -high - 0.06, 0.28, high*2 + 0.12, 0.05, brass.body);
    pen.box_line(-wide - 0.1, -high - 0.06, 0.28, high*2 + 0.12, 0.05, brass.edge, 0.05);
    pen.box_line(wide - 0.18, -high - 0.06, 0.28, high*2 + 0.12, 0.05, brass.edge, 0.05);
}

// The lever lies along the pipe when it is open, across when it is shut.
function ball_valve(pen, reading)
{
    const angle = (1 - reading.opening)*Math.PI/2;
    const ctx = pen.ctx;
    body_draw(pen, 0.68, 0.38);
    ctx.save();
    ctx.rotate(-angle);
    pen.box(-0.14, -0.13, 1.32, 0.3, 0.12, 'rgba(30,20,10,0.25)');
    pen.box(-0.18, -0.18, 1.32, 0.32, 0.13, (reading.opening > 0.5) ? '#E0453A' : '#A8261D');
    pen.box(0.2, -0.12, 0.85, 0.09, 0.04, 'rgba(255,255,255,0.35)');
    ctx.restore();
    pen.disc(0, -0.02, 0.2, '#B4BDC2');
    pen.ring(0, -0.02, 0.2, '#6E777D', 0.05);
}

function balancing_valve(pen, reading)
{
    const angle = -Math.PI*0.75 + reading.opening*Math.PI*1.5 - Math.PI/2;
    body_draw(pen, 0.62, 0.36);
    pen.disc(0.05, -0.04, 0.58, 'rgba(30,20,10,0.22)');
    pen.disc(0, -0.1, 0.58, pen.fade(-0.4, -0.5, 0.4, 0.4, ['#5FA4E0', '#2F74BE', '#1F5590']));
    pen.ring(0, -0.1, 0.58, '#17406E', 0.06);
    for (let i = 0; i < 7; ++i) {
        const at = -Math.PI*0.75 + i*Math.PI*0.25 - Math.PI/2;
        pen.line([Math.cos(at)*0.46, Math.sin(at)*0.46 - 0.1, Math.cos(at)*0.52, Math.sin(at)*0.52 - 0.1], '#CFE4F7', 0.06);
    }
    pen.line([0, -0.1, Math.cos(angle)*0.4, Math.sin(angle)*0.4 - 0.1], '#FFFFFF', 0.12);
}

function thermostatic_valve(pen, reading)
{
    body_draw(pen, 0.6, 0.34);
    pen.box(-0.44, -1.26, 0.96, 1.12, 0.2, 'rgba(30,20,10,0.18)');
    pen.box(-0.5, -1.34, 1, 1.12, 0.22, pen.fade(-0.5, 0, 0.5, 0, ['#FFFFFF', '#F3F4F2', '#CDD3D4']));
    pen.box_line(-0.5, -1.34, 1, 1.12, 0.22, '#98A1A5', 0.06);
    pen.box(-0.5, -0.5, 1, 0.16, 0, (reading.opening > 0.1) ? '#E8602D' : '#4A90C8');
    pen.text(String(reading.set), 0, -0.86, 0.62, '#3A4650');
}

function check_valve(pen)
{
    body_draw(pen, 0.66, 0.4);
    pen.line([-0.36, 0, 0.12, 0], '#6B4A12', 0.13);
    pen.poly([0.08, -0.24, 0.42, 0, 0.08, 0.24], '#6B4A12');
}

function pressure_reducer(pen, reading)
{
    const {brass} = metals;
    body_draw(pen, 0.62, 0.36);
    pen.poly([-0.42, -0.3, 0.42, -0.3, 0.3, -1.05, -0.3, -1.05], pen.fade(-0.42, 0, 0.42, 0, [brass.light, brass.body, brass.edge]));
    pen.box(-0.2, -1.3, 0.4, 0.28, 0.06, '#3A4650');
    pen.disc(0, 0.02, 0.33, '#FFFDF6');
    pen.ring(0, 0.02, 0.33, '#5B656B', 0.06);
    const angle = -2.3 + Math.min(1, reading.set/600)*4.6 - Math.PI/2;
    pen.line([0, 0.02, Math.cos(angle)*0.23, 0.02 + Math.sin(angle)*0.23], '#C4602F', 0.07);
}

export default valve_draw;
