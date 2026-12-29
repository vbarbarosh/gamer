<picture>
  <source media="(prefers-color-scheme: dark)" srcset="source/img/cover-dark.png">
  <img alt="The name in copper pipes, and a house cut open: hot water runs from the boiler in the cellar to the radiators on two floors" src="source/img/cover.png">
</picture>

# Plumber

A game in one HTML page: lay the pipes of a house, turn on its heating and water, and watch it all work.

## Quick start

Open `index.html` in a browser. There is nothing to install, and the game
needs no network. The line under the house says what is still missing.

| | Mouse or finger | Key |
|---|---|---|
| Lay a pipe | Drag it from a ring, or from any pipe | |
| Thin, medium, thick | The first three on the shelf | 1 2 3 |
| Put a part in the house | Drag it from the shelf | |
| Set a part, let air out | Click it | |
| Move a part, turn it round | Drag it, or the button on its card | R |
| Take something away | Right click, or Remove and a click | X, Delete |
| Turn the house on and off | Turn on | Space |
| Water, heat, pressure, flow | The buttons at the top | V |
| Undo, redo | The arrows at the top | Ctrl+Z, Ctrl+Y |
| Zoom, move the picture | Wheel or two fingers, middle button | 0 for all of it |
| Music on and off, sounds on and off | The note and the loudspeaker at the top | M, S |

## The game

* 11 jobs, from one radiator to a whole house, each with its goals, its
  budget and an example to look at. Then two empty houses to build in freely.
* Boilers for gas and for wood, radiators, pumps, tanks, a water heater, and
  valves to shut, to balance and to keep things whole. Elbows, tees and
  adapters come with the pipes by themselves.
* The water behaves: pressure drives it, thin pipes and height hold it back,
  hot water rises, and rooms lose their warmth to the winter outside.
* What is built wrong goes wrong: open ends pour, air keeps radiators cold,
  boilers overheat, hoses burst and the cellar floods.
* The house is heard: pipes gurgle as they fill, boilers roar, leaks splash.
  The music is played on pipes too. It is thin while you build, gets its beat
  and its song as the rooms warm up, and goes dull when water pours out.
* The pipes and the stars stay in the browser.

## Documentation

How the water and the music are worked out, where things are and how to add
a job:
**[source/docs/how-it-works.md](source/docs/how-it-works.md)**

To change the game, with Node.js 22.13 or later:

```sh
cd source
bin/configure    # once: the packages, and a browser for the tests
bin/run          # builds the page and opens it
bin/test         # the rules, every job, and the game played in a browser
```

The build goes to `source/build/index.html`; the `index.html` that is played
is a copy of it.

## License

[MIT](../../LICENSE). The typeface is
[Barlow](https://github.com/jpt/barlow), under the SIL Open Font License,
which stands at the top of `index.html`.
