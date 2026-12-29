import dom from './dom.js';
import icons from './icons.js';

const ICON_BY_TONE = {info: 'example', good: 'tick', bad: 'warning'};
const NOTE_MS = 3200;
const FADE_MS = 140;

// One line under the house: what would help just now, or why something could
// not be done. A new line fades in where the old one fades out.
function make_hint(app)
{
    const icon = dom('span.pb-hint-icon');
    const text = dom('span.pb-hint-text');
    const line = dom('div.pb-hint-line', null, icon, text);
    const element = dom('div.pb-hint', {role: 'status'}, line);
    let shown = null;
    let note = null;
    let timer = null;

    return {element, refresh, note_set};

    function note_set(words) {
        note = {tone: 'bad', text: words, until: performance.now() + NOTE_MS};
        refresh();
    }

    function refresh() {
        if (note && (note.until < performance.now())) {
            note = null;
        }
        const said = (app.game.screen === 'job') ? (note || hand_words(app) || app.game.advice) : null;
        const words = said ? said.text : '';
        if (shown === words) {
            return;
        }
        const is_same_kind = shown && words && (shown.replace(/[\d.]+/g, '') === words.replace(/[\d.]+/g, ''));
        shown = words;
        if (is_same_kind) {
            text.textContent = words;
            return;
        }
        clearTimeout(timer);
        line.classList.add('pb-hint-gone');
        timer = setTimeout(function () {
            if (said) {
                text.textContent = words;
                icon.innerHTML = icons[ICON_BY_TONE[said.tone]];
                line.dataset.tone = said.tone;
                line.classList.remove('pb-hint-gone');
            }
        }, FADE_MS);
    }
}

// What the hand can do with what it holds.
function hand_words(app)
{
    const {game, hand} = app;
    const has_keys = !matchMedia('(hover: none)').matches;
    if (game.tool.kind === 'remove') {
        return {tone: 'info', text: has_keys ? 'Click what should go. Esc puts the tool away.' : 'Tap what should go.'};
    }
    if (game.held && game.held.reason) {
        return {tone: 'bad', text: `${game.held.reason}.`};
    }
    if (game.tool.kind === 'part') {
        return {tone: 'info', text: has_keys ? 'Click where it should stand. Esc puts it back.' : 'Tap where it should stand.'};
    }
    if (hand.is_sticky && game.draft) {
        return {tone: 'info', text: has_keys ? 'Click where the pipe should go. Esc stops.' : 'Tap where the pipe should go.'};
    }
    return null;
}

export default make_hint;
