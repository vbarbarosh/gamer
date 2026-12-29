const DEPTH_OF_LITRE = 0.5;
const DEEPEST = 3.2;

// Water that stands on a floor, and what drips through it into the room
// below.
function puddles_draw(pen, sim, time)
{
    for (const item of sim.rooms) {
        const {room} = item;
        const depth = Math.min(DEEPEST, item.water/item.w*DEPTH_OF_LITRE);
        if (depth > 0.02) {
            puddle_draw(pen, room, depth, time);
        }
        for (const link of (item.water > 0.6) ? item.below : []) {
            drips_draw(pen, room, link.other.room, Math.min(1, item.water/6), time);
        }
    }
}

function puddle_draw(pen, room, depth, time)
{
    const points = [room.x1, room.y1 + 0.04, room.x0, room.y1 + 0.04];
    const top = [];
    for (let x = room.x0; x <= room.x1; x += 0.5) {
        const y = room.y1 - depth + Math.sin(x*1.1 + time*2.2)*0.05*Math.min(1, depth*3) + Math.sin(x*2.7 - time*3)*0.025*Math.min(1, depth*3);
        points.push(x, y);
        top.push(x, y);
    }
    pen.poly(points, 'rgba(66,150,214,0.5)');
    pen.line(top, 'rgba(226,244,255,0.85)', 0.07);
}

function drips_draw(pen, upper, lower, strength, time)
{
    const x0 = Math.max(upper.x0, lower.x0) + 0.8;
    const x1 = Math.min(upper.x1, lower.x1) - 0.8;
    const count = Math.max(1, Math.round((x1 - x0)/2.6*strength));
    for (let i = 0; i < count; ++i) {
        const x = x0 + ((i*0.618 + 0.2) % 1)*(x1 - x0);
        const t = (time*0.9 + i*0.37) % 1;
        const y = lower.y0 + t*t*(lower.y1 - lower.y0);
        pen.oval(x, y, 0.08, 0.17, 'rgba(80,164,226,0.85)');
        if (t > 0.93) {
            pen.oval(x, lower.y1 - 0.06, 0.4, 0.07, 'rgba(200,232,250,0.8)');
        }
    }
}

export default puddles_draw;
