import part_kinds from '../parts/part_kinds.js';

const free_townhouse = {
    uid: 'free-townhouse',
    title: 'Free build: town house',
    system: 'both',
    house: 'townhouse',
    text: 'Three floors, all of them empty. Every part is on the shelf and nobody counts the money.',
    shelf: Object.keys(part_kinds).filter(v => part_kinds[v].form !== 'fixture'),
    base: {parts: [], pipes: []},
    goals: [],
    is_free: true,
};

export default free_townhouse;
