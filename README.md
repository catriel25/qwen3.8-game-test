# NOVA STRIKE

A complete, handcrafted arcade space shooter for the browser. Pure Canvas 2D, zero dependencies, no build step — every sprite, particle, and sound is generated in code.

## Play

Just open **`index.html`** in any modern browser (works straight from `file://`).

| Input | Action |
|---|---|
| `WASD` / Arrow keys | Move |
| `Space` / `J` (hold) | Fire cannon + beam |
| `M` | Mute / unmute |
| `P` / `Esc` | Pause |
| `Enter` | Start / continue |
| Mouse | Move ship (pointer), hold button to fire |

## The game

Pilot the **NS-7 Kestrel** through three escalating sectors of the Verin Expanse:

1. **ORBITAL SHIELDS** — end with **RAZORWING**, a diamond interceptor that dives, strafes, and splits its fire into triple fans.
2. **CRYO FIELDS** — end with **LEVIATHAN**, a four-segment serpent whose body parts can be destroyed to weaken its ring bursts and bullet storms.
3. **CORE BASTION** — end with **AEGIS FORTRESS**, a three-phase fortress: destroy its shield modules to strip its point-defense and beam sweep, then crack the exposed core.

After the core falls you can continue in **ENDLESS MODE**: generated waves and bosses keep cycling with ever-rising difficulty (enemy HP, bullet density, and spawn counts scale with the sector number).

### Weapons & progression

- **Cannon (rank 1–4):** single shot → parallel → angled → full spread.
- **Beam (rank 1–3):** sustained laser with width and damage scaling by rank; degrades on death.
- **Missiles (rank 1–3):** homing salvoes that seek enemies, boss parts, and pop enemy mines.

Pickups: `PWR` (cannon rank up, or a life at max rank), `BEM`, `MSL`, and a regenerating **shield bubble**. Chain kills to build your **score multiplier** (up to ×8) — getting hit resets it.

### Enemy roster

Drones (sine weavers), fighters (dive-bomb swoops), heavy tanks (aimed triple shots), spinners (rotating bullet rings), turrets (anchored, tracking fire), carriers (deploy drones), and miners (lawn-mowing paths that drop proximity mines).

### Feel

Screen shake, hit-stop, kill slow-motion, weapon rank-up flashes, floating score popups, warp transitions between sectors, parallax nebula/starfield per sector, procedural layered music that shifts between calm / battle / boss, and synthesized SFX for everything.

## Project layout

```
index.html          shell + font + boot overlay
js/utils.js         math, easing, canvas helpers, input
js/audio.js         WebAudio synth: SFX + 3-mode procedural music
js/background.js    parallax nebula, starfields, planets, warp
js/fx.js            particles, rings, shake, slow-mo, hit-stop, popups
js/entities.js      player, bullets, beam, missiles, 7 enemy types,
                    pickups, and the three multi-phase bosses
js/waves.js         sector/wave definitions, endless generator,
                    phase director (intro → wave → boss → clear → …)
js/game.js          state machine, HUD, screens, main loop
test/smoke.js       headless full-gameplay simulation test (Node)
test/render_check.js headless render-path check for every screen (Node)
```

All files are classic scripts sharing one global scope, so the game runs with no server and no bundler.

## Tests

Node ≥ 18 is all you need:

```
node test/smoke.js         # ~60s: full run through all 3 bosses, endless,
                           # death/respawn, game over, and a 120s soak test
node test/render_check.js  # fast: exercises the draw path of every screen
```

The smoke test drives the real game loop headlessly (stubbed canvas/audio) and asserts on wave progression, boss phases, particle/bullet caps, and score accumulation.

## Notes

- Hi-score persists in `localStorage` (`novastrike_hs`).
- Canvas renders at a fixed virtual resolution of 1280×720, letterboxed and scaled to fit (DPR-aware, capped at 2× for performance).
- Fonts: Orbitron + Rajdhani via Google Fonts, with clean system fallbacks if offline.
