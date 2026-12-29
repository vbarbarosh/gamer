// What sounds for as long as it goes on in the house: a loop of its own for
// each, made duller above `dull`. At `level` it is as loud as it gets.
const house_voices = {
    wind: {wave: 'wind', level: 0.08, dull: 1500},
    filling: {wave: 'gurgle', level: 0.22, dull: 2400},
    tap: {wave: 'stream', level: 0.18, dull: 5200},
    shower: {wave: 'spray', level: 0.11, dull: 7600},
    leak: {wave: 'stream', level: 0.28, dull: 3600},
    jet: {wave: 'spray', level: 0.14, dull: 6000},
    gas_fire: {wave: 'gas_fire', level: 0.18, dull: 900},
    wood_fire: {wave: 'wood_fire', level: 0.2, dull: 7000},
    pump: {wave: 'organ', level: 0.1, dull: 420},
    boiling: {wave: 'gurgle', level: 0.36, dull: 3000},
    air: {wave: 'spray', level: 0.14, dull: 9000},
};

export default house_voices;
