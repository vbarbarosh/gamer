// Numbers from 0 to 1 that look random and come in the same order each time
// for the same seed.
function make_random(seed)
{
    let state = seed;
    return function () {
        state = (state + 0x6D2B79F5) | 0;
        let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
        mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
        return ((mixed ^ (mixed >>> 14)) >>> 0)/4294967296;
    };
}

export default make_random;
