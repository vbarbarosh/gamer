import acts from './acts.js';
import dom from './dom.js';
import icons from './icons.js';
import part_kinds from '../parts/part_kinds.js';
import part_picture from './part_picture.js';
import pipe_picture from './pipe_picture.js';
import pipe_sizes from '../parts/pipe_sizes.js';

const PICTURE_W = 58;
const PICTURE_H = 40;
const MANY_PARTS = 12;

// The shelf on the left: the pipes, the parts of this job, and the bin. The
// part that the hint asks for is lit.
function make_shelf(app)
{
    const pipes = pipe_sizes.map((v, i) => dom('button.pb-pipe', {type: 'button', title: `${v.name} pipe, ${v.label}: €${v.price} a metre. Pull it from place to place (${i + 1})`, onclick: () => acts.pipe_take(app, i)}, pipe_picture(i, PICTURE_W, 26), dom('span.pb-part-name', {text: v.name}), dom('span.pb-part-price', {text: `€${v.price} a metre`})));
    const parts = dom('div.pb-parts');
    const remove = dom('button.pb-remove', {type: 'button', title: 'Click what should go. The right mouse button removes at any time (X)', onclick: () => acts.remove_take(app)}, dom('span.pb-choice-icon', {html: icons.remove}), dom('span', {text: 'Remove'}));
    const element = dom('aside.pb-shelf.pb-panel', {'aria-label': 'Pipes and parts'}, dom('div.pb-shelf-pipes', null, pipes), parts, remove);
    let cards = [];

    return {element, rebuild, refresh};

    function rebuild() {
        cards = app.game.job.shelf.map(v => ({kind: v, element: part_card(app, v)}));
        parts.replaceChildren(...cards.map(v => v.element));
        app.root.classList.toggle('pb-app-many', cards.length > MANY_PARTS);
    }

    function refresh() {
        const {tool, advice} = app.game;
        const wanted = (advice && (tool.kind === 'pipe')) ? advice.part : null;
        for (let i = 0, end = pipes.length; i < end; ++i) {
            chosen_set(pipes[i], (tool.kind === 'pipe') && (tool.size === i));
        }
        for (const card of cards) {
            chosen_set(card.element, Boolean(tool.part) && (tool.part.kind === card.kind));
            card.element.classList.toggle('pb-wanted', card.kind === wanted);
        }
        chosen_set(remove, tool.kind === 'remove');
    }
}

function part_card(app, kind_name)
{
    const kind = part_kinds[kind_name];
    const price = kind.price + (kind.section_price || 0)*(kind.section_price ? kind.sections : 0);
    const out = dom('button.pb-part', {type: 'button', title: kind.hint}, part_picture(kind_name, PICTURE_W, PICTURE_H), dom('span.pb-part-name', {text: kind.short || kind.name}), dom('span.pb-part-price', {text: `€${price}`}));
    let was_chosen = false;

    // A finger may only be looking through the shelf: it takes the part by
    // pulling it out or by a tap.
    out.addEventListener('pointerdown', function (event) {
        if (event.button !== 0) {
            return;
        }
        was_chosen = (app.game.tool.part !== null) && (app.game.tool.part.kind === kind_name);
        if (event.pointerType === 'touch') {
            app.hand.shelf_pull = {kind: kind_name, x: event.clientX, y: event.clientY};
            return;
        }
        acts.part_take(app, kind_name);
        app.hand.is_from_shelf = true;
    });
    out.addEventListener('click', function (event) {
        if ((event.detail > 0) && was_chosen) {
            acts.hand_free(app);
        }
        else {
            acts.part_take(app, kind_name);
        }
    });
    return out;
}

function chosen_set(element, is_chosen)
{
    element.classList.toggle('pb-chosen', is_chosen);
    element.setAttribute('aria-pressed', is_chosen);
}

export default make_shelf;
