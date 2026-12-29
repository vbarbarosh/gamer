import air_leave from './air_leave.js';
import burners_run from './burners_run.js';
import faults_find from './faults_find.js';
import fill_advance from './fill_advance.js';
import flows_solve from './flows_solve.js';
import heat_move from './heat_move.js';
import parts_control from './parts_control.js';
import physics from './physics.js';
import rooms_warm from './rooms_warm.js';
import water_drain from './water_drain.js';

const LONGEST_STEP = 0.5;

// Lets the house live for some seconds of play.
function sim_step(sim, seconds)
{
    const parts = Math.ceil(seconds*physics.TIME_SCALE/LONGEST_STEP);
    for (let i = 0; i < parts; ++i) {
        sim_step_one(sim, seconds/parts);
    }
}

function sim_step_one(sim, seconds)
{
    const dt = seconds*physics.TIME_SCALE;
    sim.time += seconds;
    parts_control(sim, dt);
    fill_advance(sim, seconds);
    burners_run(sim, dt);
    flows_solve(sim.net, dt);
    heat_move(sim, dt);
    air_leave(sim, dt);
    rooms_warm(sim, dt);
    faults_find(sim, dt);
    water_drain(sim, dt);
}

export default sim_step;
