# Cozy Room

[**Try Cozy Room**](https://sj1291309522.github.io/cozy-room/) · [简体中文](README.md) · [Mobile preview](mobile.png) · [Contributing](CONTRIBUTING.md) · [MIT](LICENSE)

Arrange a miniature 3D room in your browser. Start with a living room, bedroom or studio, choose from 30 objects, and save a 2048 × 2048 PNG. The interface is in Chinese. No account or backend is required.

![A living room with a mint sofa, a tiny radio and a sunlit window](preview.png)

## Run locally

Use Node.js 22.12+ with npm and a WebGL 2 browser.

```sh
git clone https://github.com/sj1291309522/cozy-room.git
cd cozy-room
npm ci
npm run dev
```

Open the URL printed by Vite. The latest layout is saved in this browser for this site address. Clearing site data removes it.

## Try it

1. Pick a room from the top left. Use 家具 (furniture), 装饰 (decor), 植物 (plants) or 灯具 (lights), then click a thumbnail to add an item. Use 装修 for walls and flooring.
2. Drag to move. Red means the item will return to its last valid position. Put a mug on a desk and rotate the desk with **R**. The mug moves with it.
3. Drag empty space to orbit. Scroll or pinch to zoom. Choose a time of day with the sun icon. Click **保存图片** to export without controls.
4. Press Delete to remove, Esc to deselect and Ctrl/⌘+Z to undo. Add Shift to redo.

Placement uses rectangular footprints, so rounded objects can leave a little space between them. Wall decorations are fixed.

## Development

React Three Fiber renders the scene. The same procedural models power the catalog thumbnails. Run `npm test` for layout checks and `npm run build` for type checking and production output. See [Contributing](CONTRIBUTING.md) for browser checks and [Issues](https://github.com/sj1291309522/cozy-room/issues/new/choose) for feedback.
