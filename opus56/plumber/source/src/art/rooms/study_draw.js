import wall_draw from './wall_draw.js';

// Books to the ceiling, a desk with a computer.
function study_draw(pen, room)
{
    const floor = room.y1;
    const colors = ['#C2563F', '#4F7F86', '#E0A84E', '#7D9B76', '#8C74AE', '#B98A5E', '#5B7FA6'];
    const x = room.x0 + 0.9;
    wall_draw(pen, room, '#E8E1CE', '#CFC4A6');
    pen.box(x, floor - 7.6, 3.5, 7.6, 0.06, '#8F6540');
    for (let row = 0; row < 5; ++row) {
        const y = floor - 7.4 + row*1.5;
        pen.box(x + 0.18, y, 3.14, 1.32, 0, '#6E4B2E');
        for (let i = 0; i < 9; ++i) {
            const h = 0.86 + ((i*5 + row*3) % 4)*0.12;
            pen.box(x + 0.22 + i*0.34, y + 1.32 - h, 0.3, h, 0.03, colors[(i*3 + row) % colors.length]);
        }
    }
    pen.box(x + 4.1, floor - 3, 4.4, 0.26, 0.05, '#A97C52');
    pen.box(x + 4.3, floor - 2.75, 0.26, 2.75, 0, '#8F6540');
    pen.box(x + 8.05, floor - 2.75, 0.26, 2.75, 0, '#8F6540');
    pen.box(x + 5.2, floor - 4.75, 2.3, 1.45, 0.1, '#3A3D42');
    pen.box(x + 5.34, floor - 4.61, 2.02, 1.17, 0.04, '#8FC1D6');
    pen.line([x + 5.6, floor - 4.2, x + 6.6, floor - 4.2], '#E9F5FA', 0.1);
    pen.line([x + 5.6, floor - 3.9, x + 7, floor - 3.9], '#E9F5FA', 0.1);
    pen.box(x + 6.2, floor - 3.3, 0.3, 0.32, 0, '#3A3D42');
}

export default study_draw;
