# Web 3D Benchmark

The same kind of 3D scene built with different web stacks, each with an
in-browser benchmark that records frame times and exports them as JSON. A small
command-line tool combines the JSON files into a summary table.

## Status

Four of eight apps work. The other four are empty placeholders, and no
benchmark results have been published yet.

| App | Port | State |
| --- | --- | --- |
| three-cube | 5173 | Working |
| three-html-ui | 5174 | Working |
| three-pixi-ui | 5175 | Working |
| babylon-gui | 5176 | Working |
| three-ecs-rapier | 5177 | Not started |
| three-gltf-viewer | 5178 | Not started |
| three-solar-system | 5179 | Not started |
| three-rapier-bounce | 5180 | Not started |

[checklist.md](checklist.md) tracks what is left. [docs/spec.md](docs/spec.md)
describes the larger target design, which differs from the current layout.

## Run a benchmark

Needs Node.js 20 or newer and pnpm 9.

```bash
pnpm install
pnpm build      # needed once: the apps use the built shared package
pnpm --filter app-three-cube dev
```

Open the port from the table, start the run in the overlay, wait for it to
finish, then download the JSON. `pnpm dev` starts all working apps together,
but measure them one at a time: they compete for the same GPU.

Settings go in the page address, for example `?measureMs=10000&dpr=1`.

| Setting | Default | Apps |
| --- | --- | --- |
| `warmupMs` | 3000 | All |
| `measureMs` | 20000 | All |
| `dpr` | 1 | All |
| `entities`, `uiWidgets`, `lights` | 50, 100, 2 | three-html-ui, three-pixi-ui, babylon-gui |

## Combine the results

```bash
pnpm bench:aggregate ./results/*.json --out-dir ./results
```

This writes `bench-summary.csv` and `bench-summary.md`.

## Getting comparable numbers

- Keep the default 1280x720 canvas and `dpr=1`.
- Run each app several times and aggregate all the files.
- Use the same machine, browser and display refresh rate throughout. The frame
  rate cannot exceed the display's refresh rate, so light scenes will all tie.
- Triangle counts are not comparable between Three.js and Babylon.js. Babylon
  reports the vertices in the scene, not the triangles drawn per frame.
