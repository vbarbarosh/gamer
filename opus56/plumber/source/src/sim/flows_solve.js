import net_pieces from './net_pieces.js';
import piece_solve from './piece_solve.js';
import water_density from './water_density.js';

const REST_DENSITY = 1000;
const GRAVITY = 9.81;

// Finds the head of every wet node and the flow in every run. Each separate
// piece of the network is solved by itself.
function flows_solve(net, dt)
{
    const runs = [];
    for (const run of net.runs) {
        run.is_live = is_run_live(run);
        if (run.is_live) {
            run.buoyancy = run_buoyancy(run);
            runs.push(run);
        }
        else {
            run.flow = 0;
        }
    }
    for (const piece of net_pieces(net, runs)) {
        piece_solve(piece, dt);
    }
}

function is_run_live(run)
{
    return !run.is_closed && run.a.is_wet && run.b.is_wet && (run.filled_a + run.filled_b >= run.cells.length);
}

// The push of hot water going up and cold water coming down, in kPa.
function run_buoyancy(run)
{
    let out = 0;

    for (const cell of run.cells) {
        if (cell.climb) {
            out += (REST_DENSITY - water_density(cell.temp))*GRAVITY*cell.climb/1000;
        }
    }
    return out;
}

export default flows_solve;
