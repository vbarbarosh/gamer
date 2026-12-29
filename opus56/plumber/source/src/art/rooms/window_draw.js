// A window with its frame, sill and curtains, and the winter behind it.
function window_draw(pen, room, item, is_dark)
{
    const x = item.x;
    const y = room.y0 + item.y;
    const {w, h} = item;
    const has_curtains = ['living', 'bedroom', 'kids', 'study'].includes(room.kind);
    pen.box(x - 0.28, y - 0.28, w + 0.56, h + 0.56, 0.08, '#FBF8F2');
    pen.ctx.save();
    pen.ctx.beginPath();
    pen.ctx.rect(x, y, w, h);
    pen.ctx.clip();
    pen.box(x, y, w, h, 0, is_dark ? pen.fade(0, y, 0, y + h, ['#16233A', '#30435F']) : pen.fade(0, y, 0, y + h, ['#BFDDEF', '#EDF5F8']));
    pen.oval(x + w*0.3, y + h, w*0.55, h*0.24, is_dark ? '#4E658A' : '#FFFFFF');
    pen.oval(x + w*0.85, y + h, w*0.4, h*0.32, is_dark ? '#435A7D' : '#E4EEF4');
    if (is_dark) {
        pen.disc(x + w*0.25, y + h*0.25, 0.06, 'rgba(255,255,255,0.8)');
        pen.disc(x + w*0.65, y + h*0.4, 0.05, 'rgba(255,255,255,0.6)');
    }
    pen.poly([x + w*0.12, y, x + w*0.34, y, x + w*0.1, y + h, x, y + h, x, y + h*0.5], 'rgba(255,255,255,0.16)');
    pen.ctx.restore();
    pen.box(x + w/2 - 0.09, y, 0.18, h, 0, '#FBF8F2');
    if (h > 2.5) {
        pen.box(x, y + h*0.36, w, 0.14, 0, '#FBF8F2');
    }
    pen.box_line(x, y, w, h, 0, 'rgba(70,60,50,0.28)', 0.06);
    pen.box(x - 0.5, y + h + 0.24, w + 1, 0.26, 0.06, '#F1EBE0');
    pen.box(x - 0.5, y + h + 0.46, w + 1, 0.06, 0, 'rgba(70,60,50,0.28)');
    if (has_curtains) {
        curtains_draw(pen, room, {x, y, w, h});
    }
}

function curtains_draw(pen, room, {x, y, w, h})
{
    const color = {living: '#C97B5A', bedroom: '#9A86B8', kids: '#5C9AC4', study: '#7D9B76'}[room.kind];
    pen.line([x - 0.75, y - 0.42, x + w + 0.75, y - 0.42], '#7A5A40', 0.12);
    for (const side of [-1, 1]) {
        const at = (side < 0) ? x - 0.62 : x + w + 0.62;
        const inner = at - side*1.02;
        pen.poly([at, y - 0.4, inner, y - 0.4, inner - side*-0.12, y + h*0.6, at - side*0.42, y + h + 0.1, at, y + h + 0.1], color);
        pen.line([at - side*0.3, y - 0.3, at - side*0.26, y + h], 'rgba(255,255,255,0.22)', 0.1);
        pen.line([at - side*0.62, y - 0.3, at - side*0.5, y + h*0.8], 'rgba(40,20,20,0.16)', 0.1);
    }
}

export default window_draw;
