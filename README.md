# The Giggle Booth

A playful, sketchbook-style photo booth for turning camera shots or photos from your device into keepsake photo strips. Pick a frame, adjust how each picture sits inside it, and download the finished strip as a PNG.

**Live site:** [the-giggle-booth.vercel.app](https://the-giggle-booth.vercel.app/)

## Features

- **Three separate pages:** a landing page (`/`), photo booth (`/booth`), and frame studio (`/frame`).
- **Photo booth:** take photos with your webcam or upload JPG, PNG, or WebP images. Choose a 2, 3, or 4 photo session. Camera sessions use a countdown, flash effect, and animated photo rail.
- **Camera controls:** request camera access, select an available camera, and toggle the mirrored preview. Camera streams stop when you leave the booth.
- **Persistent session photos:** moving between the booth and frame studio keeps your current photos. Select an empty frame opening to return to the booth and add more.
- **Frame carousel:** browse the available PNG designs in an animated carousel, with a live strip preview.
- **Photo positioning:** drag photos inside their openings to adjust the crop. Click a filled opening to replace that photo.
- **PNG downloads:** compose the photos and selected transparent frame locally with the Canvas API. The export uses a frame-matched paper color behind transparent areas.
- **Seasonal details:** animated curtain transition when entering the booth, snowfall toggle saved in local storage, and a printer-style frame animation on the landing page.
- **Responsive, illustrated design:** hand-drawn booth art, decorative assets, custom scrollbar, and social links in the landing page footer.
- **Share metadata:** Open Graph title, description, URL, and preview image are configured in `index.html`.

All image processing happens in the browser. The app has no backend, account system, or cloud photo storage.

## Tech stack

- React 19
- TypeScript
- Vite
- CSS
- Browser MediaDevices API for webcam capture
- HTML Canvas API for PNG generation
- Local storage for the snowfall preference

## Getting started

### Requirements

- Node.js and npm
- A modern browser
- Webcam access is optional; the upload flow works without a camera

### Install and run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Camera access is available on `localhost` and on deployed sites served over HTTPS; the browser will ask for permission.

## Available commands

```bash
npm run dev      # Start the local Vite development server
npm run build    # Type-check and create the production build in dist/
npm run preview  # Preview the production build locally
npm run lint     # Run ESLint
```

## Using the booth

1. Open the photo booth from the landing page.
2. Enable the camera and choose a session size, or use the gallery button to upload images.
3. Capture the session or add photos. The app accepts up to four photos per session.
4. Continue to the frame studio and browse the carousel.
5. Drag a photo within its opening to adjust its crop. Click a filled opening to replace it. Click an empty opening to return to the booth and add photos.
6. Download the completed strip as a PNG.

The number of photos required for download depends on the selected frame's openings. Photos beyond a frame's opening count stay in the session and can be used again when switching frames.

## Project layout

```text
public/
  assets/
    booth/       Landing page photo booth illustration
    elements/    Camera, arrows, stickers, and decorative art
    frames/      Transparent PNG photo frame designs
src/
  components/
    PhotoFrames.tsx       Frame preview, photo placement, and drag adjustment
    PhotoFrames.css       Frame preview styling
  templates/
    frameCatalog.ts       Frame assets, colors, dimensions, and photo openings
  App.tsx                 Pages, camera/upload flow, navigation, and canvas export
  App.css                 Application and responsive page styles
  index.css               Global styles
index.html                Page title, favicon, and social sharing metadata
```

## Adding or adjusting a frame

1. Put the transparent PNG in `public/assets/frames/`.
2. Add an entry to `frameTemplates` in `src/templates/frameCatalog.ts`.
3. Set `file`, `width`, and `height` to match the PNG, then add one slot per transparent photo opening.
4. Specify each slot as percentages of the full frame image: `x`, `y`, `width`, and `height`.
5. Set `tone` and `accent` to match the frame. `accent` is used as the paper color behind transparent parts of the downloaded strip.

The frame overlay is rendered above the photos in the preview and in the Canvas export. Keep slot coordinates aligned with the transparent openings to avoid gaps around photos.

## Privacy

Photos are read and composed locally in the browser. Uploaded files are not sent to a server. Webcam access is only used after the visitor enables the camera, and the stream is stopped when leaving the booth.
