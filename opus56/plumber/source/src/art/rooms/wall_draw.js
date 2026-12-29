// The wall behind a room: its colour, a skirting board and a floor edge.
function wall_draw(pen, room, color, skirting)
{
    const w = room.x1 - room.x0;
    pen.box(room.x0, room.y0 - 0.1, w, room.y1 - room.y0 + 0.2, 0, color);
    if (skirting) {
        pen.box(room.x0, room.y1 - 0.5, w, 0.5, 0, skirting);
        pen.box(room.x0, room.y1 - 0.52, w, 0.07, 0, 'rgba(70,50,30,0.2)');
    }
}

export default wall_draw;
