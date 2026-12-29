const hot_shower = {
    uid: 'hot-shower',
    title: 'A hot shower',
    system: 'water',
    house: 'cottage',
    text: 'A water heater warms the water as it runs through. The shower and the kitchen tap each want a cold pipe and a hot one, and mix the two by themselves.',
    shelf: ['water_heater', 'ball_valve', 'check_valve', 'plug'],
    base: {parts: [], pipes: []},
    goals: [
        {kind: 'tap', fixture: 'shower', need: 7, from: 36, to: 42},
        {kind: 'tap', fixture: 'sink', need: 5, from: 36, to: 44},
    ],
    budget: 480,
    solution: {
        parts: [{kind: 'water_heater', x: 12, y: 29}],
        pipes: [
            [1, 1, 34, 2, 34, 2, 14],
            [1, 2, 34, 13, 34, 13, 33],
            [1, 15, 33, 15, 34, 17, 34, 17, 28, 4, 28, 4, 14],
        ],
    },
};

export default hot_shower;
