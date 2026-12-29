import angry_street from './angry_street.js';
import boiler_room from './boiler_room.js';
import far_room from './far_room.js';
import free_cottage from './free_cottage.js';
import free_townhouse from './free_townhouse.js';
import hot_shower from './hot_shower.js';
import kitchen_water from './kitchen_water.js';
import morning_rush from './morning_rush.js';
import no_electricity from './no_electricity.js';
import upstairs from './upstairs.js';
import warm_night from './warm_night.js';
import warm_room from './warm_room.js';
import whole_house from './whole_house.js';

// The jobs in the order they get harder; the free ones have no goals and no
// budget.
const jobs = [
    warm_room,
    kitchen_water,
    boiler_room,
    hot_shower,
    upstairs,
    far_room,
    warm_night,
    angry_street,
    no_electricity,
    morning_rush,
    whole_house,
    free_cottage,
    free_townhouse,
];

export default jobs;
