import cat_step from './cat_step.js';
import folk_step from './folk_step.js';

const LEVER_SPEED = 7;
const PUMP_TURN = [0, 5, 9, 14];
const FASTEST_DASH = 7;
const CAMERA_SPEED = 9;

// Moves what moves in the picture by itself: levers, wheels, the light in
// the pipes, the smoke, the cat.
function stage_step(stage, game, dt)
{
    const {sim} = game;
    stage.time += dt;
    camera_step(stage, dt);
    for (const part of game.plan.parts) {
        if (part.kind === 'ball_valve') {
            const goal = part.set.is_open ? 1 : 0;
            const now = (stage.lever_by_uid[part.uid] === undefined) ? goal : stage.lever_by_uid[part.uid];
            stage.lever_by_uid[part.uid] = now + (goal - now)*Math.min(1, dt*LEVER_SPEED);
        }
        else if (part.kind === 'pump') {
            const run = sim.net.run_by_uid[`${part.uid}:core`];
            const is_turning = sim.is_on && run && (run.filled_a + run.filled_b >= run.cells.length);
            stage.turn_by_uid[part.uid] = (stage.turn_by_uid[part.uid] || 0) + (is_turning ? PUMP_TURN[part.set.speed]*dt : 0);
        }
    }

    // The dashes keep to a speed the eye can follow, however fast time runs.
    for (const run of sim.net.runs) {
        const cells = run.flow/run.cells[0].volume*(sim.is_on ? 1.6 : 0);
        run.phase += FASTEST_DASH*Math.tanh(cells/FASTEST_DASH)*dt;
    }
    const power = sim.is_on ? sim.net.runs.reduce((sum, v) => sum + (((v.kind === 'boiler') || (v.kind === 'wood_boiler') || (v.kind === 'water_heater')) ? sim.state_by_uid[v.part.uid].power : 0), 0) : 0;
    stage.smoke += (Math.min(1, power/12) - stage.smoke)*Math.min(1, dt*0.8);
    const street = sim.net.sources.find(v => v.kind === 'street');
    stage.meter += (street ? street.flow*60 : 0)*dt*0.5;
    cat_step(stage, game.house, sim, dt);
    folk_step(stage, game.house, game.plan, dt);
}

// The camera eases to where it was sent.
function camera_step(stage, dt)
{
    const {camera, camera_goal} = stage;
    if (!camera_goal) {
        return;
    }
    const k = 1 - Math.exp(-dt*CAMERA_SPEED);
    const is_there = Math.abs(camera.scale - camera_goal.scale) + Math.abs(camera.x - camera_goal.x) + Math.abs(camera.y - camera_goal.y) < 0.02;
    camera.x += is_there ? camera_goal.x - camera.x : (camera_goal.x - camera.x)*k;
    camera.y += is_there ? camera_goal.y - camera.y : (camera_goal.y - camera.y)*k;
    camera.scale += is_there ? camera_goal.scale - camera.scale : (camera_goal.scale - camera.scale)*k;
}

export default stage_step;
