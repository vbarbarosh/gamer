import dom from './dom.js';
import make_inspector from './make_inspector.js';
import make_job_card from './make_job_card.js';
import make_legend from './make_legend.js';

// The column on the right: the job, and under it the card of what is picked
// and the scale of the view.
// `fold` leaves the job's name alone where the window is small.
function make_side(app)
{
    const job = make_job_card(app);
    const inspector = make_inspector(app);
    const legend = make_legend(app);
    const element = dom('aside.pb-side', null, job.element, inspector.element, legend.element);
    return {element, job: job.element, inspector: inspector.element, legend: legend.element, rebuild, refresh, fold: job.fold};

    function rebuild() {
        job.rebuild();
    }

    function refresh() {
        job.refresh();
        inspector.refresh();
        legend.refresh();
    }
}

export default make_side;
