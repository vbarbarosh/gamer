import wall_draw from './wall_draw.js';

// The front door, coats on their hooks.
function hall_draw(pen, room)
{
    const floor = room.y1;
    const x = room.x0 + 2.1;
    wall_draw(pen, room, '#EFE2D3', '#D8C6B0');
    pen.box(x - 0.25, floor - 7.35, 3.5, 7.35, 0.08, '#F8F4EC');
    pen.box(x, floor - 7.1, 3, 7.1, 0.06, '#B5523C');
    pen.box(x + 0.4, floor - 6.6, 2.2, 1.6, 0.08, '#CFE4F0');
    pen.box(x + 1.44, floor - 6.6, 0.12, 1.6, 0, '#B5523C');
    pen.box(x + 0.4, floor - 4.4, 2.2, 1.7, 0.08, '#A04632');
    pen.box(x + 0.4, floor - 2.3, 2.2, 1.7, 0.08, '#A04632');
    pen.disc(x + 2.65, floor - 3.55, 0.16, '#E2C27A');
    pen.oval(x + 1.5, floor - 0.06, 1.9, 0.14, '#8C7A5E');
    pen.line([room.x0 + 0.45, room.y0 + 2.5, room.x0 + 1.5, room.y0 + 2.5], '#8F6540', 0.18);
    pen.poly([room.x0 + 0.55, room.y0 + 2.6, room.x0 + 1.45, room.y0 + 2.6, room.x0 + 1.65, room.y0 + 5.6, room.x0 + 0.4, room.y0 + 5.6], '#4F7F86');
    pen.line([room.x0 + 1, room.y0 + 2.8, room.x0 + 1.02, room.y0 + 5.5], 'rgba(20,40,46,0.35)', 0.07);
}

export default hall_draw;
