// What the window shows, in cells of the house.
function stage_view(stage)
{
    const {camera, w, h} = stage;
    const middle = stage_middle(stage);
    return {
        x0: camera.x - middle.x/camera.scale,
        y0: camera.y - middle.y/camera.scale,
        x1: camera.x + (w - middle.x)/camera.scale,
        y1: camera.y + (h - middle.y)/camera.scale,
    };
}

// The middle of the room that the panels leave, in pixels.
function stage_middle(stage)
{
    const {free} = stage;
    return {x: (free.x0 + free.x1)/2, y: (free.y0 + free.y1)/2};
}

export default stage_view;
