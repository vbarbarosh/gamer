const FUR = '#E8964A';
const FUR_DARK = '#C97433';
const FUR_LIGHT = '#FBE3C4';

// The cat: walks, sits or sleeps rolled up. `way` is 1 when it looks to the
// right.
function cat_draw(pen, x, y, pose, way, time)
{
    pen.ctx.save();
    pen.ctx.translate(x, y);
    pen.ctx.scale(way, 1);
    if (pose === 'sleep') {
        sleeping_draw(pen, time);
    }
    else if (pose === 'walk') {
        walking_draw(pen, time);
    }
    else {
        sitting_draw(pen, time);
    }
    pen.ctx.restore();
}

function head_draw(pen, x, y, is_asleep, time)
{
    pen.poly([x - 0.36, y - 0.12, x - 0.32, y - 0.6, x - 0.04, y - 0.3], FUR_DARK);
    pen.poly([x + 0.36, y - 0.12, x + 0.32, y - 0.6, x + 0.04, y - 0.3], FUR_DARK);
    pen.disc(x, y, 0.4, FUR);
    pen.oval(x, y + 0.16, 0.22, 0.15, FUR_LIGHT);
    const is_blinking = is_asleep || (((time*0.27) % 1) < 0.05);
    for (const side of [-0.16, 0.16]) {
        if (is_blinking) {
            pen.arc(x + side, y - 0.04, 0.08, 0.2, Math.PI - 0.2, '#4A2E1A', 0.045);
        }
        else {
            pen.disc(x + side, y - 0.02, 0.07, '#2F4A2A');
        }
    }
    pen.disc(x, y + 0.1, 0.045, '#C2563F');
}

function sleeping_draw(pen, time)
{
    const breath = Math.sin(time*1.6)*0.035;
    pen.oval(0, -0.42 - breath, 1.05, 0.46 + breath, FUR);
    pen.line([-0.45, -0.82, -0.4, -0.55], FUR_DARK, 0.1);
    pen.line([-0.12, -0.86, -0.08, -0.6], FUR_DARK, 0.1);
    pen.line([0.2, -0.84, 0.2, -0.6], FUR_DARK, 0.1);
    head_draw(pen, 0.78, -0.42, true, time);
    pen.line([-0.95, -0.35, -0.7, -0.1, 0.1, -0.08, 0.5, -0.12], FUR_DARK, 0.2);
    for (let i = 0; i < 2; ++i) {
        const rise = (time*0.35 + i*0.5) % 1;
        pen.text('z', 1.15 + rise*0.5, -0.9 - rise*0.9, 0.34 + rise*0.24, `rgba(90,70,60,${0.8*Math.sin(rise*Math.PI)})`);
    }
}

function walking_draw(pen, time)
{
    const step = time*9;
    for (const [x, phase] of [[-0.55, 0], [-0.32, Math.PI], [0.42, Math.PI], [0.62, 0]]) {
        pen.line([x, -0.55, x + Math.sin(step + phase)*0.18, -0.06], FUR_DARK, 0.18);
    }
    pen.box(-0.82, -1.02, 1.62, 0.6, 0.3, FUR);
    pen.line([-0.76, -0.9, -1.15, -1.3, -1.1, -1.7 + Math.sin(time*3)*0.1], FUR_DARK, 0.17);
    pen.line([-0.3, -1, -0.28, -0.76], FUR_DARK, 0.1);
    pen.line([0, -1, 0.02, -0.76], FUR_DARK, 0.1);
    head_draw(pen, 0.92, -1.16, false, time);
}

function sitting_draw(pen, time)
{
    pen.line([-0.42, -0.14, -0.95, -0.16, -1.1, -0.42 + Math.sin(time*2)*0.12], FUR_DARK, 0.18);
    pen.oval(-0.08, -0.6, 0.52, 0.62, FUR);
    pen.oval(0.16, -0.55, 0.22, 0.42, FUR_LIGHT);
    pen.line([0.2, -0.4, 0.26, -0.05], FUR, 0.2);
    pen.line([-0.42, -0.86, -0.24, -0.78], FUR_DARK, 0.1);
    pen.line([-0.5, -0.6, -0.3, -0.56], FUR_DARK, 0.1);
    head_draw(pen, 0.16, -1.34, false, time);
}

export default cat_draw;
