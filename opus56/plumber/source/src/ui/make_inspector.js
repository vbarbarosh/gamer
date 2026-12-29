import acts from './acts.js';
import dom from './dom.js';
import icons from './icons.js';
import part_controls from './part_controls.js';
import part_kinds from '../parts/part_kinds.js';
import pipe_sizes from '../parts/pipe_sizes.js';
import text_set from './text_set.js';
import thing_state_text from '../game/thing_state_text.js';

const PIPE_HINTS = [
    'Holds little water and warms up fast, but lets only a little through.',
    'Enough for a few radiators or taps.',
    'For the main line of a big house, and where no pump helps.',
];

// The card of what is picked, or of the part in the hand: what it is for,
// how it does just now, what can be set on it.
function make_inspector(app)
{
    const name = dom('h2.pb-inspector-name');
    const price = dom('span.pb-inspector-price');
    const hint = dom('p.pb-note');
    const state = dom('p.pb-inspector-state');
    const controls = dom('div.pb-controls');
    const remove = dom('button.pb-button.pb-button-remove', {type: 'button', title: 'Also with the Delete key, or the right mouse button', onclick: () => acts.thing_take_away(app, app.game.picked)}, dom('span.pb-choice-icon', {html: icons.remove}), dom('span', {text: 'Remove'}));
    const element = dom('section.pb-inspector.pb-panel', {'aria-label': 'What is picked', hidden: ''}, dom('div.pb-inspector-head', null, name, price), hint, state, controls, remove);
    let shown = '';

    return {element, refresh};

    function refresh() {
        const {game} = app;
        const thing = subject_find(game);
        element.hidden = !thing;
        if (!thing) {
            shown = '';
            return;
        }
        const look = JSON.stringify([thing.key, thing.part, thing.size, game.is_example]);
        if (look !== shown) {
            const is_pulling = element.contains(document.activeElement) && (document.activeElement.type === 'range');
            shown = look;
            text_set(name, thing.name);
            text_set(price, thing.price);
            text_set(hint, thing.hint);
            if (!is_pulling) {
                controls.replaceChildren(...thing.controls(app));
            }
        }
        const words = thing.is_held ? '' : thing_state_text(game, game.picked);
        text_set(state, words);
        state.hidden = (words === '');
        element.classList.toggle('pb-inspector-held', thing.is_held);
        remove.hidden = thing.is_held || thing.is_fixture;
        remove.disabled = Boolean(thing.is_locked);
        remove.title = thing.is_locked ? 'It came with the house and stays' : 'Also with the Delete key, or the right mouse button';
    }
}

function subject_find(game)
{
    const {tool, picked, plan, fixtures, sim, base} = game;
    if (tool.part) {
        return part_subject({...tool.part, uid: 'new'}, true);
    }
    if (!picked) {
        return null;
    }
    if (picked.kind === 'pipe') {
        const run = sim.net.run_by_edge[picked.edge];
        return run ? pipe_subject(run, picked, base) : null;
    }
    const part = plan.parts.find(v => v.uid === picked.uid) || fixtures.find(v => v.uid === picked.uid);
    return part ? part_subject(part, false) : null;
}

function part_subject(part, is_held)
{
    const kind = part_kinds[part.kind];
    const total = (kind.price || 0) + (kind.section_price || 0)*(part.sections || 0);
    return {
        key: part.uid, part, is_held, is_locked: part.is_locked, is_fixture: kind.form === 'fixture',
        name: kind.name, price: kind.price ? `€${total}` : '',
        hint: kind.hint || 'Belongs to the house. Click it while the water is on to open it by hand.',
        controls: v => is_held ? [] : part_controls(v, part),
    };
}

function pipe_subject(run, picked, base)
{
    const size = pipe_sizes[run.size];
    const metres = run.cells.length/4;
    return {
        key: run.uid, size: run.size, is_held: false, is_fixture: false,
        is_locked: run.cells.every(v => base.pipe_by_edge[v.edge] !== undefined),
        name: `${size.name} pipe`, price: `€${Math.round(metres*size.price*10)/10}`,
        hint: `${size.label} wide, ${metres.toFixed(1)} m long. ${PIPE_HINTS[run.size]}`,
        controls: v => [size_choices(v, run, picked)],
    };
}

function size_choices(app, run, picked)
{
    const buttons = pipe_sizes.map((v, i) => dom((i === run.size) ? 'button.pb-choice.pb-choice-chosen' : 'button.pb-choice', {type: 'button', 'aria-pressed': i === run.size, onclick: () => acts.pipe_resize(app, picked, i)}, v.name));
    return dom('div.pb-control', null, dom('span.pb-control-name', {text: 'Width'}), dom('div.pb-choices', {role: 'group', 'aria-label': 'Width'}, buttons));
}

export default make_inspector;
