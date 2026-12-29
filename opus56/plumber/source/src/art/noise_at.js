// A number from 0 to 1 that looks random and is always the same for the same
// place, so that a wall has the same bricks in every frame.
function noise_at(i)
{
    const v = Math.sin(i*12.9898 + 4.1414)*43758.5453;
    return v - Math.floor(v);
}

export default noise_at;
