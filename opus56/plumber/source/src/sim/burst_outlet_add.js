const BURST_QUAD = 260;

// A part that burst pours from the first of its ports.
function burst_outlet_add(net, part)
{
    const node = net.nodes.find(v => v.port_names.some(vv => vv.startsWith(`${part.uid}.`)));
    if (node) {
        net.outlets.push({kind: 'burst', part, node, lin: 0, quad: BURST_QUAD, is_open: true, flow: 0, dir: {x: 0, y: -1}});
    }
}

export default burst_outlet_add;
