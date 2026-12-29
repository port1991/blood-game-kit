# blood-game-kit

A small 2D game kit for the [Blood](https://github.com/anomalyco/blood) programming language. It was pulled out of a working Space Invaders game written in Blood, so every piece has already shipped in a real game.

Games written with the kit are Blood compiled to WebAssembly. A thin browser host (`host/blood-game-host.js`) runs the 60 Hz loop, turns keyboard and touch input into bits, copies the framebuffer to a `<canvas>`, and plays short beeps for sound events.

| Space Invaders (built on the kit) | Pong (built on the kit) |
|---|---|
| ![Space Invaders example](docs/invaders.png) | ![Pong example](docs/pong.png) |

Play the original Space Invaders build: **https://blood-invaders.apps.grok.bot**

> Community-made by MadScientist (Zatoshi.dev). Not affiliated with, endorsed by, or supported by Anomaly or the Blood project.

## What's in the kit

| File | What it gives you |
|---|---|
| `mem.blood` | Game state in a host-owned byte buffer: `slot_get`, `slot_set`, signed versions, `slot_add`, `state_clear` |
| `rng.blood` | Seeded xorshift32 random numbers kept in a state slot: `rng_seed`, `rng_next`, `rng_below`, `rng_range` |
| `input.blood` | Input bits (`IN_LEFT`, `IN_RIGHT`, `IN_UP`, `IN_DOWN`, `IN_A`, `IN_B`, `IN_START`, `IN_SELECT`), `held`, `pressed`, `released`, `axis_x`, `axis_y`, `clamp_i32` |
| `collide.blood` | `Rect`, `overlaps`, `overlaps_xy`, `contains`, `outside` |
| `scene.blood` | Scenes as a number in a slot: `scene_get`, `scene_is`, `scene_set`, `timer_tick`, `timer_get`, `timer_down` |
| `audio.blood` | Sound event bits returned from each tick: `event_add`, `event_clear`, `event_take`, `event_has` |
| `draw.blood` | RGBA framebuffer drawing with clipping: `put`, `clear`, `fill_rect`, `stroke_rect`, `hline`, `vline`, `sprite` (text-art sprites), `Color` and a few named colors |
| `font.blood` | Built-in 3x5 pixel font: `text`, `text_centered`, `text_scaled`, `digits`, `digits4` |
| `host/blood-game-host.js` | Browser game loop, keyboard + touch input, canvas blit, WebAudio beeps |
| `host/index.template.html` | HTML page template used by the examples |

The kit has no host capabilities (`caps: []`) and no FFI of its own, so it works inside a freestanding `wasm32-unknown-unknown` build.

## Quickstart

Install Blood (see the [official README](https://github.com/anomalyco/blood#readme)). The kit is tested with Blood 0.0.25 and 0.0.26. You also need Clang 16+ for native builds; WebAssembly builds use Blood's bundled toolchain.

```sh
blood new my-game --name my_game
cd my-game
blood pkg add github:port1991/blood-game-kit@v0.1.0 --name blood_game_kit
```

`--name blood_game_kit` is needed because Blood turns the hyphen in the repo name into an underscore for the package name. In code the kit is `blood_game_kit`:

```blood
namespace my_game

pub fn hit() -> bool {
    let ball = blood_game_kit.rect(10, 10, 3, 3)
    let paddle = blood_game_kit.rect(6, 4, 3, 18)
    blood_game_kit.overlaps(ball, paddle)
}
```

For a browser game, start from one of the examples below: copy `examples/pong`, point its dependency at the kit, and change the game code.

## Examples

Both examples are workspace members that depend on the kit in this repo.

- [`examples/invaders`](examples/invaders): Space Invaders. Formation marching, bombs, destructible bunkers, UFO, waves, lives, score. Same gameplay as the original build; verified frame-for-frame against it.
- [`examples/pong`](examples/pong): Pong for one player against a computer paddle. Title, serve, play and game-over scenes, first to 5.

Build and play one:

```sh
git clone https://github.com/port1991/blood-game-kit
cd blood-game-kit/examples/pong
./build.sh
cd web && python3 -m http.server 8000
```

Open http://127.0.0.1:8000/index.html (serve the folder; opening the file directly cannot fetch the `.wasm`).

Default controls: arrows or WASD to move, Space or J for A, K for B, Enter for Start. Phones get on-screen buttons.

## How a game plugs into the host

The host calls these exports, which every game provides:

| Export | Purpose |
|---|---|
| `game_state_bytes()` | size of the state buffer |
| `game_fb_bytes()` | size of the RGBA framebuffer |
| `game_width()`, `game_height()` | screen size in pixels |
| `game_init(state)` | set up the state |
| `game_tick(state, input)` | one 60 Hz step; returns sound event bits |
| `game_draw(state, fb)` | draw the current frame |
| `game_get(state, slot)` | optional: read a state slot (used by tests) |

Build command used by the examples:

```sh
blood build pong.root -o pong.wasm --release --cdylib --target wasm32-unknown-unknown
```

## Tests

```sh
blood check
blood test
blood lint
```

`examples/pong/sim.mjs` runs Pong headless in Node with a simple bot and writes PNG frames.

## Limitations

- Browser/WebAssembly only. There is no native window backend.
- Drawing is a software RGBA framebuffer: pixels, rectangles, lines, text-art sprites and a 3x5 font. No image loading, rotation or scaling of sprites (text can be scaled).
- Sound is a short beep per event bit, generated by the browser host.
- Blood is pre-alpha and changes between releases. This version targets 0.0.25 and 0.0.26.

## CI

A GitHub Actions workflow that installs Blood 0.0.25 and 0.0.26 from the official releases (checksum verified), then checks, tests, lints and builds both examples is included at [`ci/github-actions-ci.yml`](ci/github-actions-ci.yml). It is not active yet: copy it to `.github/workflows/ci.yml` to turn it on.

## License

MIT. Copyright (c) 2026 MadScientist (Zatoshi.dev).
