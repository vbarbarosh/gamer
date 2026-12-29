import make_dial from '../mixer/make_dial.js';

const GLIDE_SECONDS = 0.14;
const LAST_SECONDS = 1;

// One of the voices of the house, a loop that goes on and on. What comes out
// sets how loud it is now, 0 to 1, how high, and on which side. It is plugged
// into the mixer only while it can be heard: a silent one costs nothing.
function make_voice(mixer, {wave, level, dull})
{
    const {ctx} = mixer;
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const pan = ctx.createStereoPanner();
    source.buffer = mixer.buffer_by_wave[wave];
    source.loop = true;
    filter.frequency.value = dull;
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(pan);
    source.start();
    const level_turn = make_dial(gain.gain);
    const pitch_turn = make_dial(source.playbackRate);
    const side_turn = make_dial(pan.pan);
    let heard_till = 0;
    let is_plugged = false;

    return function (share, pitch, side) {
        const now = ctx.currentTime;
        const glide = is_plugged ? GLIDE_SECONDS : 0;
        level_turn(share*level, now, GLIDE_SECONDS);
        if (share > 0) {
            pitch_turn(pitch, now, glide);
            side_turn(side, now, glide);
            heard_till = now + LAST_SECONDS;
        }
        if (is_plugged === (now < heard_till)) {
            return;
        }
        is_plugged = !is_plugged;
        if (is_plugged) {
            pan.connect(mixer.sounds);
        }
        else {
            pan.disconnect();
        }
    };
}

export default make_voice;
