<picture>
  <source media="(prefers-color-scheme: dark)" srcset="source/img/cover-dark.jpg">
  <img src="source/img/cover.jpg" width="100%" alt="A red rally car chases two rivals around a snowy bend on Pinewater at 123 km/h.">
</picture>

# Snow Rally 1.0.1

Open **index.html** in a browser with WebGL 2 and graphics acceleration. The game runs offline. Its cars, courses, fonts, snow, weather and sounds are in that one file.

## First race

Choose **Pinewater** and **Club**. Click **Start race**, press the left mouse button near the middle of the road and hold it through the countdown. Move a little to the right for the first bend. Bring the pointer back towards the place you pressed to straighten up. Lift before a tight turn. Slide with both mouse buttons held, then release the brake and steer back into line.

The arrow shows the next bend and how far away it is. A 6 is an open bend. A 1 is the tightest. Amber markers on the lower bar are the three timing splits. In a race you start fourth among six drivers. In **Time trial** the road is yours.

| Stage | Length | What to watch for |
| --- | ---: | --- |
| Pinewater | 1.85 km | Morning sun, fast bends and an icy lake crossing |
| High Divide | 2.42 km | Snow flurries, hairpins and narrow entrances to bridges |
| Raven Run | 3.19 km | Dusk, patches of ice and a long descent |

## Controls

| Device | Drive | Steer and slide |
| --- | --- | --- |
| Mouse | Left button accelerates. Right brakes and then reverses. Scroll up to hold the throttle in steps of 25%. Scroll down to ease off. Click to cancel. | Drag either way from the point where you pressed. Both buttons together apply the handbrake. |
| Keyboard | W and S or the up and down arrows | A and D or the left and right arrows. Space applies the handbrake. |
| Touch | Hold the accelerator or brake on the right | Use the arrows on the left and the Slide button on the right. |
| Standard controller | Right and left triggers | Left stick to steer, A to slide, X to recover, Y for camera, Start to pause |

- **R** returns the car to a clear spot and costs three seconds. The other drivers keep moving.
- **C** cycles the chase, high chase and bonnet views. **F** toggles fullscreen. **M** mutes the sound.
- **Esc** or **P** pauses. **H** opens the driving guide. The sun or moon switches between light and dark instruments.
- **Settings** offers manual driving, gentle steering help, or steering and brake assistance. The last option is helpful if you overshoot bends. You still choose your line.
- Choose **Performance** to reduce graphics work. Balanced and High include moving shadows and lake reflections. Speed blur, the route map and driving tips have independent switches.

## Keep a race

The game saves at the start, every five seconds of driving, when paused, and on a normal tab exit. After a crash, reopen the file and choose **Continue where you left**. The restored run opens paused. Six pictured slots are available on the starting screen and in the pause menu. Use one before replacing a run. You can undo the latest slot change.

**Save log** downloads your run, slots, personal bests, settings, last replay, play totals and diagnostic events. Use **Open log** on another browser to bring the drive across. The game keeps existing manual slots. If a browser blocks storage, use Save log before closing. A backup can contain browser and graphics information and play times for other games on the same origin. Treat it as personal data.

After a finish, choose **Watch replay** or start the next stage. Your most recent recording is also on the starting screen. Replays use the same fixed-step simulation. An unusually long recording can reach the limit of 108,000 groups of inputs. It is then labelled **Replay excerpt**. Your current progress and finish time still save.

## About this edition

The three stages and the Vantor RT4 are original designs. The visual starting point was the public cover and caption of the linked snow rally reel. There are no frames, recordings or models from the reel in the game. The engine, road, wind and impacts are generated in the browser.

Version 1.0.1 loads the 1.0.0 preview's drives, slots and text backups. It adds light and dark instruments, immediate paint changes, version labels for saves and more compact controls for short screens.

## Source and verification

The ZIP also contains the project under **source**. The game itself needs no installation. To rebuild with Node.js 22 or later, start in the source directory.

```sh
npm ci
npm run build
npm test
npm run test:car
```

The result is **out/index.html**. The source bundle also works with a locally installed esbuild 0.28.2 at **tools/esbuild**. To run the browser checks, install Playwright's Chromium with `npx playwright install chromium`, or set `CHROME` to a local Chrome executable.

```sh
npm run test:browser
npm run test:replay
npm run test:restore
npm run test:previous -- /path/to/previous/index.html
```

The restoration check deliberately closes a disposable Chrome renderer in its own test profile. The last test needs a previous Snow Rally build. To run the additional WebGL car checks, use `CAR_CHROME=1 npm run test:car`. Set `SHOTS` to a directory to save whole-window test screenshots. Production builds omit all test controls.

Three.js and its MIT licence are in **lib** in the source. Archivo and Saira are supplied under the SIL Open Font License 1.1 in **lib/FONTS.md**. Both licences are also inside the offline HTML.
