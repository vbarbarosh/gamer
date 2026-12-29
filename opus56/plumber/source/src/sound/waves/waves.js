import make_copper_pipe from './make_copper_pipe.js';
import make_fire from './make_fire.js';
import make_iron_clank from './make_iron_clank.js';
import make_organ_pipe from './make_organ_pipe.js';
import make_plastic_tube from './make_plastic_tube.js';
import make_spray from './make_spray.js';
import make_squeak from './make_squeak.js';
import make_thump from './make_thump.js';
import make_tick from './make_tick.js';
import make_water from './make_water.js';
import make_whoomp from './make_whoomp.js';
import make_wind from './make_wind.js';

// Every sound the game has, and how it is made. One with a pitch can be
// played as any note near it: that is `hertz`. One that goes on and on is a
// loop.
const waves = {
    copper: {hertz: 698.5, make: () => make_copper_pipe(698.5)},
    tube: {hertz: 349.2, make: () => make_plastic_tube(349.2)},
    low_tube: {hertz: 130.8, make: () => make_plastic_tube(130.8)},
    organ: {hertz: 261.5, is_loop: true, make: () => make_organ_pipe(261.5)},
    clank: {make: () => make_iron_clank()},
    tick: {make: () => make_tick()},
    thump: {make: () => make_thump()},
    squeak: {make: () => make_squeak()},
    whoomp: {make: () => make_whoomp()},
    stream: {is_loop: true, make: () => make_water(3, {count: 420, low: 420, high: 5200, seed: 29})},
    gurgle: {is_loop: true, make: () => make_water(4, {count: 46, low: 170, high: 1100, seed: 31})},
    spray: {is_loop: true, make: () => make_spray()},
    gas_fire: {is_loop: true, make: () => make_fire(0)},
    wood_fire: {is_loop: true, make: () => make_fire(11)},
    wind: {is_loop: true, make: () => make_wind()},
};

export default waves;
