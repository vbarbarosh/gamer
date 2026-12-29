import house_roof_y from './house_roof_y.js';

// Whether a pipe can stand at a node: inside the outer walls, over the
// lowest floor and under the roof.
function house_has_node(house, x, y)
{
    return (x >= 1)
        && (x <= house.w - 1)
        && (y <= house.bottom)
        && (y >= house_roof_y(house, x) + 1);
}

export default house_has_node;
