// The four ways a pipe can go from a node.
const steps = {
    up: {x: 0, y: -1, axis: 'v', back: 'down'},
    right: {x: 1, y: 0, axis: 'h', back: 'left'},
    down: {x: 0, y: 1, axis: 'v', back: 'up'},
    left: {x: -1, y: 0, axis: 'h', back: 'right'},
};

export default steps;
