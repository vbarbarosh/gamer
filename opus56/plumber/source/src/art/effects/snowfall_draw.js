import noise_at from '../noise_at.js';

const FLAKES = 130;

// Snow that falls round the house and never into it.
function snowfall_draw(pen, house, view, is_dark, time)
{
    const ctx = pen.ctx;
    const w = view.x1 - view.x0;
    const high = house.ground - 0.4 - view.y0;
    ctx.save();
    ctx.beginPath();
    ctx.rect(view.x0, view.y0, w, high);
    ctx.moveTo(-1, house.ground + 1);
    ctx.lineTo(-1, house.roof.eaves - 0.4);
    ctx.lineTo(-1.9, house.roof.eaves - 0.7);
    ctx.lineTo(house.w/2, house.roof.peak - 1.4);
    ctx.lineTo(house.w + 1.9, house.roof.eaves - 0.7);
    ctx.lineTo(house.w + 1, house.roof.eaves - 0.4);
    ctx.lineTo(house.w + 1, house.ground + 1);
    ctx.closePath();
    ctx.clip('evenodd');
    ctx.fillStyle = is_dark ? 'rgba(206,222,244,0.75)' : 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    for (let i = 0; i < FLAKES; ++i) {
        const near = noise_at(i + 1000);
        const speed = 0.9 + near*1.5;
        const y = (noise_at(i)*high + time*speed) % high;
        const drift = noise_at(i + 500)*w + time*0.5*(0.5 + near) + Math.sin(time*0.7 + i)*0.7;
        const x = view.x0 + ((drift % w) + w) % w;
        const r = 0.06 + near*0.12;
        ctx.moveTo(x + r, view.y0 + y);
        ctx.arc(x, view.y0 + y, r, 0, Math.PI*2);
    }
    ctx.fill();
    ctx.restore();
}

export default snowfall_draw;
