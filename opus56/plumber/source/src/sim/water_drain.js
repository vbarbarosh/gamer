const SEEP = 0.03;
const DRAIN = 0.12;

// Water on a floor seeps into the rooms under it, and leaves the lowest ones
// through the drain.
function water_drain(sim, dt)
{
    for (const room of sim.rooms) {
        if (room.water <= 0) {
            room.water = 0;
            continue;
        }
        if (room.below.length === 0) {
            room.water = Math.max(0, room.water - DRAIN*dt);
            continue;
        }
        const width = room.below.reduce((sum, v) => sum + v.across, 0);
        const seeps = room.water*(1 - Math.exp(-SEEP*dt));
        room.water -= seeps;
        for (const link of room.below) {
            link.other.water += seeps*link.across/width;
        }
    }
}

export default water_drain;
