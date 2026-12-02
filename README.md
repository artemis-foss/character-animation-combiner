# ⛹⛹⛹ Character Animation Combiner ⛹⛹⛹

> ### [This repo is not being maintained anymore]

## [LIVE HERE 💎](https://nilooy.github.io/character-animation-combiner)

![Character Animation Combiner](public/preview.png)

Load a 3D character, stack Mixamo/FBX animations onto it, rename or drop them,
swap the texture, and export the result as glTF or GLB.

## Run Locally

```bash
pnpm install

pnpm dev
```

The app runs at [http://localhost:5173](http://localhost:5173).

## Scripts

| Command        | What it does                                        |
| -------------- | --------------------------------------------------- |
| `pnpm dev`     | Start the Vite dev server with hot reload           |
| `pnpm build`   | Build the production bundle into `dist/`            |
| `pnpm preview` | Serve the built bundle locally                      |
| `pnpm lint`    | Run ESLint                                          |
| `pnpm deploy`  | Build and publish `dist/` to GitHub Pages          |

## Deploying

The build is served from `/character-animation-combiner/` to match GitHub
Pages. To build for a host that serves from the domain root, override the base
path:

```bash
BASE_PATH=/ pnpm build
```

## Stack

- [React 19](https://react.dev)
- [Vite 8](https://vite.dev)
- [three.js](https://threejs.org)

Styling is plain CSS in `src/styles/ui.css`. There is no CSS framework. The
layout is a single grid with breakpoints at 641px and 1025px, so the panels
stack on phones, pair up on tablets, and sit three across on desktop.
