const PEOPLE = {
    mum: {skin: '#F2BE9C', hair: '#8A3F2B', top: '#4FA39A', low: '#33505C', size: 1, cut: 'bun'},
    dad: {skin: '#EDB48F', hair: '#4A342A', top: '#5B7FA6', low: '#4A4540', size: 1.04, cut: 'short'},
    granny: {skin: '#F0C7AC', hair: '#DADDE3', top: '#A46A94', low: '#6A5A78', size: 0.92, cut: 'bun', has_glasses: true},
    kid: {skin: '#F4C3A0', hair: '#E3A23C', top: '#E8644A', low: '#3E6FA0', size: 0.72, cut: 'mop'},
    aunt: {skin: '#C98F6B', hair: '#2E2623', top: '#D9A03F', low: '#3F5B52', size: 0.98, cut: 'bob', has_glasses: true},
};

// Somebody who lives here. In the cold they shake, breathe steam and wear a
// scarf and a cap; warm they smile; too hot they sweat. `mood` has `cold`
// and `hot` from 0 to 1, and `cheer` while a job is done.
function person_draw(pen, name, x, floor, pose, mood, time)
{
    const person = PEOPLE[name];
    const ctx = pen.ctx;
    const hop = (mood.cheer > 0) ? Math.abs(Math.sin(time*6 + x))*0.5*mood.cheer : 0;
    ctx.save();
    ctx.translate(x + Math.sin(time*43)*0.05*mood.cold, floor - ((pose === 'sit') ? pose_seat(name) : 0) - hop);
    ctx.scale(person.size, person.size);
    if (pose === 'stand') {
        pen.oval(0, 0.02 + hop, 0.95, 0.12, 'rgba(30,20,10,0.18)');
        pen.line([-0.34, -0.15, -0.3, -2.4], person.low, 0.56);
        pen.line([0.34, -0.15, 0.3, -2.4], person.low, 0.56);
        pen.line([-0.42, -0.1, -0.2, -0.1], '#3A2F2A', 0.3);
        pen.line([0.26, -0.1, 0.5, -0.1], '#3A2F2A', 0.3);
        torso_draw(pen, person, mood, time, -2.2);
    }
    else {
        pen.line([-0.3, -0.1, -0.42, 0.62, -0.42, 1.5], person.low, 0.54);
        pen.line([0.3, -0.1, 0.46, 0.62, 0.46, 1.5], person.low, 0.54);
        pen.line([-0.5, 1.55, -0.28, 1.55], '#3A2F2A', 0.28);
        pen.line([0.4, 1.55, 0.62, 1.55], '#3A2F2A', 0.28);
        torso_draw(pen, person, mood, time, 0);
    }
    ctx.restore();
}

// How high somebody sits: on the sofa, in a chair.
function pose_seat(name)
{
    return (name === 'dad') ? 1.75 : 1.9;
}

function torso_draw(pen, person, mood, time, hip)
{
    const breath = Math.sin(time*1.8)*0.03;
    pen.box(-0.72, hip - 2.3 - breath, 1.44, 2.45 + breath, 0.42, person.top);
    pen.box(-0.72, hip - 2.3, 0.4, 2.3, 0.3, 'rgba(255,255,255,0.12)');
    arms_draw(pen, person, mood, time, hip);
    head_draw(pen, person, mood, time, hip - 3.05 - breath);
}

function arms_draw(pen, person, mood, time, hip)
{
    const shoulder = hip - 1.95;
    if (mood.cheer > 0.1) {
        const wave = Math.sin(time*9)*0.18;
        pen.line([-0.68, shoulder, -1.15, shoulder - 0.9, -0.95 + wave, shoulder - 1.75], person.top, 0.4);
        pen.line([0.68, shoulder, 1.15, shoulder - 0.9, 0.95 + wave, shoulder - 1.75], person.top, 0.4);
        pen.disc(-0.95 + wave, shoulder - 1.85, 0.22, person.skin);
        pen.disc(0.95 + wave, shoulder - 1.85, 0.22, person.skin);
    }
    else if (mood.cold > 0.35) {
        pen.line([-0.66, shoulder, -0.86, shoulder + 0.85, 0.36, shoulder + 0.72], 'rgba(30,20,20,0.18)', 0.46);
        pen.line([-0.66, shoulder, -0.86, shoulder + 0.8, 0.34, shoulder + 0.66], person.top, 0.4);
        pen.line([0.66, shoulder, 0.86, shoulder + 0.8, -0.34, shoulder + 0.9], person.top, 0.4);
        pen.disc(0.4, shoulder + 0.64, 0.2, person.skin);
        pen.disc(-0.4, shoulder + 0.9, 0.2, person.skin);
    }
    else if (mood.hot > 0.4) {
        const fan = Math.sin(time*14)*0.16;
        pen.line([-0.68, shoulder, -0.98, shoulder + 1.05, -0.86, shoulder + 1.9], person.top, 0.4);
        pen.disc(-0.86, shoulder + 2, 0.21, person.skin);
        pen.line([0.68, shoulder, 1.12, shoulder + 0.35, 0.92 + fan, shoulder - 0.75], person.top, 0.4);
        pen.poly([0.72 + fan, shoulder - 0.75, 1.4 + fan, shoulder - 0.95, 1.28 + fan, shoulder - 1.6, 0.76 + fan, shoulder - 1.5], '#FFF6E2');
    }
    else {
        const sway = Math.sin(time*1.4 + 1)*0.05;
        pen.line([-0.68, shoulder, -0.96, shoulder + 1.05, -0.82 + sway, shoulder + 1.9], person.top, 0.4);
        pen.line([0.68, shoulder, 0.96, shoulder + 1.05, 0.82 + sway, shoulder + 1.9], person.top, 0.4);
        pen.disc(-0.82 + sway, shoulder + 2, 0.21, person.skin);
        pen.disc(0.82 + sway, shoulder + 2, 0.21, person.skin);
    }
}

function head_draw(pen, person, mood, time, y)
{
    if (person.cut === 'bun') {
        pen.disc(0, y - 0.86, 0.34, person.hair);
    }
    if (person.cut === 'bob') {
        pen.box(-0.78, y - 0.6, 1.56, 1.35, 0.5, person.hair);
    }
    pen.box(-0.2, y + 0.4, 0.4, 0.45, 0.1, person.skin);
    pen.disc(0, y, 0.68, person.skin);
    pen.ctx.fillStyle = pen.tone(person.hair);
    pen.ctx.beginPath();
    pen.ctx.arc(0, y - 0.06, 0.73, Math.PI*1.03, Math.PI*1.97);
    pen.ctx.quadraticCurveTo(0.1, y - 0.24, -0.72, y - 0.12);
    pen.ctx.fill();
    if (person.cut === 'mop') {
        pen.disc(-0.3, y - 0.62, 0.24, person.hair);
        pen.disc(0.12, y - 0.7, 0.26, person.hair);
        pen.disc(0.46, y - 0.52, 0.22, person.hair);
    }
    face_draw(pen, person, mood, time, y);
    if (mood.cold > 0.02) {
        pen.ctx.globalAlpha = Math.min(1, mood.cold*2.5);
        pen.box(-0.58, y + 0.5, 1.16, 0.42, 0.18, '#D5463B');
        pen.box(0.16, y + 0.66, 0.36, 0.95, 0.1, '#BE392F');
        pen.box(-0.74, y - 0.62, 1.48, 0.34, 0.14, '#F3EEE4');
        pen.ctx.fillStyle = pen.tone('#D5463B');
        pen.ctx.beginPath();
        pen.ctx.arc(0, y - 0.52, 0.7, Math.PI, Math.PI*2);
        pen.ctx.fill();
        pen.disc(0, y - 1.28, 0.2, '#F3EEE4');
        pen.ctx.globalAlpha = 1;
        const puff = (time*0.55) % 1;
        pen.disc(0.62 + puff*0.9, y + 0.16 - puff*0.3, 0.12 + puff*0.26, `rgba(255,255,255,${0.75*(1 - puff)*Math.min(1, mood.cold*1.5)})`);
    }
}

function face_draw(pen, person, mood, time, y)
{
    const is_blinking = ((time*0.31 + person.size*7) % 1) < 0.035;
    const cheeks = Math.max(mood.hot, 0.35 - mood.cold*0.3);
    pen.ctx.globalAlpha = Math.min(0.7, cheeks);
    pen.disc(-0.36, y + 0.18, 0.15, '#E8705A');
    pen.disc(0.36, y + 0.18, 0.15, '#E8705A');
    pen.ctx.globalAlpha = 1;
    for (const x of [-0.25, 0.25]) {
        if (is_blinking) {
            pen.line([x - 0.08, y + 0.02, x + 0.08, y + 0.02], '#33241F', 0.06);
        }
        else {
            pen.disc(x, y + 0.02, 0.085, '#33241F');
        }
        if (person.has_glasses) {
            pen.ring(x, y + 0.02, 0.2, '#6B4A3A', 0.05);
        }
    }
    if (mood.cold > 0.35) {
        pen.line([-0.17, y + 0.36, -0.06, y + 0.3, 0.06, y + 0.36, 0.17, y + 0.3], '#6E2E24', 0.07);
    }
    else if (mood.hot > 0.4) {
        pen.oval(0, y + 0.36, 0.12, 0.1, '#8A3A2C');
        for (let i = 0; i < 2; ++i) {
            const fall = (time*0.8 + i*0.5) % 1;
            pen.oval((i ? 0.66 : -0.68), y - 0.25 + fall*0.8, 0.06, 0.1, `rgba(120,190,235,${1 - fall})`);
        }
    }
    else {
        pen.arc(0, y + 0.2, 0.2, 0.35, Math.PI - 0.35, '#8A3A2C', 0.07);
    }
}

export default person_draw;
