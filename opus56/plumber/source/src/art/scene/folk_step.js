import edge_from_nodes from '../../helpers/edge_from_nodes.js';
import part_body from '../../plan/part_body.js';
import part_kinds from '../../parts/part_kinds.js';

const HALF_WIDE = 1.1;
const HIGH = 6.4;
const PIPE_NEAR = 0.8;
const FACE_FROM = 2;
const PACE = 4.5;

// Everybody has a place in their room, and steps aside to the next one when
// something is hung in front of them, a radiator or an upright pipe.
function folk_step(stage, house, plan, dt)
{
    for (const room of house.rooms) {
        if (!room.person) {
            continue;
        }
        const places = person_places(room, house);
        const goal = places.find(v => is_free(plan, v, room) && !is_behind_pipe(plan, v, room)) || places.find(v => is_free(plan, v, room)) || places[0];
        const now = stage.place_by_person[room.person];
        if (!now || (now.room !== room)) {
            stage.place_by_person[room.person] = {...goal, room, y: room.y1 - ((room.person === 'kid') ? 3.9 : 5.2)};
            continue;
        }
        const far = goal.x - now.x;
        now.x += Math.sign(far)*Math.min(Math.abs(far), PACE*dt);
        now.pose = (Math.abs(far) < 0.1) ? goal.pose : 'stand';
    }
}

function person_places(room, house)
{
    switch (room.kind) {
    case 'kitchen': {
        const sink = house.fixtures.find(v => v.kind === 'sink');
        return [{x: sink.x + 5.5, pose: 'stand'}, {x: sink.x + 8, pose: 'stand'}, {x: sink.x + 2, pose: 'stand'}];
    }
    case 'living': {
        const [first, second] = room.windows;
        const middle = (first.x + first.w + second.x)/2;
        return [{x: middle - 1.5, pose: 'sit'}, {x: middle + 1.6, pose: 'sit'}, {x: middle + 5.4, pose: 'stand'}, {x: room.x0 + 1.9, pose: 'stand'}, {x: middle - 5.4, pose: 'stand'}];
    }
    case 'bedroom':
        return [{x: room.x0 + 3.3, pose: 'sit'}, {x: room.x0 + 2, pose: 'sit'}, {x: room.x1 - 1.6, pose: 'stand'}];
    case 'kids':
        return [{x: room.x0 + 2.8, pose: 'stand'}, {x: room.x0 + 1.2, pose: 'stand'}, {x: room.x0 + 5, pose: 'stand'}, {x: room.x1 - 1.2, pose: 'stand'}];
    default:
        return [{x: room.x1 - 5.1, pose: 'stand'}, {x: room.x1 - 2, pose: 'stand'}, {x: room.x0 + 6, pose: 'stand'}];
    }
}

function is_free(plan, place, room)
{
    return !plan.parts.some(function (part) {
        if (part_kinds[part.kind].form !== 'block') {
            return false;
        }
        const body = part_body(part);
        return (body.x0 < place.x + HALF_WIDE) && (body.x1 > place.x - HALF_WIDE) && (body.y0 < room.y1) && (body.y1 > room.y1 - HIGH);
    });
}

// Whether an upright pipe would run over the face or the chest.
function is_behind_pipe(plan, place, room)
{
    for (let x = Math.ceil(place.x - PIPE_NEAR); x <= place.x + PIPE_NEAR; ++x) {
        for (let y = room.y1 - Math.floor(HIGH); y < room.y1 - FACE_FROM; ++y) {
            if (plan.pipe_by_edge[edge_from_nodes(x, y, x, y + 1)] !== undefined) {
                return true;
            }
        }
    }
    return false;
}

export default folk_step;
