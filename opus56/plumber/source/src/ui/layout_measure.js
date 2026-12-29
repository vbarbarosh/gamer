import camera_fit from '../art/scene/camera_fit.js';
import free_set from '../art/scene/free_set.js';

const MOST_DPR = 2;
const GAP = 10;
const FOLDED_HIGH = 55;

// Fits the picture to the window, and the house to the room the panels
// leave of it. The house does not move under a hand that is at work on it:
// the fit waits till the hand lets go.
function layout_measure(app, is_at_once)
{
    const {stage, root} = app;
    app.is_layout_late = Boolean(app.hand && app.hand.mode);
    if (app.is_layout_late) {
        return;
    }
    const w = root.clientWidth;
    const h = root.clientHeight;
    const dpr = Math.min(MOST_DPR, window.devicePixelRatio || 1);
    if ((stage.w !== w) || (stage.h !== h) || (stage.dpr !== dpr)) {
        stage.canvas.width = Math.round(w*dpr);
        stage.canvas.height = Math.round(h*dpr);
        Object.assign(stage, {w, h, dpr});
    }
    free_set(stage, free_area(app, w, h));
    if (stage.is_fitted) {
        camera_fit(stage, app.game.house, is_at_once);
    }
}

// Panels that slide in are measured where they will come to rest, and the
// job's card, which can lie over the house, as if it was folded.
function free_area(app, w, h)
{
    const {panels, game} = app;
    const out = {x0: 0, y0: panels.bar.element.offsetHeight, x1: w, y1: h, is_from_top: false};
    if (game.screen === 'title') {
        const box = panels.title.element;
        if (box.offsetWidth < w*0.7) {
            out.x0 = box.offsetLeft + box.offsetWidth;
        }
        else {
            out.y1 = box.offsetTop;
        }
        return out;
    }
    const shelf = panels.shelf.element;
    const {element: side, job, inspector, legend} = panels.side;
    const hint = panels.hint.element;
    app.is_card_over_house = (shelf.offsetWidth >= w*0.5);
    if (!app.is_card_over_house) {
        out.x0 = shelf.offsetLeft + shelf.offsetWidth + GAP;
        out.x1 = side.offsetLeft - GAP;
        out.y1 = hint.offsetTop;
    }
    else {
        out.y0 = job.offsetTop + FOLDED_HIGH;
        out.y1 = Math.min(...[hint, inspector, legend].filter(v => !v.hidden).map(v => v.offsetTop));
        out.is_from_top = true;
    }
    return out;
}

export default layout_measure;
