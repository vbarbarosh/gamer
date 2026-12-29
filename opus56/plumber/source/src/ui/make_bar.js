import acts from './acts.js';
import dom from './dom.js';
import icons from './icons.js';
import text_set from './text_set.js';

const SPEEDS = [1, 3, 8];
const REPOSITORY = 'https://github.com/vbarbarosh/gamer';
const VIEWS = [
    {uid: 'water', name: 'Water', hint: 'How warm the water is, and where it runs'},
    {uid: 'heat', name: 'Heat', hint: 'The house as a heat camera sees it'},
    {uid: 'pressure', name: 'Pressure', hint: 'How hard the water pushes, in bar'},
    {uid: 'flow', name: 'Flow', hint: 'How much water runs, in litres a minute'},
];

// The bar on top: the game on the left, the running of the house in the
// middle, the page's own switches on the right.
function make_bar(app)
{
    const power = dom('button.pb-power', {type: 'button', onclick: () => acts.power_toggle(app)}, dom('span.pb-power-icon', {html: icons.power}), dom('span.pb-power-text', {text: 'Turn on'}));
    const speeds = SPEEDS.map(v => dom('button.pb-choice', {type: 'button', title: `Time runs ${v} times as fast`, onclick: () => acts.speed_set(app, v)}, `${v}×`));
    const views = VIEWS.map(v => dom('button.pb-choice', {type: 'button', title: `${v.hint} (V goes on)`, 'aria-label': v.name, onclick: () => acts.view_set(app, v.uid)}, dom('span.pb-choice-icon', {html: icons[v.uid]}), dom('span.pb-choice-text', {text: v.name})));
    const undo = icon_button('undo', 'Undo (Ctrl+Z)', () => acts.undo(app));
    const redo = icon_button('redo', 'Do it again (Ctrl+Y)', () => acts.redo(app));
    const fit = icon_button('fit', 'Show the whole house (0)', () => acts.whole_house_show(app));
    const music = icon_button('music', 'Music', () => acts.music_toggle(app));
    const sounds = icon_button('sound', 'Sounds', () => acts.sounds_toggle(app));
    const theme = icon_button('sun', 'Light theme: turn it dark', () => acts.theme_toggle(app));
    const github = dom('a.pb-icon', {href: REPOSITORY, title: 'The code on GitHub', 'aria-label': 'The code on GitHub', target: '_blank', rel: 'noopener', html: icons.github});
    const jobs = dom('button.pb-jobs', {type: 'button', title: 'Back to the list of jobs', onclick: () => acts.title_show(app)}, dom('span.pb-choice-icon', {html: icons.jobs}), dom('span.pb-choice-text', {text: 'Jobs'}));
    const run = dom('div.pb-run', {role: 'group', 'aria-label': 'Running the house'}, power, dom('div.pb-choices', {role: 'group', 'aria-label': 'How fast time runs'}, speeds), dom('div.pb-choices.pb-views', {role: 'group', 'aria-label': 'What the pipes show'}, views));
    const tools = dom('div.pb-tools', null, undo, redo, fit);
    const element = dom('header.pb-bar', null,
        dom('div.pb-brand', null, dom('span.pb-brand-icon', {html: icons.logo}), dom('span.pb-brand-name', {text: 'Plumber'}), dom('span.pb-brand-version', {text: `v${__VERSION__}`}), jobs),
        run,
        dom('div.pb-end', null, tools, music, sounds, github, theme));
    return {element, refresh};

    function refresh() {
        const {game, stage} = app;
        const is_on = game.sim.is_on;
        element.classList.toggle('pb-bar-title', game.screen === 'title');
        text_set(power.lastChild, is_on ? 'Turn off' : 'Turn on');
        power.classList.toggle('pb-power-on', is_on);
        power.title = is_on ? 'Stop everything and let the water out (Space)' : 'Let the water in and light the fire (Space)';
        for (let i = 0, end = SPEEDS.length; i < end; ++i) {
            choice_set(speeds[i], game.speed === SPEEDS[i]);
        }
        for (let i = 0, end = VIEWS.length; i < end; ++i) {
            choice_set(views[i], game.view === VIEWS[i].uid);
        }
        button_enable(undo, game.past.length > 0, 'Undo (Ctrl+Z)', 'Nothing to undo yet');
        button_enable(redo, game.future.length > 0, 'Do it again (Ctrl+Y)', 'Nothing was undone');
        button_enable(fit, !stage.is_fitted, 'Show the whole house (0)', 'The whole house is in view');
        icon_set(music, game.keep.is_music_off ? 'no_music' : 'music', game.keep.is_music_off ? 'Music is off: turn it on (M)' : 'Music is on: turn it off (M)');
        icon_set(sounds, game.keep.is_muted ? 'mute' : 'sound', game.keep.is_muted ? 'Sounds are off: turn them on (S)' : 'Sounds are on: turn them off (S)');
        icon_set(theme, game.is_dark ? 'moon' : 'sun', game.is_dark ? 'Dark theme: turn it light' : 'Light theme: turn it dark');
    }
}

function icon_button(icon, title, click)
{
    return dom('button.pb-icon', {type: 'button', title, 'aria-label': title, html: icons[icon], 'data-icon': icon, onclick: click});
}

function icon_set(button, icon, title)
{
    if (button.dataset.icon !== icon) {
        button.dataset.icon = icon;
        button.innerHTML = icons[icon];
        button.title = title;
        button.setAttribute('aria-label', title);
    }
}

function choice_set(button, is_chosen)
{
    button.classList.toggle('pb-choice-chosen', is_chosen);
    button.setAttribute('aria-pressed', is_chosen);
}

// A button that can do nothing now says why.
function button_enable(button, is_enabled, title, reason)
{
    button.disabled = !is_enabled;
    button.title = is_enabled ? title : reason;
}

export default make_bar;
