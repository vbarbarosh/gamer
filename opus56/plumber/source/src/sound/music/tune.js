const VERSE = [
    {bass: 'f3', chord: 'a3 c4 f4 g4', song: 'c5 . f5 g5 a5 . . g5'},
    {bass: 'e3', chord: 'g3 c4 e4 g4', song: 'g5 . . e5 c5 . . .'},
    {bass: 'd3', chord: 'a3 c4 d4 f4', song: 'd5 . f5 g5 a5 . . c6'},
    {bass: 'c3', chord: 'a3 c4 e4 g4', song: 'a5 . . g5 e5 . . .'},
];
const OPEN_END = [
    {bass: 'bb2', chord: 'bb3 d4 f4 a4', song: 'd5 . f5 g5 d6 . . c6'},
    {bass: 'a2', chord: 'a3 c4 f4 a4', song: 'c6 . a5 g5 f5 . . .'},
    {bass: 'g2', chord: 'bb3 d4 f4 g4', song: 'd5 . f5 g5 a5 . g5 .'},
    {bass: 'c3', chord: 'bb3 c4 e4 g4', song: 'g5 . . e5 c5 . d5 .'},
];
const LAST_END = [
    {bass: 'bb2', chord: 'bb3 d4 f4 a4', song: 'd5 . f5 g5 d6 . . f6'},
    {bass: 'a2', chord: 'a3 c4 f4 a4', song: 'c6 . a5 g5 a5 . . .'},
    {bass: 'c3', chord: 'bb3 d4 f4 g4', song: 'g5 . f5 d5 f5 . g5 .'},
    {bass: 'f3', chord: 'a3 c4 f4 g4', song: 'f5 . . . . . . .'},
];
const MIDDLE = [
    {bass: 'd3', chord: 'a3 c4 d4 f4', song: 'a5 . . f5 d5 . . .'},
    {bass: 'b2', chord: 'g3 b3 d4 f4', song: 'd5 . f5 g5 b5 . g5 .'},
    {bass: 'bb2', chord: 'bb3 d4 f4 a4', song: 'f5 . . d5 f5 . . .'},
    {bass: 'a2', chord: 'a3 c4 f4 a4', song: 'a5 . g5 f5 c5 . . .'},
    {bass: 'd3', chord: 'a3 c4 d4 f4', song: 'a5 . . f5 d5 . . a5'},
    {bass: 'b2', chord: 'g3 b3 d4 f4', song: 'b5 . . a5 g5 . d5 .'},
    {bass: 'c3', chord: 'bb3 d4 f4 a4', song: 'f5 . g5 a5 c6 . . a5'},
    {bass: 'c3', chord: 'bb3 c4 e4 g4', song: 'g5 . . . c6 . . .'},
];

// The tune of the game, bar by bar, in F. Its bass walks down as water does
// in a pipe. `chord` is what the organ holds and what the tubes pick from,
// low to high; `song` is eight notes to a bar, a dot where it rests. Copper
// rings on into the next notes, so the song keeps to f, g, a, c and d, which
// go with one another, and to the notes of the chord.
const tune = [...VERSE, ...OPEN_END, ...VERSE, ...LAST_END, ...MIDDLE, ...VERSE, ...LAST_END];

export default tune;
