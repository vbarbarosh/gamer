// The pipes are there and right, only the street pushes too hard.
const angry_street = {
    uid: 'angry-street',
    title: 'The angry street',
    system: 'water',
    house: 'cottage',
    text: 'The pipes were laid long ago, but a new pumping station down the street pushes at 7.5 bar, and the hoses at the taps hold six. Turn it on and see, then put it right.',
    shelf: ['pressure_reducer', 'ball_valve', 'balancing_valve', 'check_valve', 'safety_valve', 'gauge', 'plug'],
    conditions: {street: 750},
    base: {
        parts: [{uid: 'gauge', kind: 'gauge', x: 8, y: 34}],
        pipes: [
            [1, 1, 34, 12, 34, 12, 28, 2, 28, 2, 14],
            [0, 12, 28, 16, 28, 16, 17, 11, 17, 11, 14],
            [0, 12, 34, 26, 34],
        ],
    },
    goals: [
        {kind: 'tap', fixture: 'sink', need: 5},
        {kind: 'tap', fixture: 'toilet', need: 4},
        {kind: 'tap', fixture: 'washer', need: 6},
    ],
    budget: 50,
    solution: {
        parts: [{kind: 'pressure_reducer', x: 5, y: 34}],
        pipes: [],
    },
};

export default angry_street;
