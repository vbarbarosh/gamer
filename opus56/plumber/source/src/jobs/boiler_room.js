const boiler_room = {
    uid: 'boiler-room',
    title: 'The boiler room',
    system: 'heat',
    house: 'cottage',
    text: 'An empty cellar this time. A boiler heats, a pump moves the water round, a tank takes it in as it grows, a safety valve lets it out before anything bursts. Warm the kitchen and the living room.',
    shelf: ['boiler', 'pump', 'tank', 'safety_valve', 'radiator', 'ball_valve'],
    base: {parts: [], pipes: []},
    goals: [{kind: 'room', room: 'kitchen', from: 20}, {kind: 'room', room: 'living', from: 20}],
    budget: 1550,
    solution: {
        parts: [
            {uid: 'boiler', kind: 'boiler', x: 3, y: 31},
            {uid: 'pump', kind: 'pump', x: 10, y: 32},
            {uid: 'tank', kind: 'tank', x: 15, y: 31, turn: 2},
            {kind: 'safety_valve', x: 7, y: 28},
            {kind: 'radiator', x: 9, y: 22, sections: 8},
            {kind: 'radiator', x: 17, y: 22, sections: 10},
        ],
        pipes: [
            [1, 5, 31, 5, 28, 17, 28, 17, 24],
            [1, 22, 24, 22, 29, 10, 29, 10, 35, 7, 35],
            [1, 9, 28, 9, 24],
            [1, 13, 24, 13, 29],
            [1, 16, 31, 16, 29],
        ],
    },
};

export default boiler_room;
