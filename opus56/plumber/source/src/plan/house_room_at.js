// The room of a place in the house; a slab belongs to the room under it.
function house_room_at(house, x, y)
{
    for (const room of house.rooms) {
        const is_across = (x >= room.x0) && ((x < room.x1) || (room.x1 === house.w));
        if (is_across && (y > room.y0 - 1) && (y <= room.y1)) {
            return room;
        }
    }
    return null;
}

export default house_room_at;
