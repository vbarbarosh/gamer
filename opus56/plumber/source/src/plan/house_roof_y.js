// The height of the roof's inner side over a place of the house.
function house_roof_y(house, x)
{
    const half = house.w/2;
    return house.roof.peak + Math.abs(x - half)/(half + 1.5)*(house.roof.eaves - house.roof.peak);
}

export default house_roof_y;
