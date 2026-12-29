// The key of the cell of pipe between two neighbouring nodes: its upper left
// node and its axis, the same whichever way it is drawn.
function edge_from_nodes(ax, ay, bx, by)
{
    if (ay === by) {
        return `${Math.min(ax, bx)},${ay},h`;
    }
    return `${ax},${Math.min(ay, by)},v`;
}

export default edge_from_nodes;
