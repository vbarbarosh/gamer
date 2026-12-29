// What a part is up to while the water runs; none of it is kept in the plan.
function part_state_make(part)
{
    switch (part.kind) {
    case 'boiler':
    case 'wood_boiler':
        return {power: 0, metal: 8, is_locked: false, is_lit: false, is_boiling: false, over: 0};
    case 'water_heater':
        return {power: 0, is_lit: false, over: 0};
    case 'radiator':
    case 'towel_rail':
        return {air: 0, had_air: false, is_bleeding: false, over: 0, power: 0};
    case 'thermostatic_valve':
        return {opening: 1};
    case 'sink':
    case 'basin':
    case 'shower':
        return {is_open: false, mix: 0.5, temp: 8, flow: 0, over: 0};
    case 'toilet':
    case 'washer':
        return {is_open: false, temp: 8, flow: 0, over: 0, level: 0};
    default:
        return {over: 0};
    }
}

export default part_state_make;
