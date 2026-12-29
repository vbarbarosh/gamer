// What the player builds: the parts, a pipe's size by the cell it runs in,
// and the nodes where two pipes cross without joining.
function make_plan()
{
    return {next_uid: 1, parts: [], pipe_by_edge: {}, bridge_by_node: {}};
}

export default make_plan;
