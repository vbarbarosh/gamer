// The width of a label with these pieces of text, and each piece's own left
// in it as `w`.
function pill_measure(pen, parts, {size, icon})
{
    let out = size + (icon ? size*0.95 : 0) + size*0.34*Math.max(0, parts.length - 1);

    for (const part of parts) {
        part.w = pen.text_width(part.text, size, part.weight || 600);
        out += part.w;
    }
    return out;
}

export default pill_measure;
