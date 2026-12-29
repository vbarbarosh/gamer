const LEAST_TURN = 0.01;

// A setting of the mixer, `param`, that glides to where it is turned, in
// about `seconds`. It may be turned every frame: one that would hardly move
// is left alone.
function make_dial(param)
{
    let goal = param.value;

    return function (value, now, seconds) {
        if (Math.abs(value - goal) > Math.abs(goal)*LEAST_TURN) {
            goal = value;
            param.setTargetAtTime(value, now, seconds);
        }
    };
}

export default make_dial;
