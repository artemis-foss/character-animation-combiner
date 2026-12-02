# Character Animation Combiner

Merge several animations onto one 3D character and export the result as glTF or
GLB. Built for Mixamo FBX workflows, but it reads any glTF, GLB, or FBX file.

[Open the app](https://artemis-foss.github.io/character-animation-combiner/)

![The app with a character loaded and eight animations on the right](public/preview.png)

## What it does

A game character usually ships as one model plus a pile of separate animation
files. This tool loads the model once, imports every animation you drop in,
keeps them all on a single skeleton, and writes out one file that contains the
mesh and every clip.

- Load a character from `.fbx`, `.gltf`, or `.glb`
- Import any number of animation files at once
- Play any clip, scrub it, pause it, change its speed, or loop it
- Rename a clip by double clicking it
- Delete a clip you do not want
- Swap the base color texture with your own image
- Export everything as `.gltf` or `.glb`

## Why it is useful

Mixamo hands you one file per motion. Engines want one file per character. Doing
that merge by hand means opening Blender for every variation. This does it in
the browser in a few clicks, and the exported file keeps the animations attached
to the model they were made for.

## Using it

1. Drop your character into **Upload File with Character**.
2. Drop one or more FBX files into **Upload Animations**. Imported clips are
   appended to the list. Loading a different character replaces the list with
   that model's own clips.
3. Click a name in the list to play it. Double click to rename. Use the bar at
   the bottom to pause, scrub, change speed, or turn looping off.
4. Optionally replace the texture in **Change Texture**. Use **Default Texture**
   to put the original back.
5. Press **Export GLB** for a single binary file, or **Export GLTF** for the
   JSON form. The download contains the model and every clip in the list.

Drag in the viewer to orbit, scroll to zoom, and click the axis gizmo in the
bottom right corner to snap the camera to a side view.

## Run locally

Node 22.12 or newer is required.

```bash
pnpm install
pnpm dev
```

The app opens at http://localhost:5173.

| Command        | What it does                                |
| -------------- | ------------------------------------------- |
| `pnpm dev`     | Start the dev server with hot reload        |
| `pnpm build`   | Build the production bundle into `dist/`    |
| `pnpm preview` | Serve the built bundle locally              |
| `pnpm lint`    | Run ESLint                                  |

## Deploy

Pushing to `main` builds the app and publishes `dist/` to GitHub Pages through
`.github/workflows/deploy.yml`. Nothing needs to run by hand.

The build assumes it is served from a subpath, `/character-animation-combiner/`.
For a host that serves from the domain root, set the base path:

```bash
BASE_PATH=/ pnpm build
```

`pnpm deploy` still exists and pushes `dist/` to a `gh-pages` branch with the
`gh-pages` package. The workflow is the path that runs today, so `pnpm deploy`
is only useful if you switch Pages back to branch mode.

## Stack

React 19, Vite 8, and three.js. Styling is plain CSS in `src/styles/ui.css`
with no framework. The layout is one CSS grid with breakpoints at 641px and
1025px, so the panels stack on phones, pair up on tablets, and sit three across
on desktop.

## Notes

- The bundled demo model is 10.9 MB. Its two textures are capped at 2048px to
  keep the first load short on slow connections.
- The texture swap only affects `map`, the base color slot. Normal and
  roughness maps are left alone.
- Animations must target the same skeleton as the model. Mixamo models and
  Mixamo animations always match. Mixing rigs from different sources will not
  produce a usable result.

## Credits

Originally created by [Rezwan Ferdous Niloy](https://nilooy.dev). Now maintained
at [artemis-foss/character-animation-combiner](https://github.com/artemis-foss/character-animation-combiner).

MIT licensed. See [LICENSE](LICENSE).
