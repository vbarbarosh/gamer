const STEPS = {c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11};
const A4_STEP = 57;
const A4_HERTZ = 440;

// The pitch of a note by its name: a letter, `b` after it for a half step
// down, and the octave, as in `bb3`.
function note_hertz(name)
{
    const [, letter, flat, octave] = name.match(/^([a-g])(b?)(\d)$/);
    const step = octave*12 + STEPS[letter] - (flat ? 1 : 0);
    return A4_HERTZ*2**((step - A4_STEP)/12);
}

export default note_hertz;
