const morning_rush = {
    uid: 'morning-rush',
    title: 'Morning rush',
    system: 'water',
    house: 'townhouse',
    text: 'Three floors, half past seven, and everybody opens a tap at once. The street gives only 2.5 bar here, and every metre up and every thin pipe eats some of it.',
    shelf: ['water_heater', 'ball_valve', 'balancing_valve', 'check_valve', 'plug'],
    conditions: {street: 250},
    is_rush: true,
    base: {parts: [], pipes: []},
    goals: [
        {kind: 'tap', fixture: 'shower', need: 6, from: 36, to: 42},
        {kind: 'tap', fixture: 'basin', need: 3, from: 34, to: 42},
        {kind: 'tap', fixture: 'toilet', need: 4},
        {kind: 'tap', fixture: 'washer', need: 6},
        {kind: 'tap', fixture: 'sink', need: 4.5},
    ],
    budget: 620,
    solution: {
        parts: [{kind: 'water_heater', x: 5, y: 28}],
        pipes: [
            [2, 1, 33, 1, 27, 17, 27],
            [1, 17, 27, 17, 15],
            [1, 14, 13, 14, 15, 23, 15, 23, 13],
            [0, 19, 15, 19, 13],
            [1, 3, 27, 3, 33, 6, 33, 6, 32],
            [1, 8, 32, 8, 33, 10, 33, 10, 26, 18, 26, 18, 16, 16, 16, 16, 13],
            [0, 18, 16, 21, 16, 21, 13],
            [1, 13, 27, 13, 33],
            [1, 17, 27, 24, 27, 24, 33],
        ],
    },
};

export default morning_rush;
