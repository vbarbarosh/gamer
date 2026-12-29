const kitchen_water = {
    uid: 'kitchen-water',
    title: 'Water in the house',
    system: 'water',
    house: 'cottage',
    text: 'The street water comes into the cellar on the left. Take it to the kitchen tap, to the toilet upstairs and to the washing machine. A pipe that ends on another one joins it.',
    shelf: ['ball_valve', 'plug'],
    base: {parts: [], pipes: []},
    goals: [
        {kind: 'tap', fixture: 'sink', need: 5},
        {kind: 'tap', fixture: 'toilet', need: 4},
        {kind: 'tap', fixture: 'washer', need: 6},
    ],
    budget: 75,
    solution: {
        parts: [{kind: 'ball_valve', x: 4, y: 34}],
        pipes: [[1, 1, 34, 6, 34, 6, 28, 2, 28, 2, 24], [0, 6, 28, 11, 28, 11, 14], [0, 6, 34, 26, 34]],
    },
};

export default kitchen_water;
