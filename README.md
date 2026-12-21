# The Giggle Booth 📸

I made **The Giggle Booth** as a small, cheerful place to take photos, pick a cute frame, and make a keepsake photo strip. You can use your webcam or choose pictures from your device, adjust how they sit inside the frame, and download your finished strip as a PNG.

**Try it here:** [the-giggle-booth.vercel.app](https://the-giggle-booth.vercel.app/)

I wanted the site to feel like a little hand-drawn photo booth, so the pages use a playful sketchbook look, pastel colors, illustrated details, and gentle animations.

## What you can do

- Visit three separate pages: the landing page (`/`), photo booth (`/booth`), and frame studio (`/frame`).
- Take pictures with your webcam or upload JPG, JPEG, PNG, and WebP images.
- Pick a session size and capture a set of photos with a countdown, flash, and animated photo rail.
- Choose an available camera and mirror the camera preview. The camera stream stops when you leave the booth.
- Keep your photos while moving between the booth and frame studio. If a frame needs another photo, tap an empty opening to go back to the booth and add one.
- Browse the frame designs in an animated carousel and see your strip update in the preview.
- Drag a photo inside its opening to adjust the crop. Tap a filled opening to replace that picture.
- Download the finished photo strip as a PNG.
- Turn snowfall on or off. The site remembers this preference in local storage.
- Start the holiday music from the music button. It cycles through the three songs and can be stopped from the same button.

## How photos work

Your photos are handled in your browser. Captured and uploaded pictures stay in the current page session while you make your strip; the app does not upload them to a backend or save them on a server. When you download a strip, your browser saves that PNG to your device. The app also stores your snowfall setting in local storage, but it does not store your photos there.

Camera access is optional. The browser asks for permission when you choose to use the camera, and you can use the upload option instead.

## Built with

- React and TypeScript
- Vite
- CSS
- Browser MediaDevices API for webcam capture
- HTML Canvas API for creating downloadable PNGs
- Browser local storage for the snowfall preference

## Run it on your computer

You’ll need Node.js and npm. A webcam is optional; the upload flow works without one.

```bash
npm install
npm run dev
```

Open the local address Vite prints in your terminal. Browsers allow camera access on `localhost` and on deployed sites served over HTTPS.

## Handy commands

```bash
npm run dev      # Start the local development server
npm run build    # Type-check and create the production build in dist/
npm run preview  # Preview the production build locally
npm run lint     # Run ESLint
```

## Making a photo strip

1. Open the booth from the landing page.
2. Choose the camera or upload option and select how many pictures you want.
3. Capture your photos or choose them from your device.
4. Open the frame studio and browse the carousel.
5. Drag photos to adjust their position. Tap a filled opening to replace its photo, or an empty opening to return to the booth and add more pictures.
6. Download your finished strip.

Changing to a frame with fewer openings doesn’t delete the extra photos from your current session. They’re still available if you switch to a frame with more openings.

## Project files

```text
public/
  assets/
    booth/       Landing page booth art and arrow
    elements/    Camera art, arrows, and decorations
    frames/      Transparent PNG photo frame designs
  media/         Music and camera sound effects
src/
  components/
    PhotoFrames.tsx       Frame preview and photo positioning
    PhotoFrames.css       Frame preview styles
  templates/
    frameCatalog.ts       Frame assets, dimensions, colors, and photo openings
  App.tsx                 Pages, camera and upload flow, navigation, and export
  App.css                 Page layouts, animations, and responsive styles
  index.css               Global styles
index.html                Page title, favicon, and social sharing metadata
```

## Adding a frame

1. Put the transparent PNG in `public/assets/frames/`.
2. Add it to `frameTemplates` in `src/templates/frameCatalog.ts`.
3. Set its file name and dimensions, then add one photo slot for each opening in the design.
4. Set each slot’s `x`, `y`, `width`, and `height` as percentages of the full frame image.
5. Choose a `tone` and `accent` color that suit the design. The accent color is used behind transparent areas in the exported strip.

The preview and downloaded PNG use the same frame image and slot coordinates, so line up each slot with the transparent opening in the PNG.

---

Made with care by [codeXninjaDev](https://github.com/NausheenFaiyaz/). 💗
