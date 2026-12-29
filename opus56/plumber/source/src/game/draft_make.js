import plan_bill from '../plan/plan_bill.js';
import plan_copy from '../plan/plan_copy.js';
import plan_obstacles from '../plan/plan_obstacles.js';
import plan_route_lay from '../plan/plan_route_lay.js';
import route_find from '../plan/route_find.js';

const CELLS_IN_METRE = 4;

// The pipe the hand is drawing from one place to another: its way through
// the house, the plan with it laid, and what it costs.
function draft_make(game, start, goal, axis)
{
    const {plan, house, fixtures, tool} = game;
    const out = {start, goal, axis, size: tool.size, route: null, plan: null, cost: {metres: 0, price: 0}};
    if ((start.x === goal.x) && (start.y === goal.y)) {
        out.route = [start];
        return out;
    }
    const route = route_find(plan, house, plan_obstacles(plan, fixtures), start, goal, axis);
    if (route) {
        const next = plan_copy(plan);
        plan_route_lay(next, route, tool.size);
        out.route = route;
        out.plan = next;
        out.cost = {metres: (route.length - 1)/CELLS_IN_METRE, price: plan_bill(next).total - plan_bill(plan).total};
    }
    return out;
}

export default draft_make;
