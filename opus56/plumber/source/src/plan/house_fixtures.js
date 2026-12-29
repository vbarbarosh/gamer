import part_kinds from '../parts/part_kinds.js';

// The fixtures a job works with: all those of the house that carry water,
// or none of them in a house that is only heated.
function house_fixtures(house, system)
{
    if (system === 'heat') {
        return [];
    }
    return house.fixtures.filter(v => part_kinds[v.kind].form === 'fixture');
}

export default house_fixtures;
