ZENZEE PERSONAL VIDEO PLAYER — HINDI GUIDE

FILES
- index.html: player page
- styles.css: original AURORA design CSS (separate file)
- app.js: original player JavaScript
- layouts.js: 4 independent HUD layout slots
- manifest.webmanifest + sw.js + icons/: PWA install/offline support

FEATURES
1. Existing AURORA player look and controls retained.
2. Four separate layouts: Normal, Cinema, Compact, My Style.
3. Use existing Drag mode and Resize mode to customize controls.
4. Save Active Layout stores the current button positions/sizes/visibility.
5. Rename, Copy to another slot, Reset Active Layout.
6. Layouts persist in this browser's local storage.
7. PWA service worker caches the app shell for offline opening after first load.

RUN LOCALLY
PWA install/service worker do not work from file://. For a quick player test, open index.html in a browser; for install/offline features host it on HTTPS (GitHub Pages works).

GITHUB PAGES
1. Create a GitHub repository named zenzee-personal-player.
2. Upload all files and the icons folder, keeping the same folder structure.
3. Repository Settings > Pages > Deploy from a branch > main / root > Save.
4. Open the Pages URL in Android Chrome.
5. Open a video using Open Video. Use Drag mode / Resize, select a layout slot, then Save Active Layout.
6. Chrome menu > Add to Home screen / Install app (wording varies).

PRIVACY
Selected local video files are read by the browser and are not uploaded by this app. Layout presets are stored locally in the browser. This first version does not sync layouts between devices.

NOTE
This package has not been tested on every Android device/browser. Keep all files together; do not upload only index.html.
