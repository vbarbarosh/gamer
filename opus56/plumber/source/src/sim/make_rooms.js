const COMFORT_RISE = 16;

// The rooms of a house as the heat sees them. `loss` is what a room loses to
// the cold for one degree over the unheated house: about 0.9 kW for a middle
// room at 21 degrees, more for a long one, an outer one, one with windows.
function make_rooms(house, start_temp)
{
    const out = house.rooms.map(function (room) {
        const w = room.x1 - room.x0;
        const sides = (room.x0 === 0 ? 1 : 0) + (room.x1 === house.w ? 1 : 0);
        const windows = (room.windows || []).length;
        const is_under_ground = (room.y0 >= house.ground);
        const is_attic = (room.kind === 'attic');
        const loss = (0.045*w + 0.2*sides + 0.1*windows)/COMFORT_RISE;
        return {
            uid: room.uid, room, w,
            loss: is_attic ? 0.12 : (is_under_ground ? loss*0.6 : loss),
            still: (room.temp === undefined) ? start_temp : room.temp,
            holds: is_attic ? 5 : 0.22*w,
            temp: (room.temp === undefined) ? start_temp : room.temp,
            power: 0, gain: 0, change: 0, water: 0, links: [], below: [],
        };
    });
    for (let i = 0, ii = out.length; i < ii; ++i) {
        for (let j = i + 1, jj = out.length; j < jj; ++j) {
            rooms_link(out[i], out[j]);
        }
    }
    return out;
}

function rooms_link(a, b)
{
    const is_beside = (a.room.y1 === b.room.y1) && ((a.room.x1 === b.room.x0) || (a.room.x0 === b.room.x1));
    const across = Math.min(a.room.x1, b.room.x1) - Math.max(a.room.x0, b.room.x0);
    if (is_beside) {
        a.links.push({other: b, loss: 0.004});
        return;
    }
    if (across <= 0) {
        return;
    }
    const is_a_above = (a.room.y1 + 1 === b.room.y0);
    const is_b_above = (b.room.y1 + 1 === a.room.y0);
    if (is_a_above || is_b_above) {
        const upper = is_a_above ? a : b;
        a.links.push({other: b, loss: 0.0007*across});
        upper.below.push({other: is_a_above ? b : a, across});
    }
}

export default make_rooms;
