import house_room_at from '../../plan/house_room_at.js';
import water_color from '../water_color.js';

const DROPS = 16;

// Water that goes where it should not: a jet from an open end, a spray from
// a burst part or a safety valve, falling to the floor of its room.
function leaks_draw(pen, house, sim, time)
{
    for (const outlet of sim.net.outlets) {
        if ((outlet.kind === 'fixture') || (outlet.flow < 0.003)) {
            continue;
        }
        const room = house_room_at(house, outlet.node.x, outlet.node.y);
        const floor = room ? room.y1 : outlet.node.y + 4;
        const strength = Math.min(1, 0.35 + outlet.flow*2.2);
        const dir = outlet_dir(outlet);
        const origin = outlet_origin(outlet, dir);
        jet_draw(pen, {...origin, dir, floor, strength, color: water_color(outlet.node.temp), is_spray: outlet.kind !== 'open_end'}, time);
    }
}

function outlet_dir(outlet)
{
    if (outlet.kind === 'safety') {
        return {up: {x: 0.75, y: -0.2}, down: {x: -0.75, y: 0.2}, right: {x: 0.2, y: 0.75}, left: {x: -0.2, y: -0.75}}[outlet.part.dir || 'up'];
    }
    return outlet.dir;
}

function outlet_origin(outlet, dir)
{
    if (outlet.kind === 'safety') {
        const along = {up: [0, -0.8], down: [0, 0.8], right: [0.8, 0], left: [-0.8, 0]}[outlet.part.dir || 'up'];
        return {x: outlet.node.x + along[0] + dir.x*0.6, y: outlet.node.y + along[1] + dir.y*0.6};
    }
    return {x: outlet.node.x + dir.x*0.1, y: outlet.node.y + dir.y*0.1};
}

function jet_draw(pen, jet, time)
{
    const ctx = pen.ctx;
    const speed = 5.5*jet.strength;
    ctx.lineCap = 'round';
    for (let i = 0; i < DROPS; ++i) {
        const spread = Math.sin(i*2.7)*(jet.is_spray ? 0.55 : 0.12);
        const vx = jet.dir.x*speed + spread*speed*(jet.dir.y ? 1 : 0.3);
        const vy = jet.dir.y*speed + spread*speed*(jet.dir.x ? 0.6 : 0.2);
        const high = jet.floor - jet.y;
        const fall = Math.max(0.12, (-vy + Math.sqrt(Math.max(0, vy*vy + 2*22*high)))/22);
        const t = ((time*1.15 + i/DROPS) % 1)*fall;
        const x = jet.x + vx*t;
        const y = jet.y + vy*t + 11*t*t;
        const back = Math.max(0, t - 0.055);
        ctx.strokeStyle = (i % 3) ? jet.color : 'rgba(235,247,255,0.9)';
        ctx.lineWidth = 0.1 + jet.strength*0.1;
        ctx.beginPath();
        ctx.moveTo(jet.x + vx*back, jet.y + vy*back + 11*back*back);
        ctx.lineTo(x, y);
        ctx.stroke();
        if ((i % 2) && (t > fall*0.86)) {
            pen.disc(x + Math.sin(i)*0.3, jet.floor - 0.12 - (fall - t)*0.8, 0.09, 'rgba(235,247,255,0.85)');
        }
    }
}

export default leaks_draw;
