# Love in Bloom — Generative 3D Rose

A React + Three.js website featuring a procedural particle rose, floating multilingual love messages, camera orbit/zoom, animation controls, and a JSON configuration panel.

## Requirements
- Node.js 18 or newer
- npm

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## Production build
```bash
npm run build
npm run preview
```

## Controls
- Drag the artwork to orbit the camera.
- Scroll/pinch to zoom.
- Pause/resume the animation.
- Adjust rotation speed and particle size.
- Toggle floating messages.
- Save the current canvas frame as a PNG.
- Copy the JSON configuration.

## How it works
- The rose is generated procedurally from layered parametric petal surfaces sampled into point geometry.
- Vertex colours create the pink/red particle shading.
- Floating phrases are canvas-textured Three.js sprites positioned around the bloom.
- OrbitControls provides interactive camera movement.
- The code panel displays the scene's editable configuration concept.

## Customise
Edit `LOVE_MESSAGES` in `src/App.jsx` to change phrases and languages. Adjust the `petals`, particle counts, palette, and sprite count in `makeRoseGeometry` and the scene setup to change the visual density.

The initial project is a self-contained procedural approximation of the supplied visual style; it does not require a paid 3D model or external asset.
