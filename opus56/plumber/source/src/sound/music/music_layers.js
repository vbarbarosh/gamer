import clamp from '@vbarbarosh/node-helpers/src/clamp';

// How loud each part of the band plays by the mood of the house, 1 for all
// it has. While it is built the music is thin and leaves room to think.
// Turned on, it gets its bass; as the rooms warm up come the beat, the song
// and at last the bells. When water pours out or a fire dies, only the low
// ones are left.
function music_layers({is_on, warmth, is_wrong})
{
    if (is_wrong) {
        return {organ: 1.6, tubes: 0.4, bass: 0.8, beat: 0, song: 0, bells: 0};
    }
    if (!is_on) {
        return {organ: 1.2, tubes: 0.75, bass: 0.5, beat: 0, song: 0.65, bells: 0};
    }
    return {
        organ: 1,
        tubes: 0.7 + 0.3*warmth,
        bass: 0.8 + 0.2*warmth,
        beat: clamp(0, 1, 0.25 + (warmth - 0.1)*2),
        song: clamp(0, 1, (warmth - 0.3)*2.5),
        bells: clamp(0, 1, (warmth - 0.8)*5),
    };
}

export default music_layers;
