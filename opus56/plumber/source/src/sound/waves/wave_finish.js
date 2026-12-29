import wave_rate from './wave_rate.js';

const FADE_SECONDS = 0.02;

// A stroke is as loud as it can be, and its end is silent, so that nothing
// clicks where it stops.
function wave_finish(wave)
{
    const fade = Math.round(FADE_SECONDS*wave_rate);
    const top = wave.reduce((most, v) => Math.max(most, Math.abs(v)), 0);
    for (let i = 0, end = wave.length; i < end; ++i) {
        wave[i] *= Math.min(1, (end - 1 - i)/fade)/top;
    }
}

export default wave_finish;
