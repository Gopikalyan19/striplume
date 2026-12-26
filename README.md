# Striplume

<img src="docs/images/cover.jpg" width="100%" alt="A black and white photo strip with four photos, captioned: Strike a pose. Keep the strip.">

A photobooth that lives in the browser. The strip above was made with it.

No account. No uploads. Photos never leave the device. Light and dark mode on every page.

| 01 Look | 02 Photos | 03 Download |
| :--- | :--- | :--- |
| Pick a template, or mix your own | Use the camera, or add your own pictures | Save the finished strip |

## Fresh from the booth

<p align="center">
  <img src="assets/images/home/strip-retro.jpg" width="23%" align="top" alt="Retro strip: four sepia photos in a film frame">
  <img src="assets/images/home/strip-wedding.jpg" width="23%" align="top" alt="Wedding strip: three photos with flowers on cream paper">
  <img src="assets/images/home/strip-love.jpg" width="23%" align="top" alt="Love strip: two photos with hearts on red paper">
  <img src="assets/images/home/strip-night.jpg" width="23%" align="top" alt="Night strip: four photos in neon frames">
</p>

## Website

<img src="docs/images/home.jpg" width="100%" alt="Home page: the name Striplume and a button to open the photobooth, with photos scattered around them">

<p align="center">
  <img src="docs/images/home-strips.jpg" width="49%" align="top" alt="Home page: a list of templates with a preview of the Wedding strip">
  <img src="docs/images/home-contact.jpg" width="49%" align="top" alt="Home page: contact form surrounded by photos">
</p>

## Photo studio

| Templates | Layouts | Filters | Vibes | Frames | Caption ideas |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 12 | 16 | 23 | 9 | 8 | 80 |

<img src="docs/images/studio.jpg" width="100%" alt="Studio: layouts to choose from on the left and the finished strip on the right">

<p align="center">
  <img src="docs/images/studio-templates.jpg" width="49%" align="top" alt="Studio: the twelve templates">
  <img src="docs/images/studio-filters.jpg" width="49%" align="top" alt="Studio: filters previewed on a photo">
</p>

## On a phone

<p align="center">
  <img src="docs/images/phone-home.jpg" width="23%" align="top" alt="Home page on a phone">
  <img src="docs/images/phone-footer.jpg" width="23%" align="top" alt="End of the home page on a phone, with three sample strips">
  <img src="docs/images/phone-filters.jpg" width="23%" align="top" alt="Choosing a filter in the studio on a phone">
  <img src="docs/images/phone-strip.jpg" width="23%" align="top" alt="A finished strip in the studio on a phone">
</p>

## Run

Open `index.html` in a browser. There is nothing to install.

To open the booth with a template already chosen, add its name to the address: `studio.html#Wedding`.

## Structure

```
index.html        Home page
studio.html       Photobooth
assets/           Everything the pages load: styles, scripts, images, fonts, logo
src/              Tailwind CSS sources and settings
docs/             Pictures for this page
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
