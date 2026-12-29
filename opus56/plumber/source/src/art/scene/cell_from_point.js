import stage_view from './stage_view.js';

// The place in the house under a point of the window.
function cell_from_point(stage, x, y)
{
    const view = stage_view(stage);
    return {x: view.x0 + x/stage.camera.scale, y: view.y0 + y/stage.camera.scale};
}

export default cell_from_point;
