// The two nodes of a cell of pipe, from its key.
function ends_from_edge(edge)
{
    const words = edge.split(',');
    const x = Number(words[0]);
    const y = Number(words[1]);
    const axis = words[2];
    return {x, y, x2: (axis === 'h') ? x + 1 : x, y2: (axis === 'v') ? y + 1 : y, axis};
}

export default ends_from_edge;
