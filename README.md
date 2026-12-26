# Striplume

An online photobooth. Visitors pick a template, take photos with their camera and download a photo strip.
Everything runs in the browser: photos are never uploaded or stored.

| Page | File | What it is |
| --- | --- | --- |
| Home | `index.html` | Landing page with questions, gallery and contact form |
| Studio | `studio.html` | The photobooth. `studio.html#Wedding` opens with that template chosen |

## Folders

```
index.html, studio.html    The two pages
assets/
  css/                     Built styles. Do not edit, see "Changing styles"
  js/                      home.js and studio.js
  images/home/             Photos and sample strips on the home page
  images/studio/           The character shown before the camera starts
  fonts/                   Web fonts
  logo/                    Logo in black and white, and the browser tab icon
src/
  css/                     Style sources (Tailwind CSS)
  tailwind.*.config.js     Colours, fonts and screen sizes
```

## Running it

Open `index.html` in a browser. Keep the `assets` folder next to the pages.

## Changing things

- **Text:** edit `index.html` or `studio.html`.
- **Photos:** replace a file in `assets/images/home`, keeping its name.
- **Templates, layouts, filters and caption ideas:** edit the lists near the top of `assets/js/studio.js` (`TYPES`, `LAYOUTS`, `FILTERS`, `IDEAS`).

### Changing styles

Needs [Node.js](https://nodejs.org). Run `npm install` once, then:

- `npm run build` after changing anything in `src`, or after using a new Tailwind class in a page or script.
- `npm run watch:home` or `npm run watch:studio` to rebuild while you work.

## Publishing

Upload `index.html`, `studio.html` and `assets`. The other files are not needed online.

- The site must use **https**, or browsers will block the camera.
- The contact form needs an address to send to: set `data-endpoint` on the form in `index.html`.
- Replace the Instagram, Behance and TikTok links in `index.html` with your own.

See [CREDITS.md](CREDITS.md) for photo and font sources.
