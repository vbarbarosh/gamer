import noise_at from '../noise_at.js';
import wall_draw from './wall_draw.js';

// A bunk bed, a rocket on the wall, toys on the floor.
function kids_draw(pen, room)
{
    const floor = room.y1;
    const x = room.x0 + 0.5;
    wall_draw(pen, room, '#D8E8F6', '#BDD3E6');
    for (let i = 0; i < 26; ++i) {
        const at = room.x0 + noise_at(i + 3)*(room.x1 - room.x0);
        const y = room.y0 + 0.3 + noise_at(i + 63)*5;
        star_draw(pen, at, y, 0.12 + noise_at(i + 120)*0.1, '#F5D67F');
    }
    pen.box(x, floor - 6.4, 0.3, 6.4, 0.08, '#D99A4E');
    pen.box(x + 4.1, floor - 6.4, 0.3, 6.4, 0.08, '#D99A4E');
    for (const y of [floor - 1.5, floor - 4.7]) {
        pen.box(x, y, 4.4, 0.32, 0.06, '#C98640');
        pen.box(x + 0.32, y - 0.62, 3.76, 0.66, 0.18, '#FFFDF8');
        pen.box(x + 1.25, y - 0.78, 2.84, 0.82, 0.18, (y > floor - 3) ? '#4E9AC8' : '#E0764F');
    }
    for (let i = 0; i < 5; ++i) {
        pen.line([x + 3.4, floor - 1.9 - i*0.68, x + 4.1, floor - 1.9 - i*0.68], '#D99A4E', 0.14);
    }
    rocket_draw(pen, x + 1.5, room.y0 + 0.62);

    // Blocks and a ball.
    pen.box(room.x1 - 2.3, floor - 0.72, 0.72, 0.72, 0.08, '#E0764F');
    pen.box(room.x1 - 1.5, floor - 0.72, 0.72, 0.72, 0.08, '#5CB08A');
    pen.box(room.x1 - 1.95, floor - 1.44, 0.72, 0.72, 0.08, '#F0C04E');
    pen.disc(x + 5.35, floor - 0.42, 0.42, '#E2564A');
    pen.arc(x + 5.35, floor - 0.42, 0.42, -0.6, 0.9, '#FFFFFF', 0.12);
}

function star_draw(pen, x, y, r, color)
{
    const points = [];
    for (let i = 0; i < 10; ++i) {
        const far = (i % 2) ? r*0.45 : r;
        points.push(x + Math.sin(i*Math.PI/5)*far, y - Math.cos(i*Math.PI/5)*far);
    }
    pen.poly(points, color);
}

function rocket_draw(pen, x, y)
{
    pen.poly([x - 0.4, y + 0.9, x - 0.75, y + 1.5, x - 0.4, y + 1.35], '#E0764F');
    pen.poly([x + 0.4, y + 0.9, x + 0.75, y + 1.5, x + 0.4, y + 1.35], '#E0764F');
    pen.oval(x, y + 0.6, 0.42, 0.95, '#FBFBFB');
    pen.poly([x - 0.3, y, x + 0.3, y, x, y - 0.42], '#E0764F');
    pen.disc(x, y + 0.45, 0.18, '#4E9AC8');
    pen.poly([x - 0.2, y + 1.45, x + 0.2, y + 1.45, x, y + 1.85], '#F0C04E');
}

export default kids_draw;
