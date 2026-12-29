import acts from './acts.js';
import dom from './dom.js';
import icons from './icons.js';
import jobs from '../jobs/jobs.js';
import make_logo from '../art/logo/make_logo.js';
import make_pen from '../art/make_pen.js';

const ICONS_BY_SYSTEM = {heat: ['flame'], water: ['water'], both: ['flame', 'water']};
const NAME_BY_SYSTEM = {heat: 'Heating', water: 'Water', both: 'Heating and water'};
const LOGO_SIDE = 0.9;

// The first screen: the name in pipes, the next job at hand, and all the
// others with their stars. The house behind it lives on.
function make_title(app)
{
    const logo = make_logo();
    const canvas = dom('canvas.pb-logo', {role: 'img', 'aria-label': 'Plumber'});
    const pen = make_pen(canvas.getContext('2d'));
    const play_name = dom('span.pb-play-job');
    const play = dom('button.pb-play', {type: 'button', title: 'Also with the Enter key', onclick: () => acts.job_open(app, play.dataset.job)}, dom('span.pb-play-word', {text: 'Play'}), play_name, dom('span.pb-choice-icon', {html: icons.next}));
    const list = dom('div.pb-levels');
    const element = dom('section.pb-title.pb-panel', {'aria-label': 'Jobs'}, canvas, dom('p.pb-title-text', {text: 'Lay the pipes, turn it on, and watch the house warm up.'}), play, list);
    return {element, rebuild, draw, play: () => acts.job_open(app, play.dataset.job)};

    function rebuild() {
        const {stars_by_job, last_job} = app.game.keep;
        const next = jobs.find(v => !v.is_free && !stars_by_job[v.uid]) || jobs.find(v => v.uid === last_job) || jobs[0];
        play.dataset.job = next.uid;
        play_name.textContent = next.title;
        list.replaceChildren(...jobs.map((v, i) => level_card(app, v, i, stars_by_job[v.uid])));
        canvas_fit();
    }

    function canvas_fit() {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const w = canvas.clientWidth;
        const k = w/(logo.wide + LOGO_SIDE*2);
        const h = Math.ceil(k*(logo.high + LOGO_SIDE*2));
        canvas.style.height = `${h}px`;
        canvas.width = Math.round(w*dpr);
        canvas.height = Math.round(h*dpr);
        pen.ctx.setTransform(k*dpr, 0, 0, k*dpr, LOGO_SIDE*k*dpr, LOGO_SIDE*k*dpr);
    }

    function draw(seconds) {
        if (canvas.clientWidth && (Math.round(canvas.clientWidth*Math.min(2, window.devicePixelRatio || 1)) !== canvas.width)) {
            canvas_fit();
        }
        pen.ctx.clearRect(-LOGO_SIDE, -LOGO_SIDE, logo.wide + LOGO_SIDE*2, logo.high + LOGO_SIDE*2);
        logo.draw(pen, seconds);
    }
}

function level_card(app, job, index, stars)
{
    const count = stars ? [stars.works, stars.budget, stars.clean].filter(v => v).length : 0;
    const marks = [0, 1, 2].map(v => dom((v < count) ? 'span.pb-star.pb-star-small.pb-star-won' : 'span.pb-star.pb-star-small', {html: icons.star}));
    const kinds = ICONS_BY_SYSTEM[job.system].map(v => dom(`span.pb-level-icon.pb-level-${v}`, {html: icons[v]}));
    const title = job.is_free ? 'No goals and no budget' : `${NAME_BY_SYSTEM[job.system]}. ${count} of 3 stars`;
    return dom('button.pb-level', {type: 'button', title, onclick: () => acts.job_open(app, job.uid)},
        dom('span.pb-level-kinds', null, kinds),
        dom('span.pb-level-name', {text: job.is_free ? job.title : `${index + 1}. ${job.title}`}),
        job.is_free ? null : dom('span.pb-level-stars', {'aria-label': `${count} of 3 stars`}, marks));
}

export default make_title;
