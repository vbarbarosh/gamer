import wall_draw from './wall_draw.js';

// Tiles up to the shoulder; the shower, the basin and the toilet are
// fixtures.
function bath_draw(pen, room)
{
    const w = room.x1 - room.x0;
    const top = room.y0 + 2.6;
    wall_draw(pen, room, '#E8F3F2', null);
    pen.box(room.x0, top, w, room.y1 - top, 0, '#CFE4E6');
    for (let x = room.x0; x <= room.x1; x += 0.9) {
        pen.box(x, top, 0.06, room.y1 - top, 0, 'rgba(255,255,255,0.65)');
    }
    for (let y = top; y < room.y1; y += 0.9) {
        pen.box(room.x0, y, w, 0.06, 0, 'rgba(255,255,255,0.65)');
    }
    pen.box(room.x0, top - 0.22, w, 0.26, 0, '#6FA9B2');
    pen.box(room.x0, room.y1 - 0.3, w, 0.3, 0, '#A9C9CE');
}

export default bath_draw;
