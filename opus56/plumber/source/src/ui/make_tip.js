import dom from './dom.js';
import text_set from './text_set.js';
import thing_tip from '../game/thing_tip.js';

const WAIT_SECONDS = 0.3;
const FROM_HAND = 18;
const FROM_EDGE = 8;

// The words beside the pointer: what is under it, once it has rested there
// for a moment.
function make_tip(app)
{
    const name = dom('span.pb-tip-name');
    const text = dom('span.pb-tip-text');
    const element = dom('div.pb-tip', {role: 'tooltip', hidden: ''}, name, text);
    let shown = '';
    let waited = 0;

    return {element, step};

    function step(seconds) {
        const {game} = app;
        const is_busy = game.draft || game.held || app.hand.mode || (game.tool.kind === 'part');
        const said = (game.hover && !is_busy) ? thing_tip(game, game.hover) : null;
        const now = said ? `${said.name}|${JSON.stringify(game.hover.ring || game.hover.thing)}` : '';
        waited = (now && (now === shown)) ? waited + seconds : 0;
        shown = now;
        element.hidden = !said || (waited < WAIT_SECONDS);
        if (!element.hidden) {
            text_set(name, said.name);
            text_set(text, said.text);
            text.hidden = (said.text === '');
            tip_place(app, element);
        }
    }
}

// Over the pointer, or under it where the bar is in the way.
function tip_place(app, element)
{
    const {hand, stage} = app;
    const x = Math.max(FROM_EDGE, Math.min(stage.w - element.offsetWidth - FROM_EDGE, hand.x - element.offsetWidth/2));
    const above = hand.y - element.offsetHeight - FROM_HAND;
    const y = (above > app.panels.bar.element.offsetHeight) ? above : hand.y + FROM_HAND;
    element.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}

export default make_tip;
