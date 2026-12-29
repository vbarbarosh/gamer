import cell_from_point from './cell_from_point.js';

const NEAREST = 70;
const FARTHEST = 7;

// Goes nearer or farther by `factor`, round a point of the window that stays
// where it is.
function camera_zoom(stage, factor, x, y)
{
    const {camera} = stage;
    const before = cell_from_point(stage, x, y);
    camera.scale = Math.max(FARTHEST, Math.min(NEAREST, camera.scale*factor));
    const after = cell_from_point(stage, x, y);
    camera.x += before.x - after.x;
    camera.y += before.y - after.y;
    camera.x = Math.max(-4, Math.min(40, camera.x));
    camera.y = Math.max(-6, Math.min(40, camera.y));
    stage.camera_goal = {...camera};
    stage.is_fitted = false;
}

export default camera_zoom;
