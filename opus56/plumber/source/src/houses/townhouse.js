// Three floors, the boiler room on the ground floor.
const townhouse = {
    uid: 'townhouse',
    name: 'Town house',
    text: 'Three floors',
    w: 36,
    top: 0,
    bottom: 35,
    ground: 34.6,
    roof: {peak: -1.6, eaves: 5.4, floor: 5},
    chimney: {x: 7.5},
    rooms: [
        {uid: 'attic', name: 'Attic', kind: 'attic', x0: 0, x1: 36, y0: -2, y1: 5, temp: -4},
        {uid: 'bedroom', name: 'Bedroom', kind: 'bedroom', x0: 0, x1: 12, y0: 6, y1: 15, windows: [{x: 6.4, w: 4, h: 3.2, y: 1}], lamp: 4, person: 'granny'},
        {uid: 'bath', name: 'Bathroom', kind: 'bath', x0: 12, x1: 25, y0: 6, y1: 15, windows: [{x: 18.9, w: 2.2, h: 2.1, y: 1.2}], lamp: 17.95},
        {uid: 'kids', name: "Kids' room", kind: 'kids', x0: 25, x1: 36, y0: 6, y1: 15, windows: [{x: 30.6, w: 3.8, h: 3.2, y: 1}], lamp: 28.9, person: 'kid'},
        {uid: 'living', name: 'Living room', kind: 'living', x0: 0, x1: 21, y0: 16, y1: 25, windows: [{x: 2.6, w: 4.2, h: 3.2, y: 1}, {x: 15.4, w: 4.2, h: 3.2, y: 1}], lamp: 10.6, person: 'dad'},
        {uid: 'study', name: 'Study', kind: 'study', x0: 21, x1: 36, y0: 16, y1: 25, windows: [{x: 30, w: 4, h: 3.2, y: 1}], lamp: 26.6, person: 'aunt'},
        {uid: 'cellar', name: 'Boiler room', kind: 'cellar', x0: 0, x1: 16, y0: 26, y1: 35, temp: 6, lamp: 8},
        {uid: 'hall', name: 'Hall', kind: 'hall', x0: 16, x1: 22, y0: 26, y1: 35, windows: [], lamp: 19},
        {uid: 'kitchen', name: 'Kitchen', kind: 'kitchen', x0: 22, x1: 36, y0: 26, y1: 35, windows: [{x: 31.2, w: 3.6, h: 3.2, y: 1}], lamp: 30.55, person: 'mum'},
    ],
    fixtures: [
        {uid: 'street', kind: 'street', x: 0, y: 32},
        {uid: 'shower', kind: 'shower', x: 13, y: 7},
        {uid: 'basin', kind: 'basin', x: 18, y: 11},
        {uid: 'toilet', kind: 'toilet', x: 22, y: 10},
        {uid: 'sink', kind: 'sink', x: 23, y: 31},
        {uid: 'washer', kind: 'washer', x: 13, y: 31},
    ],
};

export default townhouse;
