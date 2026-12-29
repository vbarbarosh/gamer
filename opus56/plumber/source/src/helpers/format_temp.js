const A_HAIR = 1e-6;

// A temperature with one digit after the point, never rounded up: what is
// short of 20° by a hair does not read as 20.0°.
function format_temp(temp)
{
    return `${(Math.floor(temp*10 + A_HAIR)/10).toFixed(1)}°`;
}

export default format_temp;
