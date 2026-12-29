import noise_at from '../noise_at.js';

// Scatters small things over a part of the world: one in each square of a
// grid, somewhere in it. They stay where they are, whatever part is asked
// for. Calls `draw(x, y, seed)` for each.
function scatter(box, step, draw)
{
    for (let row = Math.floor(box.y0/step), last_row = Math.floor(box.y1/step); row <= last_row; ++row) {
        for (let column = Math.floor(box.x0/step), last_column = Math.floor(box.x1/step); column <= last_column; ++column) {
            const seed = column*37 + row*1009;
            const x = (column + noise_at(seed + 1))*step;
            const y = (row + noise_at(seed + 2))*step;
            if ((y >= box.y0) && (y <= box.y1)) {
                draw(x, y, seed);
            }
        }
    }
}

export default scatter;
