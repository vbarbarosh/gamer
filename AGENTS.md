# gamer

Games for the browser. A folder per model that made them, `opus56/` and
`astra63/`; in it a folder per game, with its `index.html`, the whole game in
one page, its `README.md` and its `CHANGELOG.md`.

## Every game has a changelog

`CHANGELOG.md` tells the players what changed. Keeping it is part of any work
on a game: whoever changes the game writes it, and nobody has to ask.

- **A new game comes with one:** a line of what the game is, under the version
  it starts at and the day; with no version yet, under `## Unreleased`.
- **A change that players notice brings its line in the same commit,** under
  `## Unreleased`: something new to do, a fixed bug, another look, sound or
  key, another picture in the README. A refactoring, a test or a change of the
  build brings none.
- **A line says what is so now, in the players' words:** "The keys work with
  any keyboard layout", not "keydown reads event.code". What no longer works
  goes first, with what to do instead.
- **A new version puts its heading over the lines:** the number the game itself
  carries, and the day. `## Unreleased` stays on top, empty until the next
  change.
- **Before a commit, look:** a game with no `CHANGELOG.md`, or a change that
  players notice with no line, is not finished.

```md
# Changelog

## Unreleased

- The keys work with any keyboard layout, Cyrillic too.

## 1.0.0 · 2026/12/29

- The first version: 11 jobs and two empty houses to lay pipes in, and water that behaves.
```

The form is the rulebook's,
[REL-07](https://vbarbarosh.github.io/rules/docs/rules.html#REL-07).
