# Striplume

A photobooth that lives in the browser. Strike a pose, keep the strip.

```
┌─────────────┐
│             │
│     01      │   Look       Pick a template, or mix your own
│             │
├─────────────┤
│             │
│     02      │   Photos     Use the camera, or add your own pictures
│             │
├─────────────┤
│             │
│     03      │   Download   Save the finished strip
│             │
├─────────────┤
│  Striplume  │
└─────────────┘
```

No account. No uploads. Photos never leave the device.

## In the booth

| Templates | Layouts | Filters | Vibes | Frames | Caption ideas |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 12 | 16 | 23 | 9 | 8 | 80 |

## Run

Open `index.html` in a browser. There is nothing to install.

To open the booth with a template already chosen, add its name to the address: `studio.html#Wedding`.

## Structure

```
index.html        Home page
studio.html       Photobooth
assets/           Everything the pages load: styles, scripts, images, fonts, logo
src/              Tailwind CSS sources and settings
```

## Edit

| To change | Go to |
| --- | --- |
| Text | `index.html`, `studio.html` |
| Home page photos | `assets/images/home`, keeping the file names |
| Templates, layouts, filters, captions | `TYPES`, `LAYOUTS`, `FILTERS` and `IDEAS` in `assets/js/studio.js` |
| Styles | `src`, then rebuild |

Rebuilding styles needs [Node.js](https://nodejs.org). Files in `assets/css` are generated, so do not edit them by hand.

```
npm install
npm run build
```

## Publish

Upload `index.html`, `studio.html` and `assets` to any static host.

1. Serve the site over https. Browsers block the camera without it.
2. Set `data-endpoint` on the form in `index.html` to receive messages.
3. Replace the social links in `index.html` with your own.

## Credits

Photo and font sources are listed in [CREDITS.md](CREDITS.md).
