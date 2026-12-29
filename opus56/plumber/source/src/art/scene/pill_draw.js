import pill_measure from './pill_measure.js';

// A small label on the picture: `parts` are its pieces of text with their
// colours. `at` 0 is its left end, 0.5 its middle, 1 its right end. Returns
// its box.
function pill_draw(pen, x, y, parts, {size, back, edge, at, icon})
{
    const ctx = pen.ctx;
    const w = pill_measure(pen, parts, {size, icon});
    const h = size*1.5;
    const left = x - w*at;
    let cursor = left + size*0.5;

    ctx.fillStyle = back;
    ctx.beginPath();
    ctx.roundRect(left, y, w, h, h/2);
    ctx.fill();
    if (edge) {
        ctx.strokeStyle = edge;
        ctx.lineWidth = size*0.1;
        ctx.stroke();
    }
    if (icon) {
        icon(cursor + size*0.3, y + h/2, size*0.42);
        cursor += size*0.95;
    }
    for (const part of parts) {
        pen.text(part.text, cursor, y + h/2 + size*0.06, size, part.color, {align: 'left', weight: part.weight || 600});
        cursor += part.w + size*0.34;
    }
    return {x0: left, y0: y, x1: left + w, y1: y + h};
}

export default pill_draw;
