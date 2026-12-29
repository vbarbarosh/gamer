import stage_view from './stage_view.js';

// The panels leave another part of the window free. What the window shows
// stays as it is, till the camera is sent somewhere.
function free_set(stage, free)
{
    const {camera} = stage;
    const before = stage_view(stage);
    stage.free = free;
    const after = stage_view(stage);
    camera.x += before.x0 - after.x0;
    camera.y += before.y0 - after.y0;
    if (!stage.is_fitted) {
        stage.camera_goal = {...camera};
    }
}

export default free_set;
