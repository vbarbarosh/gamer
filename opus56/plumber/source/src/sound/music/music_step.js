import music_beat from './music_beat.js';
import music_layers from './music_layers.js';
import stroke_play from '../mixer/stroke_play.js';

const BEAT_SECONDS = 60/88;
const AHEAD_SECONDS = 0.35;
const START_SECONDS = 0.12;
const CHANGE_SPEED = 1.4;
const ORGAN_SHARE = 0.62;
const ORGAN_SWELL = 0.7;
const ORGAN_FADE = 1.5;

// Keeps the music going: writes the next beat into the mixer a moment before
// it is due, as the house is then. `music` holds the beat to come, its time
// and how loud each part of the band plays; it starts with no layers. A page
// that stood still for a while goes on from where it is, and leaves out what
// it has missed.
function music_step(music, mixer, mood, seconds)
{
    const now = mixer.ctx.currentTime;
    const goals = music_layers(mood);
    music.layers = music.layers || goals;
    for (const name of Object.keys(goals)) {
        music.layers[name] += (goals[name] - music.layers[name])*Math.min(1, seconds*CHANGE_SPEED);
    }
    if (music.next < now) {
        music.next = now + START_SECONDS;
    }
    while (music.next < now + AHEAD_SECONDS) {
        for (const item of music_beat(music.beat, music.layers, !mood.is_on)) {
            stroke_play(mixer, mixer.tune, {...item, at: music.next + item.at*BEAT_SECONDS, seconds: (item.beats || 0)*ORGAN_SHARE*BEAT_SECONDS, swell: ORGAN_SWELL, fade: ORGAN_FADE});
        }
        music.beat += 1;
        music.next += BEAT_SECONDS;
    }
}

export default music_step;
