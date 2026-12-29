import acts from './acts.js';
import dom from './dom.js';
import format_temp from '../helpers/format_temp.js';
import goal_text from './goal_text.js';
import icons from './icons.js';
import plan_bill from '../plan/plan_bill.js';
import text_set from './text_set.js';

const RING_LONG = 50.27;
const RING = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle class="pb-ring-back" cx="10" cy="10" r="8"/><circle class="pb-ring-share" cx="10" cy="10" r="8" transform="rotate(-90 10 10)"/><path class="pb-ring-tick" d="m6 10.4 2.8 2.8L14.2 7.4"/></svg>';

// The job: what is wanted, how far each goal has come, and what it costs so
// far.
function make_job_card(app)
{
    const title = dom('h1.pb-job-title');
    const sum = dom('span.pb-job-sum');
    const unfold = dom('button.pb-icon.pb-job-unfold', {type: 'button', title: 'The job in full', 'aria-label': 'The job in full', html: icons.unfold, onclick: () => fold(!element.classList.contains('pb-job-folded'))});
    const text = dom('p.pb-job-text');
    const goals = dom('ul.pb-goals');
    const spent = dom('span.pb-bill-spent');
    const budget = dom('span.pb-bill-budget');
    const share = dom('div.pb-bill-share');
    const lines = dom('div.pb-bill-lines');
    const bar = dom('span.pb-bill-bar', null, share);
    const bill = dom('details.pb-bill', null, dom('summary.pb-bill-sum', {title: 'What it is made of'}, dom('span.pb-bill-head', null, spent, budget), bar), lines);
    const example = dom('button.pb-button', {type: 'button', onclick: () => acts.example_toggle(app)}, dom('span.pb-choice-icon', {html: icons.example}), dom('span'));
    const restart = dom('button.pb-button', {type: 'button', title: 'Take away all that was laid. Undo brings it back', onclick: () => acts.job_restart(app)}, dom('span.pb-choice-icon', {html: icons.restart}), dom('span', {text: 'Start over'}));
    const buttons = dom('div.pb-job-buttons', null, example, restart);
    const element = dom('section.pb-job.pb-panel', {'aria-label': 'The job'}, dom('div.pb-job-head', null, title, sum, unfold), dom('div.pb-job-body', null, text, goals, bill, buttons));
    let rows = [];

    return {element, rebuild, refresh, fold};

    function fold(is_folded) {
        element.classList.toggle('pb-job-folded', is_folded);
        unfold.setAttribute('aria-expanded', !is_folded);
    }

    function rebuild() {
        const {game} = app;
        title.textContent = game.job.title;
        text.textContent = game.job.text;
        rows = game.progress.items.map(v => goal_row(app, v));
        goals.replaceChildren(...rows.map(v => v.element));
        goals.hidden = (rows.length === 0);
        example.hidden = Boolean(game.job.is_free);
        budget.hidden = Boolean(game.job.is_free);
        bar.hidden = Boolean(game.job.is_free);
        bill.open = false;
        fold(false);
    }

    function refresh() {
        const {game} = app;
        for (const row of rows) {
            goal_row_refresh(row, game);
        }
        text_set(example.lastChild, game.is_example ? 'Back to my pipes' : 'Show an example');
        example.title = game.is_example ? 'Your own pipes lie as you left them' : 'One way to do it. Your own pipes are kept';
        const is_untouched = (game.past.length === 0) && (game.plan.next_uid === game.base.next_uid) && (Object.keys(game.plan.pipe_by_edge).length === Object.keys(game.base.pipe_by_edge).length);
        restart.disabled = is_untouched || game.is_example;
        restart.title = restart.disabled ? 'Nothing was laid yet' : 'Take away all that was laid. Undo brings it back';
        if (game.plan !== app.billed_plan) {
            app.billed_plan = game.plan;
            bill_refresh(game);
        }
        text_set(sum, sum_text(game, spent.textContent));
    }

    function bill_refresh(game) {
        const {lines: list, total} = plan_bill(game.plan, game.base);
        const limit = game.job.budget || Math.max(total, 1);
        text_set(spent, `€${total}`);
        text_set(budget, game.job.is_free ? '' : ` of €${game.job.budget}`);
        bill.classList.toggle('pb-bill-over', !game.job.is_free && (total > limit));
        share.style.transform = `scaleX(${Math.min(1, total/limit)})`;
        lines.replaceChildren(...((list.length > 0) ? list.map(v => bill_line(v)) : [dom('span.pb-bill-name', {text: 'Nothing was bought yet'})]));
    }
}

// The whole job in a few words, for a small window.
function sum_text(game, spent)
{
    const {items} = game.progress;
    return game.job.is_free ? spent : `${items.filter(v => v.is_passed).length} of ${items.length}, ${spent}`;
}

function bill_line({name, count, unit, price})
{
    const number = unit ? `${Math.round(count*10)/10} ${unit}` : `${count} ×`;
    return dom('div.pb-bill-line', null, dom('span.pb-bill-name', {text: `${number} ${name}`}), dom('span', {text: `€${Math.round(price)}`}));
}

function goal_row(app, item)
{
    const {game} = app;
    const {name, wants} = goal_text(game, item.goal);
    const value = dom('span.pb-goal-value');
    const ring = dom('span.pb-ring', {html: RING});
    const element = dom('li.pb-goal', {title: `${name}: ${wants}`, onpointerenter: () => point_at(game, item.uid), onpointerleave: () => point_at(game, null)}, ring, dom('span.pb-goal-name', {text: name}), value);
    return {item, element, value, ring, wants};
}

function point_at(game, uid)
{
    game.pointed = uid;
}

function goal_row_refresh(row, game)
{
    const item = game.progress.items.find(v => v.uid === row.item.uid);
    const {check, goal} = item;
    const share = item.is_passed ? 1 : (check ? check.share : 0);
    row.element.classList.toggle('pb-goal-passed', item.is_passed);
    row.element.classList.toggle('pb-goal-wrong', item.is_wrong);
    row.ring.firstChild.children[1].style.strokeDashoffset = RING_LONG*(1 - share);
    text_set(row.value, goal_value(game, row, check, goal));
}

function goal_value(game, row, check, goal)
{
    if (!game.sim.is_on || !check) {
        return row.wants;
    }
    if (goal.kind === 'room') {
        return `${format_temp(check.temp)} of ${goal.from}${goal.to === undefined ? '' : `–${goal.to}`}°`;
    }
    if (!check.is_open) {
        return row.wants;
    }
    return `${check.flow.toFixed(1)} of ${goal.need} l/min${goal.from ? `, ${Math.round(check.temp)}°` : ''}`;
}

export default make_job_card;
