import stage_view from './stage_view.js';

// The point of the window over a place in the house.
function point_from_cell(stage, x, y)
{
    const view = stage_view(stage);
    return {x: (x - view.x0)*stage.camera.scale, y: (y - view.y0)*stage.camera.scale};
}

export default point_from_cell;
