// A closed red tank: a skin inside holds air over the water; the window
// shows how far the water has pushed it. Drawn round its middle, its port
// down.
function tank_draw(pen, reading)
{
    const level = reading.share;
    pen.box(-0.92, -0.8, 2.04, 1.78, 0.72, 'rgba(30,20,10,0.2)');
    pen.box(-0.22, 0.6, 0.44, 0.42, 0.06, '#8C6420');
    pen.box(-1, -0.95, 2, 1.72, 0.74, pen.fade(-1, 0, 1, 0, ['#EF6A58', '#D53F31', '#A32A20']));
    pen.box_line(-1, -0.95, 2, 1.72, 0.74, '#7C1C15', 0.08);
    pen.line([-1, -0.09, 1, -0.09], '#A32A20', 0.12);
    pen.box(-0.32, -0.66, 0.64, 1.14, 0.2, '#33211E');
    pen.box(-0.24, 0.4 - level*0.98, 0.48, level*0.98, 0.06, '#58B4E8');
    pen.line([-0.24, 0.4 - level*0.98, 0.24, 0.4 - level*0.98], '#1D1412', 0.07);
    pen.oval(-0.66, -0.46, 0.12, 0.26, 'rgba(255,255,255,0.45)');
}

export default tank_draw;
