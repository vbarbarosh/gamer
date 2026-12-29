<picture>
  <source media="(prefers-color-scheme: dark)" srcset="img/cover-dark.png">
  <img src="img/cover.png" width="100%" alt="In First Frost, hot water flows through a radiator on each floor and returns to the boiler through the blue pipe.">
</picture>

# Pipewood · Heat the House

Build a heating loop in a snowy cottage or a three-storey lodge and watch the water travel through it.

## Quick start

Open **[index.html](index.html)** in a browser. That single file contains the game, graphics and sound effects. You can play offline.

Fill the two glowing gaps in **First Frost** and press **Start**. Follow the red water from the boiler. Each radiator warms its floor, and the blue return closes the loop. Tap the red wheel to see what happens when a valve shuts.

Choose **Workshop** to build from scratch. Select the house name to switch between four puzzles and two empty layouts. Attach the expansion tank to a tee, heat every radiator and include every floor. The light bulb suggests one move at a time.

| Action | Mouse or touch | Keyboard |
| --- | --- | --- |
| Pick a tool | Choose its tile | Number keys in toolbar order |
| Build | Tap a square or drag a pipe run | Arrows and Enter |
| Turn a part | Tap the part | R |
| Replace a part | Drag a tool onto it | Delete, then Enter |
| Remove | Erase or right-click | Delete |
| Run or stop | Start or Stop | Space with the board focused |
| Toggle a valve | Tap it while running | Enter while running |
| Undo or redo | Undo button for the last change | Z or Y |
| Hint | Light bulb | H |

The browser saves each layout locally when storage is available. A different browser or file location can have separate saves.

## Tests

With Node.js, Playwright and its Chromium, Firefox and WebKit browsers installed, run from this directory.

```sh
node --test tests/pipewood.test.cjs
```

## License

[MIT](../../LICENSE)
