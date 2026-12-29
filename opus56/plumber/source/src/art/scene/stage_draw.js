import backdrop_draw from './backdrop_draw.js';
import bubbles_draw from './bubbles_draw.js';
import build_draw from './build_draw.js';
import fixture_draw from '../fixtures/fixture_draw.js';
import folk_draw from './folk_draw.js';
import guide_draw from './guide_draw.js';
import heat_view_draw from './heat_view_draw.js';
import heat_waves_draw from '../effects/heat_waves_draw.js';
import house_room_at from '../../plan/house_room_at.js';
import labels_draw from './labels_draw.js';
import leaks_draw from '../effects/leaks_draw.js';
import part_draw from '../parts/part_draw.js';
import part_kinds from '../../parts/part_kinds.js';
import part_reading from '../parts/part_reading.js';
import pipe_labels_draw from './pipe_labels_draw.js';
import pipes_draw from '../pipes/pipes_draw.js';
import pipes_shape from '../pipes/pipes_shape.js';
import pointed_draw from './pointed_draw.js';
import puddles_draw from '../effects/puddles_draw.js';
import rings_find from './rings_find.js';
import room_air_draw from '../effects/room_air_draw.js';
import smoke_draw from '../effects/smoke_draw.js';
import snowfall_draw from '../effects/snowfall_draw.js';
import stage_view from './stage_view.js';

const NIGHT_IN_ROOMS = 0.45;

// One frame of the whole picture, from the sky to the hand.
function stage_draw(stage, game, dt)
{
    const {ctx, pen, dpr, camera, time} = stage;
    const {house, sim, plan, is_dark, view} = game;
    const k = camera.scale*dpr;
    if (stage.shape_net !== sim.net) {
        stage.shape = pipes_shape(plan, sim.net, game.fixtures);
        stage.shape_net = sim.net;
        stage.rings = rings_find(game, stage.shape);
    }
    backdrop_draw(stage, house, is_dark);
    const window_view = stage_view(stage);
    ctx.setTransform(k, 0, 0, k, -window_view.x0*k, -window_view.y0*k);
    smoke_draw(pen, house, stage.smoke, is_dark, time);
    snowfall_draw(pen, house, window_view, is_dark, time);
    room_air_draw(pen, sim, is_dark);
    pen.night = is_dark ? NIGHT_IN_ROOMS : 0;
    for (const fixture of house.fixtures) {
        fixture_draw(pen, fixture.kind, fixture.x, fixture.y, fixture_reading(stage, game, fixture), time);
    }
    folk_draw(pen, stage, house, sim, game.cheer);
    pen.night = is_dark ? NIGHT_IN_ROOMS*0.35 : 0;
    if (view === 'heat') {
        heat_view_draw(pen, house, sim, window_view);
    }
    pipes_draw(pen, stage.shape, view);
    parts_draw(pen, stage, game);
    pen.night = 0;
    puddles_draw(pen, sim, time);
    leaks_draw(pen, house, sim, time);
    const is_job = (game.screen === 'job');
    if (is_job) {
        pointed_draw(pen, stage, game, dt);
    }
    const labels = is_job ? labels_draw(pen, stage, game, dt) : [];
    const bubbles = (view === 'heat') ? [] : bubbles_draw(pen, stage, game, {dt, labels});
    if (is_job) {
        pipe_labels_draw(pen, stage, game, [...labels, ...bubbles]);
        build_draw(pen, stage, game);
        guide_draw(pen, stage, game, dt);
    }
}

function parts_draw(pen, stage, game)
{
    const {plan, house, sim, held, view} = game;
    const list = [...plan.parts].sort((a, b) => rank(a) - rank(b));
    for (const part of list) {
        if (held && (held.part.uid === part.uid)) {
            continue;
        }
        const reading = part_reading(part, sim, stage);
        part_draw(pen, part, reading, stage.time);
        if (((part.kind === 'radiator') || (part.kind === 'towel_rail')) && (view !== 'heat')) {
            const w = (part.kind === 'radiator') ? part.sections/2 : part_kinds[part.kind].w;
            const room = house_room_at(house, part.x + w/2, part.y + 1);
            heat_waves_draw(pen, part.x, part.y, w, room.y0, sim.state_by_uid[part.uid].power/1.6, stage.time);
        }
    }
}

// Big things first, then what sits on the pipes.
function rank(part)
{
    return (part_kinds[part.kind].form === 'block') ? 0 : 1;
}

function fixture_reading(stage, game, fixture)
{
    const state = game.sim.state_by_uid[fixture.uid];
    if (!state) {
        return {is_open: false, flow: 0, temp: 8, turn: 0, level: (fixture.kind === 'toilet') ? 1 : 0};
    }
    if (fixture.kind === 'street') {
        const source = game.sim.net.sources.find(v => v.part === fixture);
        return {flow: source ? source.flow*60 : 0, turn: stage.meter};
    }
    return {is_open: state.is_open, flow: state.flow || 0, temp: state.temp, level: state.level || 0};
}

export default stage_draw;
