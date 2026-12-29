const upstairs = {
    uid: 'upstairs',
    title: 'Upstairs too',
    system: 'heat',
    house: 'cottage',
    text: 'The boiler room stands ready; the five rooms are yours. New radiators keep air at the top and stay half cold: click one to let its air out, or hang an air vent over them all.',
    shelf: ['radiator', 'towel_rail', 'air_vent', 'ball_valve', 'balancing_valve', 'plug'],
    conditions: {has_air: true},
    base: {
        parts: [
            {uid: 'boiler', kind: 'boiler', x: 3, y: 31},
            {uid: 'pump', kind: 'pump', x: 10, y: 32},
            {uid: 'tank', kind: 'tank', x: 11, y: 31, turn: 2},
            {uid: 'safety', kind: 'safety_valve', x: 7, y: 28},
        ],
        pipes: [
            [1, 5, 31, 5, 28, 9, 28],
            [1, 13, 29, 10, 29, 10, 35, 7, 35],
            [1, 12, 31, 12, 29],
        ],
    },
    goals: [
        {kind: 'room', room: 'kitchen', from: 20},
        {kind: 'room', room: 'living', from: 20},
        {kind: 'room', room: 'bedroom', from: 19},
        {kind: 'room', room: 'kids', from: 20},
        {kind: 'room', room: 'bath', from: 21},
    ],
    budget: 850,
    solution: {
        parts: [
            {kind: 'radiator', x: 9, y: 22, sections: 6},
            {kind: 'radiator', x: 17, y: 22, sections: 10},
            {kind: 'radiator', x: 19, y: 12, sections: 6},
            {kind: 'radiator', x: 30, y: 12, sections: 8},
            {kind: 'towel_rail', x: 10, y: 7},
            {kind: 'air_vent', x: 15, y: 7, dir: 'right'},
        ],
        pipes: [
            [1, 9, 28, 15, 28, 15, 7],
            [1, 15, 15, 30, 15, 30, 14],
            [1, 34, 14, 34, 16, 16, 16, 16, 29, 13, 29],
            [0, 9, 28, 9, 24],
            [0, 12, 24, 12, 25, 13, 25, 13, 29],
            [0, 15, 25, 17, 25, 17, 24],
            [0, 22, 24, 22, 26, 16, 26],
            [0, 19, 15, 19, 14],
            [0, 22, 14, 22, 16],
            [0, 15, 15, 10, 15, 10, 11],
            [0, 12, 11, 12, 16, 16, 16],
        ],
    },
};

export default upstairs;
