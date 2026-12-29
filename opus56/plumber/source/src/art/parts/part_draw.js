import boiler_draw from './boiler_draw.js';
import hot_tank_draw from './hot_tank_draw.js';
import open_tank_draw from './open_tank_draw.js';
import part_kinds from '../../parts/part_kinds.js';
import pump_draw from './pump_draw.js';
import radiator_draw from './radiator_draw.js';
import stub_draw from './stub_draw.js';
import tank_draw from './tank_draw.js';
import towel_rail_draw from './towel_rail_draw.js';
import valve_draw from './valve_draw.js';
import water_heater_draw from './water_heater_draw.js';
import wood_boiler_draw from './wood_boiler_draw.js';

const DRAW_BY_KIND = {
    boiler: boiler_draw,
    hot_tank: hot_tank_draw,
    open_tank: open_tank_draw,
    radiator: radiator_draw,
    towel_rail: towel_rail_draw,
    water_heater: water_heater_draw,
    wood_boiler: wood_boiler_draw,
};
const TURN_BY_DIR = {up: 0, right: Math.PI/2, down: Math.PI, left: -Math.PI/2};

// Draws one part where it stands, turned and flipped as it is.
function part_draw(pen, part, reading, time)
{
    const ctx = pen.ctx;
    const form = part_kinds[part.kind].form;
    if (DRAW_BY_KIND[part.kind]) {
        DRAW_BY_KIND[part.kind](pen, part.x, part.y, reading, time);
        return;
    }
    ctx.save();
    if (part.kind === 'tank') {
        ctx.translate(part.x + 1, part.y + 1);
        ctx.rotate((part.turn || 0)*Math.PI/2);
        tank_draw(pen, reading);
    }
    else if (form === 'stub') {
        ctx.translate(part.x, part.y);
        ctx.rotate(TURN_BY_DIR[part.dir || 'up']);
        stub_draw(pen, part.kind, reading, time);
    }
    else {
        ctx.translate(part.x, part.y);
        if (part.axis === 'v') {
            ctx.rotate(Math.PI/2);
        }
        if (part.is_flipped) {
            ctx.scale(-1, 1);
        }
        if (part.kind === 'pump') {
            pump_draw(pen, reading, time);
        }
        else {
            upright_valve_draw(pen, part, reading);
        }
    }
    ctx.restore();
}

// Numbers and dials of a valve stay readable whichever way the pipe goes.
function upright_valve_draw(pen, part, reading)
{
    if ((part.kind === 'thermostatic_valve') && (part.axis === 'v')) {
        pen.ctx.scale(1, -1);
    }
    valve_draw(pen, part.kind, reading, (part.axis === 'v') ? -1 : 0);
}

export default part_draw;
