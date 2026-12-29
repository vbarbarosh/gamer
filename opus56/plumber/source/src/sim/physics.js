// The numbers of the water. Pressure is in kPa over the air (100 is one
// bar), flow in l/s, heat in kW, volume in litres, one cell is 25 cm.
// Water runs at its real speed; rooms and radiators hold less heat than real
// ones, so a house warms in a minute instead of an evening. A room with no
// heating stands at the house's own cold, not at the frost outside.
const physics = {
    TIME_SCALE: 2.5,
    CELL_METRES: 0.25,
    CELL_LIFT: 2.4525,
    HEAT_OF_LITRE: 4.186,
    STREET_TEMP: 8,
    WATER_START_TEMP: 8,
    FILL_PRESSURE: 150,
    BOILER_MIN_PRESSURE: 70,
    OPEN_MIN_PRESSURE: 35,
    SAFETY_PRESSURE: 300,
    SOFTNESS: 0.00005,
    GROWTH_SCALE: 6,
    BOILER_TOP_POWER: 32,
    WOOD_TOP_POWER: 30,
    HEATER_TOP_POWER: 32,
    TAP_PRESSURE: 250,
    SECTION_POWER: 0.2,
    SECTION_LITRES: 0.035,
    RADIATOR_QUAD: 220,
    TANK_LITRES: 18,
    AIR_AT_START: 0.5,
};

export default physics;
