const SILENCE = 0.0005;
const PATIENCE = 8000;

// Listens to what a page sends to the speakers.
const ear = {put, heard_wait, silence_wait};

// Has to be there before the page opens.
function put(page)
{
    return page.addInitScript(function () {
        const {connect} = AudioNode.prototype;
        AudioNode.prototype.connect = function (to, ...rest) {
            if (to === this.context.destination) {
                window.ear = this.context.createAnalyser();
                connect.call(this, window.ear);
            }
            return connect.call(this, to, ...rest);
        };
    });
}

function heard_wait(page, level = 0.01)
{
    return page.waitForFunction(ear_top_is, {least: level, most: Infinity}, {timeout: PATIENCE});
}

function silence_wait(page)
{
    return page.waitForFunction(ear_top_is, {least: 0, most: SILENCE}, {timeout: PATIENCE});
}

// Runs in the page: is the highest top of the last moment between the two?
// For a moment after the first click there is nothing to listen to yet.
function ear_top_is({least, most})
{
    if (!window.ear) {
        return false;
    }
    const wave = new Float32Array(window.ear.fftSize);
    window.ear.getFloatTimeDomainData(wave);
    const top = Math.max(...wave.map(Math.abs));
    return (top >= least) && (top <= most);
}

export default ear;
