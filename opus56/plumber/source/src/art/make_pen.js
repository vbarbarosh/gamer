const NIGHT_LIGHT = [0.6, 0.62, 0.8];
const TYPE_SIZE = 48;

// Draws simple shapes in cells of the house. A colour written as #RRGGBB is
// seen in the light of its room: `night` from 0 to 1 makes it darker and
// bluer.
function make_pen(ctx)
{
    const cache = {};
    const out = {ctx, night: 0, tone, box, box_line, disc, oval, ring, line, poly, arc, text, text_width, fade, glow};
    return out;

    function tone(color) {
        if ((out.night === 0) || (color[0] !== '#')) {
            return color;
        }
        const key = `${color}${out.night}`;
        if (!cache[key]) {
            const n = parseInt(color.slice(1), 16);
            const parts = [n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v*(1 - out.night*(1 - NIGHT_LIGHT[i]))));
            cache[key] = `rgb(${parts.join(',')})`;
        }
        return cache[key];
    }

    function box(x, y, w, h, r, color) {
        ctx.fillStyle = (typeof color === 'string') ? tone(color) : color;
        if (r === 0) {
            ctx.fillRect(x, y, w, h);
            return;
        }
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, r);
        ctx.fill();
    }

    function box_line(x, y, w, h, r, color, width) {
        ctx.strokeStyle = tone(color);
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, r);
        ctx.stroke();
    }

    function disc(x, y, r, color) {
        ctx.fillStyle = (typeof color === 'string') ? tone(color) : color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI*2);
        ctx.fill();
    }

    function oval(x, y, rx, ry, color) {
        ctx.fillStyle = (typeof color === 'string') ? tone(color) : color;
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI*2);
        ctx.fill();
    }

    function ring(x, y, r, color, width) {
        arc(x, y, r, 0, Math.PI*2, color, width);
    }

    function arc(x, y, r, from, to, color, width) {
        ctx.strokeStyle = tone(color);
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(x, y, r, from, to);
        ctx.stroke();
    }

    // `points` is a flat list: x, y, x, y.
    function line(points, color, width) {
        ctx.strokeStyle = tone(color);
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        points_trace(points);
        ctx.stroke();
    }

    function poly(points, color) {
        ctx.fillStyle = (typeof color === 'string') ? tone(color) : color;
        ctx.beginPath();
        points_trace(points);
        ctx.closePath();
        ctx.fill();
    }

    function points_trace(points) {
        ctx.moveTo(points[0], points[1]);
        for (let i = 2, end = points.length; i < end; i += 2) {
            ctx.lineTo(points[i], points[i + 1]);
        }
    }

    // Letters are set large and drawn small: a browser rounds the widths of
    // letters less than a pixel high, and they would run into each other.
    function text(string, x, y, size, color, {align = 'center', weight = 600} = {}) {
        type_set(weight);
        ctx.fillStyle = tone(color);
        ctx.textAlign = align;
        ctx.textBaseline = 'middle';
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(size/TYPE_SIZE, size/TYPE_SIZE);
        ctx.fillText(string, 0, 0);
        ctx.restore();
    }

    function text_width(string, size, weight) {
        type_set(weight);
        return ctx.measureText(string).width*size/TYPE_SIZE;
    }

    function type_set(weight) {
        ctx.font = `${weight} ${TYPE_SIZE}px "Barlow Condensed", sans-serif`;
    }

    // A straight gradient; `stops` are colours from the first point to the
    // second, evenly apart.
    function fade(x0, y0, x1, y1, stops) {
        const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
        for (let i = 0, end = stops.length; i < end; ++i) {
            gradient.addColorStop(i/(end - 1), tone(stops[i]));
        }
        return gradient;
    }

    function glow(x, y, r, stops) {
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
        for (let i = 0, end = stops.length; i < end; ++i) {
            gradient.addColorStop(i/(end - 1), stops[i]);
        }
        return gradient;
    }
}

export default make_pen;
