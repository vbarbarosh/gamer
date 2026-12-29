// Kilograms in a cubic metre of water at a temperature: hot water is
// lighter, which is what moves it round a house with no pump.
function water_density(temp)
{
    return 1000 - 0.0178*Math.abs(temp - 4)**1.7;
}

export default water_density;
