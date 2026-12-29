// Makes an element: `dom('button.pb-button', {title: 'Undo'}, 'text', child)`.
// A property that starts with `on` is a listener, `html` is markup of ours,
// `data` and `aria` go to their attributes; empty children are skipped.
function dom(name, props, ...children)
{
    const [tag, ...classes] = name.split('.');
    const out = document.createElement(tag);
    if (classes.length > 0) {
        out.className = classes.join(' ');
    }
    for (const [key, value] of Object.entries(props || {})) {
        if (key.startsWith('on')) {
            out.addEventListener(key.slice(2), value);
        }
        else if (key === 'html') {
            out.innerHTML = value;
        }
        else if ((key === 'text') || (key === 'type') || (key === 'value') || (key === 'disabled')) {
            out[(key === 'text') ? 'textContent' : key] = value;
        }
        else {
            out.setAttribute(key, value);
        }
    }
    out.append(...children.flat().filter(v => (v !== null) && (v !== undefined) && (v !== false)));
    return out;
}

export default dom;
