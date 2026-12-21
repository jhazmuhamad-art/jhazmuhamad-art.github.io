# Jhaz Muhamad — portfolio (juice box edition)

One page, `index.html`, plus `media/`. No framework and no build step: upload the folder to any static host (Vercel, Netlify, GitHub Pages).

## The idea
The portfolio is another product from the Jouz Studio world. The Jouz juice box (the same 13-frame render the webshop uses on its lock screen) sits in the hero, inside a carton lined with aluminium, and fills as you scroll; a small one in the header fills with your progress through the page and takes you back to the top. Every project is a "flavour" panel with its own colours, the About section is the side of the carton with an ingredients label, and the juice waves from the webshop close the hero and the contact panel.

## Inside the carton (the world behind the page)
Since the "juicebox immersion" update, the whole page sits *inside* the carton. One WebGL canvas (`#world`, a single fragment shader, no libraries) is fixed behind everything:

- **Aluminium lining.** `media/foil-normal.webp` is a tileable normal map of crinkled foil (straight creases and flat facets, made offline, one tile per 860px). The shader lights it like polished metal; the light follows the cursor, or drifts with the scroll on touch screens. The hero wordmark has a thin sheen that follows the same light.
- **The juice.** The juice level is fixed in the page: its surface is the hero pool (it rises when the box fills), so scrolling down means sinking into it. Under the surface you see the foil through the juice, refracted, with caustics and a few bubbles. The colour deepens per section: Jouz pink at the work, red at the carton side (About), plum at the end (Contact). Tapping the box makes the juice slosh.
- **Performance.** 60 fps while you scroll or move, 30 fps when idle, stopped while a case study is open or the tab is hidden. Resolution is capped at 1.5× (0.8 of that on touch screens). With reduced motion the juice stands still and the shader only redraws when you scroll.
- **Fallback.** Without WebGL the page uses `media/foil.webp` (the same foil, pre-lit) and the CSS juice waves in the hero.

To tune the look, search `index.html` for **the world**: `uJuice` colours (PINK, RED, PLUM), `TILE` (foil scale), and the numbers in `foil()` (brightness and highlights).

Case studies open by unfolding the panel you pressed into the full view (a `clip-path` animation from the panel's outline) and fold back into it when you close; "Next" pours the next flavour in from its own bar.

## Change the colours
At the top of `index.html`, block **THEME**, edit the `:root` variables. They are the Jouz theme values:

| Variable | Used for | Now |
|---|---|---|
| `--world` / `--world-hi` / `--world-lo` | Jouz pink, its light and shade (nav highlight) | `#F2B5C9` / `#FFDBE7` / `#CF8AA3` |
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
