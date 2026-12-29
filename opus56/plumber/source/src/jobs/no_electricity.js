const no_electricity = {
    uid: 'no-electricity',
    title: 'No electricity',
    system: 'heat',
    house: 'cottage',
    text: 'The line is down till spring, so no pump. But hot water is light and rises by itself, and cold water sinks. Give it wide pipes and height: straight up to an open tank under the roof, then down through the radiators.',
    shelf: ['wood_boiler', 'open_tank', 'radiator', 'towel_rail', 'air_vent', 'ball_valve', 'balancing_valve', 'plug'],
    base: {parts: [], pipes: []},
    goals: [
        {kind: 'room', room: 'kitchen', from: 19},
        {kind: 'room', room: 'living', from: 19},
        {kind: 'room', room: 'bedroom', from: 18},
    ],
    budget: 2100,
    solution: {
        parts: [
            {uid: 'boiler', kind: 'wood_boiler', x: 3, y: 31},
            {uid: 'tank', kind: 'open_tank', x: 14, y: 2},
            {kind: 'radiator', x: 8, y: 22, sections: 10},
            {kind: 'radiator', x: 18, y: 12, sections: 10},
            {kind: 'radiator', x: 26, y: 22, sections: 16},
        ],
        pipes: [
            [2, 5, 31, 5, 6, 26, 6, 26, 24],
            [2, 16, 6, 16, 4],
            [2, 34, 24, 34, 35, 7, 35],
            [2, 7, 6, 7, 24, 8, 24],
            [2, 13, 24, 13, 35],
            [1, 18, 6, 18, 14],
            [1, 23, 14, 24, 14, 24, 35],
        ],
    },
};

export default no_electricity;
