# Jhaz Muhamad — portfolio (juice box edition)

One page, `index.html`, plus `media/`. No framework and no build step: upload the folder to any static host (Vercel, Netlify, GitHub Pages).

## The idea
The portfolio is another product from the Jouz Studio world. The Jouz juice box (the same 13-frame render the webshop uses on its lock screen) sits in the hero and fills as you scroll; a small one in the header fills with your progress through the page and takes you back to the top. Every project is a "flavour" panel with its own colours, the About section is the side of the carton with an ingredients label, and the juice waves from the webshop close the hero and the contact panel.

## Change the colours
At the top of `index.html`, block **THEME**, edit the `:root` variables. They are the Jouz theme values:

| Variable | Used for | Now |
|---|---|---|
| `--world` / `--world-hi` / `--world-lo` | the pink hero, its light and shade (soft 3D ring and clouds) | `#F2B5C9` / `#FFDBE7` / `#CF8AA3` |
| `--ink` | headings, buttons, text on light | `#4B1D2D` plum |
| `--pop` | the e-mail address, selection | `#FFC93D` |
| `--red` | the About panel (the carton) | `#C8102E` |
| `--juice` / `--juice-2` | the juice waves | `#FF9F1C` / `#FFC14A` |
| `--rim`, `--r-panel`, `--r-btn` | gap around panels, panel corners, button corners | 8–14px, 30px, 22px |
| `--spring`, `--glide` | the two Jouz motion curves | |

Each project has its own colours: see **flavour** below.

## Change the fonts
Also in **THEME**: `--font-display` (Eina01 Bold), `--font-mono` (GT Pressura Mono) and `--font-body` (Assistant, Google Fonts). Eina01 and GT Pressura are loaded from the Jouz Shopify CDN, exactly like jouzstudio.com does. They are commercial fonts: check that the licence covers jhazmuhamad.com, then put the files in `fonts/` and point the two `src: url(...)` lines there.

## Add, change or remove a project
Search `index.html` for **PROJECTS**. One object per project:

```js
{
  "slug": "doekoe",                       // link: #work/doekoe
  "title": "Doekoe",
  "year": "2026",
  "type": "CMD group project",
  "tags": ["UX/UI", "Motion"],
  "result": "One line: what came out of it",
  "summary": "Intro line of the case",
  "flavour": {"bg": "#D9D3FA", "hi": "#F0EDFF", "lo": "#AFA5E8", "ink": "#2B1A6B"},
  "cover": {"img": "doekoe-hero.webp", "video": null, "ratio": "1000/1019"},   // a video plays on hover
  "problem": ["paragraph"],
  "role": "What you did",
  "process": [["Heading", "Text"]],
  "outcome": [["Heading", "Text"]],
  "links": [["Button label", "https://..."]],
  "visuals": [{"img": "x.webp", "video": null, "ratio": "1200/800", "cap": "Caption"}],   // the first one is the case hero
  "placeholder": true                     // optional: says "Placeholder project" on the panel and in the case
}
```

`flavour`: `bg` is the panel, `hi` and `lo` are the light and shadow of the soft ring (a bit lighter and a bit darker than `bg`), `ink` is the text. Keep `ink` on `bg` at 4.5:1 contrast or more.

Right under the array, **SHELF** sets how wide each project sits on desktop (12 columns): `span`, optional `start`, and `cw` (how wide the cover is inside its panel). A row should add up to 12.

`ratio` is width/height of the file, so the page reserves the space before the image loads.

## Images
`.webp` for images (around 1200px wide), short muted `.mp4` loops for video. `jz-juicebox.webp` is the Jouz box sprite (13 frames side by side) and `jhaz-logo.png` is the wordmark, used as a mask so it can take any colour.
