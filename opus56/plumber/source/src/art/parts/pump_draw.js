// A round green pump with its wheel behind glass and an arrow for the way it
// pushes. Drawn round 0, 0, pushing to the right.
function pump_draw(pen, reading, time)
{
    pen.disc(0.1, 0.14, 0.92, 'rgba(30,20,10,0.22)');
    pen.box(-0.98, -0.42, 0.3, 0.84, 0.08, '#454C54');
    pen.box(0.68, -0.42, 0.3, 0.84, 0.08, '#454C54');
    pen.disc(0, 0, 0.88, pen.fade(-0.6, -0.7, 0.6, 0.7, ['#4FB57F', '#2C8A5A', '#1F6E46']));
    pen.ring(0, 0, 0.88, '#17512F', 0.08);
    pen.disc(0, 0, 0.55, '#1C2B28');
    for (let i = 0; i < 5; ++i) {
        const angle = reading.turn + i*Math.PI*0.4;
        pen.line([Math.cos(angle)*0.12, Math.sin(angle)*0.12, Math.cos(angle + 0.5)*0.46, Math.sin(angle + 0.5)*0.46], '#DDE6E3', 0.12);
    }
    pen.disc(0, 0, 0.13, '#9FB0AA');
    pen.arc(0, 0, 0.7, -2.6, -0.54, '#F2F8F4', 0.1);
    pen.poly([0.72, -0.62, 0.72, -0.2, 0.42, -0.48], '#F2F8F4');
    if (reading.is_dry && (Math.sin(time*7) > 0)) {
        pen.disc(-0.62, 0.62, 0.15, '#F0B23E');
    }
}

export default pump_draw;
