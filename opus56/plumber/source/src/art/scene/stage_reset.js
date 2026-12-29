// Another house stands on the stage: what moved about in the old one is
// forgotten.
function stage_reset(stage)
{
    Object.assign(stage, {sayings: {}, label_by_room: {}, place_by_person: {}, lever_by_uid: {}, turn_by_uid: {}});
    stage.cat.room = null;
}

export default stage_reset;
