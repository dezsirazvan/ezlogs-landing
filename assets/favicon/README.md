# Favicon set

The mark-only SVG (`../EZLogo-mark.svg`) is the source.

**Two looks, on purpose (2026-12-01):** the browser tab shows the app's own transparent mark, the same file as
`ez_logs_server/public/favicon.ico` (`favicon.ico`, `icon-16.png`, `icon-32.png`, made from the app's
`icon-512.png`); `icon-48.png`, `icon-192.png`, `icon-512.png` and `apple-touch-icon.png` keep the mark at about
70% on the dark background, which search engines' round crop and iOS need. The landing links 16 and 32 first so a
browser picks them for the tab. Generate the binary favicon set with [realfavicongenerator.net](https://realfavicongenerator.net) and drop the output into this directory.

## What you should end up with

```
favicon/
├── favicon.ico           (16, 32, 48 multi-resolution)
├── apple-touch-icon.png  (180×180)
├── icon-192.png          (192×192, PWA)
├── icon-512.png          (512×512, PWA)
├── site.webmanifest
└── README.md             (this file)
```

## How these are wired

`preview.template.html` already references `assets/favicon/favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, and `site.webmanifest` in `<head>`. The publish pipeline copies `marketing/landing-page/assets/` into `site/assets/` and pushes to the public `ezlogs-landing` repo. No additional wiring needed.

## Local generation (no internet)

If you'd rather not use the online generator, with `imagemagick` installed:

```bash
# Run from marketing/landing-page/assets/
magick EZLogo-mark.svg -background none -resize 16x16 -gravity center -extent 16x16    favicon/icon-16.png
magick EZLogo-mark.svg -background none -resize 32x32 -gravity center -extent 32x32    favicon/icon-32.png
magick EZLogo-mark.svg -background none -resize 48x48 -gravity center -extent 48x48    favicon/icon-48.png
magick EZLogo-mark.svg -background '#0A0A0A' -resize 150x150 -gravity center -extent 180x180 -alpha remove favicon/apple-touch-icon.png  # iOS fills transparency with black
magick EZLogo-mark.svg -background none -resize 192x192 -gravity center -extent 192x192  favicon/icon-192.png
magick EZLogo-mark.svg -background none -resize 512x512 -gravity center -extent 512x512  favicon/icon-512.png
magick favicon/icon-16.png favicon/icon-32.png favicon/icon-48.png favicon/favicon.ico
```

Then hand-write `site.webmanifest`:

```json
{
  "name": "EZLogs",
  "short_name": "EZLogs",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ],
  "theme_color": "#01E63E",
  "background_color": "#0A0A0A",
  "display": "standalone"
}
```
