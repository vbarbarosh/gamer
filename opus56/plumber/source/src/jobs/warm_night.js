// The radiators are there and far too strong: each room wants its own.
const warm_night = {
    uid: 'warm-night',
    title: 'Too hot to sleep',
    system: 'heat',
    house: 'cottage',
    text: 'It is warm at last, and nobody sleeps: every radiator burns at full. Granny wants 17 to 19 degrees, the kids 21, the living room 22. A thermostatic valve closes by itself when its room is warm.',
    shelf: ['thermostatic_valve', 'balancing_valve', 'ball_valve', 'plug'],
    base: {
        parts: [
            {uid: 'boiler', kind: 'boiler', x: 3, y: 31},
            {uid: 'pump', kind: 'pump', x: 10, y: 33},
            {uid: 'tank', kind: 'tank', x: 11, y: 31, turn: 2},
            {uid: 'safety', kind: 'safety_valve', x: 7, y: 28},
            {uid: 'living-rad', kind: 'radiator', x: 17, y: 22, sections: 16},
            {uid: 'bedroom-rad', kind: 'radiator', x: 18, y: 12, sections: 12},
            {uid: 'kids-rad', kind: 'radiator', x: 29, y: 12, sections: 12},
        ],
        pipes: [
            [1, 5, 31, 5, 28, 27, 28, 27, 15, 29, 15, 29, 14],
            [1, 35, 14, 35, 30, 10, 30, 10, 35, 7, 35],
            [1, 17, 28, 17, 24],
            [1, 25, 24, 25, 30],
            [1, 27, 15, 18, 15, 18, 14],
            [1, 24, 14, 24, 16, 35, 16],
            [1, 12, 31, 12, 30],
        ],
    },
    goals: [
        {kind: 'room', room: 'bedroom', from: 17, to: 19},
        {kind: 'room', room: 'kids', from: 20, to: 22},
        {kind: 'room', room: 'living', from: 21, to: 23},
    ],
    budget: 100,
    solution: {
        parts: [
            {kind: 'thermostatic_valve', x: 25, y: 26, set: {temp: 22}},
            {kind: 'thermostatic_valve', x: 21, y: 15, set: {temp: 18}},
            {kind: 'thermostatic_valve', x: 35, y: 15, set: {temp: 21}},
        ],
        pipes: [],
    },
};

export default warm_night;
