// A fire of a few tongues that move, as high as it is strong: 0 to 1.
function flame_draw(pen, x, y, w, h, strength, time)
{
    const count = 4;
    if (strength <= 0.01) {
        return;
    }
    for (const [color, size] of [['#F2622E', 1], ['#F9A03F', 0.72], ['#FFE08A', 0.42]]) {
        for (let i = 0; i < count; ++i) {
            const at = x + w*(i + 0.5)/count;
            const tall = h*size*(0.45 + 0.55*strength)*(0.74 + 0.26*Math.sin(time*(7 + i*1.7) + i*2.1));
            const wide = w/count*0.72*size + 0.05;
            const lean = Math.sin(time*5 + i*1.3)*0.06;
            pen.ctx.fillStyle = color;
            pen.ctx.beginPath();
            pen.ctx.moveTo(at - wide, y);
            pen.ctx.quadraticCurveTo(at - wide*0.9, y - tall*0.55, at + lean, y - tall);
            pen.ctx.quadraticCurveTo(at + wide*0.9, y - tall*0.55, at + wide, y);
            pen.ctx.closePath();
            pen.ctx.fill();
        }
    }
}

export default flame_draw;
