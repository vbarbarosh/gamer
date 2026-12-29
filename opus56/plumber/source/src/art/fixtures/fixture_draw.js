import metals from '../metals.js';
import steam_draw from './steam_draw.js';
import stream_draw from './stream_draw.js';
import water_color from '../water_color.js';

const DRAW_BY_KIND = {street, sink, basin, shower, toilet, washer};
const STEAM_TEMP = 34;

// What takes water in a house, and what it does with it. `reading` tells
// how much runs and how warm it is.
function fixture_draw(pen, kind, x, y, reading, time)
{
    DRAW_BY_KIND[kind](pen, x, y, reading, time);
}

// A small angle valve with its hose, where a pipe is to end.
function inlet_draw(pen, x, y, up, is_hot)
{
    pen.line([x, y, x, up], '#8E989D', 0.2);
    pen.line([x - 0.04, y, x - 0.04, up], '#E9EEF0', 0.07);
    pen.box(x - 0.24, y - 0.5, 0.48, 0.5, 0.08, metals.steel.body);
    pen.box_line(x - 0.24, y - 0.5, 0.48, 0.5, 0.08, metals.steel.edge, 0.05);
    pen.disc(x, y - 0.25, 0.13, is_hot ? '#E0452F' : '#2F7FD6');
}

function street(pen, x, y, reading, time)
{
    pen.box(x - 0.3, y + 0.3, 0.5, 1.4, 0.1, '#6E777D');
    pen.line([x, y + 1, x + 1, y + 1], '#3F6F92', 0.72);
    pen.line([x, y + 1, x + 1, y + 1], '#5A9CC8', 0.5);
    pen.disc(x + 0.62, y + 1, 0.62, '#23405A');
    pen.disc(x + 0.55, y + 0.96, 0.6, pen.fade(x, y, x + 1, y + 2, ['#6DB2DE', '#2F74BE']));
    pen.disc(x + 0.55, y + 0.96, 0.42, '#FFFDF6');
    const angle = reading.turn;
    pen.line([x + 0.55, y + 0.96, x + 0.55 + Math.cos(angle)*0.32, y + 0.96 + Math.sin(angle)*0.32], '#D53F31', 0.09);
    pen.disc(x + 0.55, y + 0.96, 0.07, '#23272C');
    if (reading.flow > 0.3) {
        pen.disc(x + 0.55, y + 1.2, 0.07, (Math.sin(time*9) > 0) ? '#2F7FD6' : '#B9D9F2');
    }
}

function sink(pen, x, y, reading, time)
{
    // The cupboard under the sink stands open: the pipes end there.
    pen.box(x - 0.1, y + 0.75, 4.2, 3.25, 0.08, '#D98F56');
    pen.box(x + 0.2, y + 1.2, 3.6, 2.4, 0.06, '#6B4326');
    pen.box(x + 0.2, y + 1.2, 3.6, 0.3, 0, 'rgba(30,14,4,0.35)');
    pen.box(x - 0.1, y + 3.65, 4.2, 0.35, 0, '#A9683A');
    pen.line([x + 2, y + 1.1, x + 2, y + 1.7, x + 2.3, y + 1.95, x + 2.3, y + 3.5], '#CBD3D6', 0.2);
    inlet_draw(pen, x + 1, y + 2, y + 1.15, false);
    inlet_draw(pen, x + 3, y + 2, y + 1.15, true);
    pen.box(x - 0.25, y + 0.5, 4.5, 0.32, 0.08, '#8D6B4F');
    pen.box(x + 0.65, y + 0.42, 2.7, 0.8, 0.22, pen.fade(0, y + 0.4, 0, y + 1.2, ['#EEF2F3', '#A7B1B6']));
    pen.box(x + 0.9, y + 0.5, 2.2, 0.5, 0.16, '#8A959B');
    stream_draw(pen, x + 2, y - 0.52, y + 0.72, reading.flow, reading.temp, time);

    // A tall bent spout.
    pen.line([x + 2.95, y + 0.46, x + 2.95, y - 1, x + 2.75, y - 1.35, x + 2.2, y - 1.35, x + 2, y - 1.05, x + 2, y - 0.62], '#7E898F', 0.3);
    pen.line([x + 2.95, y + 0.46, x + 2.95, y - 1, x + 2.75, y - 1.35, x + 2.2, y - 1.35, x + 2, y - 1.05, x + 2, y - 0.62], '#DDE4E7', 0.17);
    lever_draw(pen, x + 2.95, y + 0.1, reading.is_open);
    if ((reading.flow > 1) && (reading.temp > STEAM_TEMP)) {
        steam_draw(pen, x + 2, y + 0.3, 1, 0.8, time);
    }
}

function lever_draw(pen, x, y, is_open)
{
    pen.line(is_open ? [x, y, x + 0.42, y - 0.42] : [x, y, x + 0.55, y - 0.05], '#7E898F', 0.2);
    pen.line(is_open ? [x, y, x + 0.42, y - 0.42] : [x, y, x + 0.55, y - 0.05], '#DDE4E7', 0.1);
}

function basin(pen, x, y, reading, time)
{
    pen.box(x + 1.55, y + 1, 0.9, 3, 0.2, pen.fade(x + 1.5, 0, x + 2.5, 0, ['#FFFFFF', '#D8E1E4']));
    inlet_draw(pen, x + 1, y + 2, y + 1, false);
    inlet_draw(pen, x + 3, y + 2, y + 1, true);
    pen.ctx.fillStyle = pen.fade(0, y + 0.1, 0, y + 1.3, ['#FFFFFF', '#DCE5E8']);
    pen.ctx.beginPath();
    pen.ctx.moveTo(x + 0.2, y + 0.15);
    pen.ctx.lineTo(x + 3.8, y + 0.15);
    pen.ctx.quadraticCurveTo(x + 3.6, y + 1.3, x + 2.4, y + 1.35);
    pen.ctx.lineTo(x + 1.6, y + 1.35);
    pen.ctx.quadraticCurveTo(x + 0.4, y + 1.3, x + 0.2, y + 0.15);
    pen.ctx.fill();
    pen.box(x + 0.1, y, 3.8, 0.28, 0.12, '#FFFFFF');
    pen.box_line(x + 0.1, y, 3.8, 0.28, 0.12, '#B4C2C7', 0.05);
    stream_draw(pen, x + 1.7, y - 0.45, y + 0.08, reading.flow, reading.temp, time);
    pen.line([x + 2.4, y, x + 2.4, y - 0.7, x + 1.7, y - 0.7, x + 1.7, y - 0.5], '#7E898F', 0.28);
    pen.line([x + 2.4, y, x + 2.4, y - 0.7, x + 1.7, y - 0.7, x + 1.7, y - 0.5], '#DDE4E7', 0.15);
    lever_draw(pen, x + 2.4, y - 0.75, reading.is_open);
    if ((reading.flow > 1) && (reading.temp > STEAM_TEMP)) {
        steam_draw(pen, x + 1.8, y - 0.2, 0.8, 0.7, time);
    }
}

function shower(pen, x, y, reading, time)
{
    const low = y + 7.62;
    const top = y + 1.15;
    pen.box(x + 0.05, top, 5.3, low - top, 0.08, 'rgba(236,248,250,0.34)');
    if (reading.is_open) {
        bather_draw(pen, x + 3.55, low, reading, time);
    }

    // Mixer, rail and head.
    inlet_draw(pen, x + 1, y + 6, y + 4.75, false);
    inlet_draw(pen, x + 3, y + 6, y + 4.75, true);
    pen.line([x + 2, y + 4.7, x + 2, y + 1.75, x + 3.4, y + 1.75], '#7E898F', 0.22);
    pen.line([x + 2, y + 4.7, x + 2, y + 1.75, x + 3.4, y + 1.75], '#DDE4E7', 0.12);
    pen.box(x + 0.75, y + 4.42, 2.5, 0.5, 0.2, pen.fade(0, y + 4.4, 0, y + 4.9, ['#EEF2F3', '#96A2A8']));
    pen.disc(x + 2, y + 4.67, 0.34, '#CBD3D6');
    pen.ring(x + 2, y + 4.67, 0.34, '#7E898F', 0.06);
    pen.box(x + 2.75, y + 1.75, 1.6, 0.26, 0.1, '#96A2A8');
    if (reading.flow > 0.3) {
        const share = Math.min(1, reading.flow/7);
        const color = water_color(reading.temp);
        pen.ctx.setLineDash([0.35, 0.3]);
        for (let i = 0; i < 7; ++i) {
            pen.ctx.lineDashOffset = -time*8 - i*0.37;
            pen.ctx.globalAlpha = 0.75;
            pen.line([x + 2.92 + i*0.21, y + 2.05, x + 3.55 + (i - 3)*0.21*(1 + share*1.4), low - 0.05], color, 0.05 + share*0.06);
        }
        pen.ctx.globalAlpha = 1;
        pen.ctx.setLineDash([]);
        if (reading.temp > STEAM_TEMP) {
            steam_draw(pen, x + 3.4, y + 4.4, 2.6, 1, time);
        }
    }
    pen.box(x - 0.05, low, 5.5, 0.38, 0.1, '#FFFFFF');
    pen.box_line(x - 0.05, low, 5.5, 0.38, 0.1, '#A9BABF', 0.05);

    // The glass in front.
    pen.box(x + 5.22, top, 0.16, low - top, 0.04, 'rgba(120,176,188,0.75)');
    pen.poly([x + 4.2, top + 0.3, x + 4.9, top + 0.3, x + 3.9, top + 3.4, x + 3.2, top + 3.4], 'rgba(255,255,255,0.25)');
    pen.box_line(x + 0.05, top, 5.3, low - top, 0.08, 'rgba(96,150,162,0.55)', 0.07);
}

// Somebody behind the glass, under a bathing cap: happy when it is warm,
// small and shaking when it is not.
function bather_draw(pen, x, low, reading, time)
{
    const is_cold = (reading.temp < 30);
    const shake = is_cold ? Math.sin(time*42)*0.07 : 0;
    const at = x + shake;
    const skin = is_cold ? '#C9C6DA' : '#F0B594';
    pen.ctx.globalAlpha = 0.8;
    pen.line([at - 0.25, low - 0.1, at - 0.22, low - 2], skin, 0.42);
    pen.line([at + 0.28, low - 0.1, at + 0.24, low - 2], skin, 0.42);
    pen.box(at - 0.58, low - 4, 1.16, 2.3, 0.45, skin);
    pen.box(at - 0.6, low - 2.45, 1.2, 0.8, 0.2, '#5B7FA6');
    pen.disc(at, low - 4.7, 0.58, skin);
    pen.box(at - 0.66, low - 5.52, 1.32, 0.76, 0.38, '#3F9C97');
    pen.disc(at - 0.26, low - 5.28, 0.09, '#FFFFFF');
    pen.disc(at + 0.12, low - 5.36, 0.09, '#FFFFFF');
    pen.disc(at + 0.42, low - 5.14, 0.09, '#FFFFFF');
    pen.line([at - 0.6, low - 4.86, at + 0.6, low - 4.86], '#E9F4F3', 0.14);
    if (is_cold) {
        pen.line([at - 0.5, low - 3.6, at + 0.42, low - 3], skin, 0.3);
        pen.line([at + 0.5, low - 3.6, at - 0.42, low - 3], skin, 0.3);
        pen.line([at - 0.2, low - 4.4, at - 0.07, low - 4.46, at + 0.07, low - 4.4, at + 0.2, low - 4.46], '#4A2A22', 0.07);
    }
    else {
        const wave = Math.sin(time*5)*0.25;
        pen.line([at - 0.5, low - 3.6, at - 1, low - 4.2, at - 0.62, low - 5.05 + wave], skin, 0.3);
        pen.line([at + 0.5, low - 3.6, at + 1, low - 4.2, at + 0.62, low - 5.05 - wave], skin, 0.3);
        pen.arc(at, low - 4.62, 0.2, 0.3, Math.PI - 0.3, '#7A3A28', 0.07);
    }
    pen.disc(at - 0.2, low - 4.76, 0.06, '#3A2A26');
    pen.disc(at + 0.2, low - 4.76, 0.06, '#3A2A26');
    pen.ctx.globalAlpha = 1;
}

function toilet(pen, x, y, reading, time)
{
    const low = y + 5;
    inlet_draw(pen, x + 1, y + 3, y + 2.6, false);
    pen.box(x + 0.15, y + 0.9, 1.6, 1.85, 0.18, pen.fade(x, 0, x + 1.8, 0, ['#FFFFFF', '#DDE6E9']));
    pen.box_line(x + 0.15, y + 0.9, 1.6, 1.85, 0.18, '#B4C2C7', 0.05);
    pen.box(x + 0.32, y + 1.25, 0.3, 1.3, 0.1, '#C8D6DB');
    pen.box(x + 0.32, y + 2.55 - reading.level*1.3, 0.3, reading.level*1.3, 0.08, '#4A9BD8');
    pen.box(x + 0.05, y + 0.72, 1.8, 0.26, 0.1, '#FFFFFF');
    pen.box(x + 0.8, y + 0.56, 0.36, 0.2, 0.06, '#96A2A8');
    pen.box(x + 1.5, y + 2.75, 0.5, 1, 0.1, '#EDF2F4');
    pen.ctx.fillStyle = pen.fade(0, y + 2.9, 0, low, ['#FFFFFF', '#D5DFE3']);
    pen.ctx.beginPath();
    pen.ctx.moveTo(x + 1.3, y + 3);
    pen.ctx.lineTo(x + 3, y + 3);
    pen.ctx.quadraticCurveTo(x + 2.95, y + 4.2, x + 2.3, y + 4.35);
    pen.ctx.lineTo(x + 2.4, low);
    pen.ctx.lineTo(x + 1.35, low);
    pen.ctx.lineTo(x + 1.45, y + 4.1);
    pen.ctx.closePath();
    pen.ctx.fill();
    pen.box(x + 1.25, y + 2.82, 1.85, 0.24, 0.1, '#FFFFFF');
    pen.box_line(x + 1.25, y + 2.82, 1.85, 0.24, 0.1, '#B4C2C7', 0.05);
    if (reading.flow > 0.5) {
        for (let i = 0; i < 3; ++i) {
            pen.line([x + 1.75 + i*0.35, y + 3.12, x + 1.9 + i*0.22, y + 3.45 + Math.sin(time*16 + i)*0.08], '#8CC6EC', 0.09);
        }
    }
}

function washer(pen, x, y, reading, time)
{
    const spin = (reading.flow > 0.5) ? time*4.5 : 0;
    const shake = (reading.flow > 0.5) ? Math.sin(time*38)*0.02 : 0;
    pen.box(x + 0.1 + shake, y + 0.12, 3, 3.9, 0.16, 'rgba(30,20,10,0.16)');
    pen.box(x + shake, y, 3, 3.9, 0.18, pen.fade(x, 0, x + 3, 0, ['#FFFFFF', '#F2F4F4', '#D9DFE0']));
    pen.box_line(x + shake, y, 3, 3.9, 0.18, '#A2ACB0', 0.06);
    pen.box(x + 0.2, y + 0.2, 1.05, 0.5, 0.06, '#DDE4E6');
    pen.disc(x + 1.75, y + 0.45, 0.24, '#CBD3D6');
    pen.box(x + 2.15, y + 0.25, 0.65, 0.4, 0.06, (reading.flow > 0.5) ? '#4CB86F' : '#5B656B');
    pen.disc(x + 1.5 + shake, y + 2.25, 1.12, '#B4BDC2');
    pen.disc(x + 1.5 + shake, y + 2.25, 0.92, '#2C3A44');
    pen.ctx.save();
    pen.ctx.beginPath();
    pen.ctx.arc(x + 1.5 + shake, y + 2.25, 0.86, 0, Math.PI*2);
    pen.ctx.clip();
    for (const [i, color] of [[0, '#E0764F'], [1, '#F0C04E'], [2, '#5C9AC4'], [3, '#E6E9EE']]) {
        const angle = spin + i*1.6;
        pen.oval(x + 1.5 + Math.cos(angle)*0.42, y + 2.62 + Math.sin(angle)*0.3, 0.42, 0.26, color);
    }
    if (reading.level > 0) {
        pen.box(x + 0.5, y + 3.15 - reading.level*1.1, 2, 1.4, 0, 'rgba(88,170,226,0.55)');
    }
    pen.ctx.restore();
    pen.arc(x + 1.5 + shake, y + 2.25, 0.66, 3.6, 4.6, 'rgba(255,255,255,0.5)', 0.12);
    pen.box(x - 0.18, y + 1.76, 0.3, 0.48, 0.06, metals.brass.body);
    pen.disc(x - 0.02, y + 2, 0.1, '#2F7FD6');
}

export default fixture_draw;
