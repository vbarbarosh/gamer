// What a player does with a mouse, told in cells of the house.
const hand = {point, pull, click, carry};

// Where a place of the house is in the window, once the camera has come to
// rest.
async function point(page, x, y)
{
    await page.waitForFunction(function () {
        const {camera, camera_goal} = window.plumber.stage;
        return ['x', 'y', 'scale'].every(v => camera[v] === camera_goal[v]);
    });
    return page.evaluate(function ([cell_x, cell_y]) {
        const {camera, free} = window.plumber.stage;
        return {x: (cell_x - camera.x)*camera.scale + (free.x0 + free.x1)/2, y: (cell_y - camera.y)*camera.scale + (free.y0 + free.y1)/2};
    }, [x, y]);
}

// Pulls from place to place with the button down.
async function pull(page, places)
{
    const [start, ...rest] = await Promise.all(places.map(v => point(page, v[0], v[1])));
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    for (const place of rest) {
        await page.mouse.move(place.x, place.y, {steps: 8});
    }
    await page.mouse.up();
}

async function click(page, x, y, options)
{
    const place = await point(page, x, y);
    await page.mouse.move(place.x, place.y, {steps: 2});
    await page.mouse.click(place.x, place.y, options);
}

// Carries a part from the shelf to a place of the house.
async function carry(page, name, x, y)
{
    const card = await page.locator('.pb-part', {hasText: name}).first().boundingBox();
    const place = await point(page, x, y);
    await page.mouse.move(card.x + card.width/2, card.y + 20);
    await page.mouse.down();
    await page.mouse.move(place.x, place.y, {steps: 10});
    await page.mouse.up();
}

export default hand;
