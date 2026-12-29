import part_kinds from '../parts/part_kinds.js';

const free_cottage = {
    uid: 'free-cottage',
    title: 'Free build: cottage',
    system: 'both',
    house: 'cottage',
    text: 'An empty house, every part on the shelf and nobody counting. Heat it, bring it water, or see what bursts first.',
    shelf: Object.keys(part_kinds).filter(v => part_kinds[v].form !== 'fixture'),
    base: {parts: [], pipes: []},
    goals: [],
    is_free: true,
};

export default free_cottage;
