// Two floors over a cellar. A room's `y1` is its floor, `y0` its ceiling;
// the cell between two rooms is the slab.
const cottage = {
    uid: 'cottage',
    name: 'Cottage',
    text: 'Two floors over a cellar',
    w: 36,
    top: 0,
    bottom: 36,
    ground: 25.2,
    roof: {peak: -1.2, eaves: 6.4, floor: 6},
    chimney: {x: 27.5},
    rooms: [
        {uid: 'attic', name: 'Attic', kind: 'attic', x0: 0, x1: 36, y0: -2, y1: 6, temp: -4},
        {uid: 'bath', name: 'Bathroom', kind: 'bath', x0: 0, x1: 13, y0: 7, y1: 16, windows: [{x: 6.9, w: 2.2, h: 2.1, y: 1.2}], lamp: 5.95},
        {uid: 'bedroom', name: 'Bedroom', kind: 'bedroom', x0: 13, x1: 25, y0: 7, y1: 16, windows: [{x: 19.4, w: 4, h: 3.2, y: 1}], lamp: 16.6, person: 'granny'},
        {uid: 'kids', name: "Kids' room", kind: 'kids', x0: 25, x1: 36, y0: 7, y1: 16, windows: [{x: 30.6, w: 3.8, h: 3.2, y: 1}], lamp: 28.9, person: 'kid'},
        {uid: 'kitchen', name: 'Kitchen', kind: 'kitchen', x0: 0, x1: 14, y0: 17, y1: 26, windows: [{x: 9.2, w: 3.6, h: 3.2, y: 1}], lamp: 8.55, person: 'mum'},
        {uid: 'living', name: 'Living room', kind: 'living', x0: 14, x1: 36, y0: 17, y1: 26, windows: [{x: 17.4, w: 4.2, h: 3.2, y: 1}, {x: 30, w: 4.2, h: 3.2, y: 1}], lamp: 25.4, person: 'dad'},
        {uid: 'cellar', name: 'Boiler room', kind: 'cellar', x0: 0, x1: 24, y0: 27, y1: 36, temp: 8, lamp: 12},
        {uid: 'store', name: 'Store', kind: 'store', x0: 24, x1: 36, y0: 27, y1: 36, temp: 8, lamp: 30},
    ],
    fixtures: [
        {uid: 'street', kind: 'street', x: 0, y: 33},
        {uid: 'sink', kind: 'sink', x: 1, y: 22},
        {uid: 'shower', kind: 'shower', x: 1, y: 8},
        {uid: 'basin', kind: 'basin', x: 6, y: 12},
        {uid: 'toilet', kind: 'toilet', x: 10, y: 11},
        {uid: 'washer', kind: 'washer', x: 26, y: 32},
    ],
};

export default cottage;
