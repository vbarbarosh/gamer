// Writes a text only where it has changed, so that a panel can be refreshed
// ten times a second for nothing.
function text_set(element, text)
{
    if (element.textContent !== text) {
        element.textContent = text;
    }
}

export default text_set;
