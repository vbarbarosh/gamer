import cat_draw from '../folk/cat_draw.js';
import person_draw from '../folk/person_draw.js';

const COLD_FROM = 16;
const HOT_FROM = 25.5;

// Where everybody is, and how they feel in the warmth of their room.
function folk_draw(pen, stage, house, sim, cheer)
{
    for (const room of house.rooms) {
        if (room.person) {
            const temp = sim.room_by_uid[room.uid].temp;
            const mood = stage.mood_by_person[room.person] || {cold: 0, hot: 0};
            mood.cold += (Math.max(0, Math.min(1, (COLD_FROM - temp)/4)) - mood.cold)*0.04;
            mood.hot += (Math.max(0, Math.min(1, (temp - HOT_FROM)/3)) - mood.hot)*0.04;
            mood.cheer = cheer;
            stage.mood_by_person[room.person] = mood;
            const place = stage.place_by_person[room.person];
            person_draw(pen, room.person, place.x, room.y1, place.pose, mood, stage.time);
        }
    }
    if (stage.cat.room) {
        const {room} = stage.cat;
        pen.ctx.save();
        pen.ctx.beginPath();
        pen.ctx.rect(room.x0 + 0.2, room.y0, room.x1 - room.x0 - 0.4, room.y1 - room.y0);
        pen.ctx.clip();
        cat_draw(pen, stage.cat.x, stage.cat.y, stage.cat.pose, stage.cat.way, stage.time);
        pen.ctx.restore();
    }
}

export default folk_draw;
