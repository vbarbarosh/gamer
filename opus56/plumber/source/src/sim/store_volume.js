import physics from './physics.js';

const LITRES_IN_KPA = 1.6;

// How much water a tank holds at a pressure, and how much more it takes for
// one kPa. The closed one has air behind a skin, pumped to one bar, and takes
// nothing below that; the open one is a box: the level is the pressure.
function store_volume(store, pressure)
{
    if (pressure < store_least(store)) {
        return {volume: 0, slope: 0};
    }
    if (store.kind === 'open_tank') {
        return {volume: LITRES_IN_KPA*pressure, slope: LITRES_IN_KPA};
    }
    const air = 200*physics.TANK_LITRES/(pressure + 100);
    return {volume: physics.TANK_LITRES - air, slope: air/(pressure + 100)};
}

// The pressure from which a tank takes water in.
function store_least(store)
{
    return (store.kind === 'open_tank') ? 0 : 100;
}

export { store_least };
export default store_volume;
