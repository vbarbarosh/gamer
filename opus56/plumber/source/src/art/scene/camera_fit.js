const AIR_LEFT = 2.6;
const AIR_ABOVE = 1.9;
const AIR_BELOW = 1.3;

// Turns the camera to the whole house, as near as the panels allow; it gets
// there by itself, or at once. Where a card may come up from below, the house
// stands as high as it can.
function camera_fit(stage, house, is_at_once)
{
    const {free} = stage;
    const w = house.w + AIR_LEFT*2;
    const top = house.roof.peak - AIR_ABOVE;
    const h = house.bottom + AIR_BELOW - top;
    const scale = Math.max(5, Math.min((free.x1 - free.x0)/w, (free.y1 - free.y0)/h));
    const middle = free.is_from_top ? (free.y1 - free.y0)/scale/2 : h/2;
    stage.camera_goal = {x: house.w/2, y: top + middle, scale};
    if (is_at_once) {
        stage.camera = {...stage.camera_goal};
    }
}

export default camera_fit;
