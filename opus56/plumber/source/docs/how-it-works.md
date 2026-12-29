# How Plumber works

## Where things are

| Folder of `src/` | What it holds |
|---|---|
| `parts/` | Every part: its name, price, size, ports and what it can be set to; the sizes of pipes |
| `houses/` | The two houses: rooms, windows, taps |
| `plan/` | What is built: laying a pipe, finding its way, where a part can stand, the bill |
| `sim/` | The running water: pressure, flow, heat, rooms, faults |
| `jobs/` | The jobs, their goals and examples, the hints |
| `game/` | One game being played: the job, the plan and its history, the hand |
| `art/` | Everything drawn on the canvas |
| `ui/` | The panels round the picture, the mouse, the touch, the keys |
| `sound/` | The sounds, made on the spot |

A plan is data: a list of parts, the size of the pipe in each cell of the
grid, and the crossings where two pipes do not join. A cell is 25 cm. Undo
goes from plan to plan.

## The water

`sim/make_sim.js` turns a plan into a network: runs of pipe between nodes.
Then `sim/sim_step.js` repeats, many times a second:

1. **Fill.** Water creeps into dry pipes, from the street or from the filling
   of the heating.
2. **Pressure and flow.** `piece_solve.js` finds them together, the way it is
   done for the water of a town (Todini's method): it takes each friction for
   a straight line at the flow it has now, finds the pressures that balance
   such a network, gets new flows from them and starts again, till nothing
   changes. In a house that runs evenly one round is enough. A thin pipe
   resists more; a metre of height costs 0.1 bar; hot water is lighter than
   cold, so it rises with no pump at all.
3. **Heat.** The water carries its warmth from cell to cell. Boilers put heat
   in, radiators and bare pipes give it to their room, and the room loses it
   through its walls.
4. **Faults.** A part that is under too much pressure for 1.5 seconds bursts.
   Open ends pour, and what is spilt runs down to the cellar.

Pressures and flows are those of real houses. But rooms hold less heat than
real ones, hot water takes up more room, and time runs 2.5 times faster: so a
house warms in a minute and not in an evening, and a mistake shows soon. All
such numbers are in `sim/physics.js`.

## A new job

1. Copy a file of `jobs/`, such as `boiler_room.js`: the text, the shelf, what
   stands there from the start (`base`), the goals and the budget.
2. Write its example (`solution`). A pipe is its size and its corners:
   `[1, 5, 31, 5, 28, 17, 28]`.
3. Add it to `jobs/jobs.js`.

`bin/test` plays the example of every job: it has to reach its goals within
the budget, with nothing broken, and only with parts from its shelf.
