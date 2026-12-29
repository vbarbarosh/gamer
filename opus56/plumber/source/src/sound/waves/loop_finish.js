const LOUDNESS = 0.1;

// A sound that goes on and on is brought to one loudness for all of them:
// its middle, not its highest top, is what the ear goes by.
function loop_finish(wave)
{
    const loudness = Math.sqrt(wave.reduce((sum, v) => sum + v*v, 0)/wave.length);
    for (let i = 0, end = wave.length; i < end; ++i) {
        wave[i] *= LOUDNESS/loudness;
    }
}

export default loop_finish;
