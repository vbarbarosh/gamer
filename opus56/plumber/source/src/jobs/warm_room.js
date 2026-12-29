// The first job: the cellar is ready, one radiator is missing.
const warm_room = {
    uid: 'warm-room',
    title: 'One warm room',
    system: 'heat',
    house: 'cottage',
    text: 'The boiler room is ready, and two pipes wait under the living room. Hang a radiator and join it to both: hot water goes in at one end and comes back from the other.',
    shelf: ['radiator'],
    base: {
        parts: [
            {uid: 'boiler', kind: 'boiler', x: 3, y: 31},
            {uid: 'pump', kind: 'pump', x: 19, y: 30, is_flipped: true},
            {uid: 'tank', kind: 'tank', x: 12, y: 32, turn: 2},
            {uid: 'safety', kind: 'safety_valve', x: 9, y: 29},
        ],
        pipes: [
            [1, 5, 31, 5, 29, 15, 29, 15, 28],
            [1, 26, 28, 26, 30, 10, 30, 10, 35, 7, 35],
            [1, 13, 32, 13, 30],
        ],
    },
    goals: [{kind: 'room', room: 'living', from: 18}],
    budget: 200,
    solution: {
        parts: [{kind: 'radiator', x: 17, y: 22, sections: 10}],
        pipes: [[1, 15, 28, 15, 24, 17, 24], [1, 22, 24, 26, 24, 26, 28]],
    },
};

export default warm_room;
