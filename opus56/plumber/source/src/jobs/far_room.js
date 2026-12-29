// Everything is joined, but the near radiators take all the water.
const far_room = {
    uid: 'far-room',
    title: 'The far room',
    system: 'heat',
    house: 'cottage',
    text: 'Somebody saved on the pipes. The kitchen is a sauna, and the kids at the far end freeze. Water takes the easy way: make the near ones harder to pass, and the far one gets its share.',
    shelf: ['balancing_valve', 'ball_valve', 'air_vent', 'plug'],
    base: {
        parts: [
            {uid: 'boiler', kind: 'boiler', x: 3, y: 31},
            {uid: 'pump', kind: 'pump', x: 10, y: 33, set: {speed: 1}},
            {uid: 'tank', kind: 'tank', x: 11, y: 31, turn: 2},
            {uid: 'safety', kind: 'safety_valve', x: 7, y: 28},
            {uid: 'kitchen-rad', kind: 'radiator', x: 8, y: 22, sections: 12},
            {uid: 'living-rad', kind: 'radiator', x: 17, y: 22, sections: 14},
            {uid: 'bedroom-rad', kind: 'radiator', x: 18, y: 12, sections: 8},
            {uid: 'kids-rad', kind: 'radiator', x: 30, y: 12, sections: 8},
        ],
        pipes: [
            [0, 5, 31, 5, 28, 26, 28, 26, 15, 30, 15, 30, 14],
            [0, 34, 14, 34, 16, 27, 16, 27, 30, 10, 30, 10, 35, 7, 35],
            [1, 8, 28, 8, 24],
            [1, 14, 24, 14, 30],
            [1, 17, 28, 17, 24],
            [1, 24, 24, 24, 30],
            [0, 26, 15, 18, 15, 18, 14],
            [0, 22, 14, 22, 16, 27, 16],
            [0, 12, 31, 12, 30],
        ],
    },
    goals: [
        {kind: 'room', room: 'kitchen', from: 19, to: 25},
        {kind: 'room', room: 'living', from: 19, to: 26},
        {kind: 'room', room: 'bedroom', from: 18, to: 26},
        {kind: 'room', room: 'kids', from: 22, to: 26},
    ],
    budget: 60,
    solution: {
        parts: [
            {kind: 'balancing_valve', x: 14, y: 26, set: {opening: 10}},
            {kind: 'balancing_valve', x: 24, y: 26, set: {opening: 25}},
            {kind: 'balancing_valve', x: 20, y: 15, set: {opening: 45}},
        ],
        pipes: [],
    },
};

export default far_room;
