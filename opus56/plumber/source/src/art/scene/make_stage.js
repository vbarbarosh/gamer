import make_pen from '../make_pen.js';

// The canvas, where it looks, and all that moves in the picture and is no
// business of the water: levers half turned, wheels, the cat.
function make_stage(canvas)
{
    const ctx = canvas.getContext('2d', {alpha: false});
    return {
        canvas, ctx, pen: make_pen(ctx),
        w: 0, h: 0, dpr: 1, time: 0,
        camera: {x: 18, y: 16, scale: 16}, camera_goal: null, is_fitted: true,
        free: {x0: 0, y0: 0, x1: 0, y1: 0, is_from_top: false},
        layer: {canvas: null, look: '', camera: null, moved_at: 0},
        shape: null, shape_net: null, rings: [],
        label_by_room: {}, pointed: {goal: null, strength: 0}, guide: {place: null, strength: 0, waited: 0},
        turn_by_uid: {}, lever_by_uid: {}, mood_by_person: {}, place_by_person: {}, sayings: {},
        cat: {room: null, x: 0, y: 0, pose: 'sit', way: 1, wait: 0, goal: null},
        smoke: 0, meter: 0,
    };
}

export default make_stage;
