// Every room gets what its radiators and pipes gave, and loses to the cold
// and to its neighbours.
function rooms_warm(sim, dt)
{
    for (const room of sim.rooms) {
        room.change = room.gain - room.loss*(room.temp - room.still)*dt;
        room.power = room.gain/dt;
    }
    for (const room of sim.rooms) {
        for (const link of room.links) {
            const heat = link.loss*(link.other.temp - room.temp)*dt;
            room.change += heat;
            link.other.change -= heat;
        }
    }
    for (const room of sim.rooms) {
        room.temp += room.change/room.holds;
    }
}

export default rooms_warm;
