// Moves the picture by pixels of the window; the house never leaves it.
function camera_pan(stage, dx, dy)
{
    const {camera} = stage;
    camera.x = Math.max(-4, Math.min(40, camera.x - dx/camera.scale));
    camera.y = Math.max(-6, Math.min(40, camera.y - dy/camera.scale));
    stage.camera_goal = {...camera};
    stage.is_fitted = false;
}

export default camera_pan;
