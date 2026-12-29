import acts from './acts.js';
import dom from './dom.js';
import icons from './icons.js';
import jobs from '../jobs/jobs.js';
import text_set from './text_set.js';

// The card of a job that is done: three stars and what each is for, and the
// way on.
function make_win(app)
{
    const stars = ['works', 'budget', 'clean'].map(v => ({uid: v, icon: dom('span.pb-star', {html: icons.star}), text: dom('span')}));
    const title = dom('h2.pb-win-title');
    const next = dom('button.pb-button.pb-button-main', {type: 'button', onclick: () => acts.job_next(app)}, dom('span', {text: 'Next job'}), dom('span.pb-choice-icon', {html: icons.next}));
    const stay = dom('button.pb-button', {type: 'button', onclick: () => acts.win_close(app)}, dom('span', {text: 'Keep watching'}));
    const element = dom('section.pb-win.pb-panel', {'aria-label': 'The job is done', hidden: ''}, dom('div.pb-win-head', null, title, dom('div.pb-stars', null, stars.map(v => dom('div.pb-star-item', null, v.icon, v.text)))), dom('div.pb-win-buttons', null, stay, next));
    return {element, refresh};

    function refresh() {
        const {game} = app;
        element.hidden = !app.is_won;
        if (!app.is_won) {
            return;
        }
        const index = jobs.indexOf(game.job);
        const words = {
            works: 'It works',
            budget: app.stars.budget ? 'On budget' : `Over €${game.job.budget}`,
            clean: app.stars.clean ? 'Nothing broke' : 'Something broke',
        };
        text_set(title, game.is_example ? 'That is one way' : 'Job done');
        for (const star of stars) {
            star.icon.classList.toggle('pb-star-won', app.stars[star.uid]);
            text_set(star.text, words[star.uid]);
        }
        next.hidden = (index >= jobs.length - 1);
    }
}

export default make_win;
