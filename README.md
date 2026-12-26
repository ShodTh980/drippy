# Drippy

A cute, private period tracker. Plain HTML, CSS and JavaScript: no build step and nothing to install.

## Run it
`npm start` (needs Python 3), then open http://localhost:8080. Opening `index.html` directly won't work, because browsers block JavaScript modules on local files.

`npm test` checks the cycle math (needs Node 22 or newer).

## Put it on a phone
1. Upload this folder to any HTTPS static host.
2. iPhone: open the address in Safari, then Share > Add to Home Screen. Android: open it in Chrome, then menu > Install app.

After the first visit it works offline.

## Your data
The log stays on the device, in that browser. It does not sync between devices. Clearing site data or removing the app can delete it, so use **Back up my log** regularly. On iPhone, Safari and the Home Screen app may keep separate logs, so do your logging in the installed app.

## Files
- `js/cycle.js`: cycle math
- `js/app.js`: screen and buttons
- `js/storage.js`: saving, backup and restore
- `js/palettes.js`: color designs
- `css/style.css`: styling
- `sw.js`: offline support. Add new files to its list and raise the version number.

Predictions are estimates. Don't use them as birth control.
