# Jhaz Muhamad — portfolio (juicebox)

One page, `index.html`, plus `media/` and `jouz/`. No framework and no build step: upload the folder to any static host.

## The idea
The portfolio is another storefront of jouzstudio.com. Same carton rim, foil room, 3D juice, header, labels, tiles, buttons, transitions and footer. The products are projects.

| jouzstudio.com | here |
|---|---|
| Inflatable product on the stage | The project, inflated: poke it, spin it for a second image |
| Buy card with price star and size buttons | Project card with the year in the star; the size buttons pick a project |
| Closet tiles (`.jzl`) | Work tiles |
| Size buttons, collections | Filter by type of work |
| Product page: stage, photos, "Product facts" label | Case study: `#work/<slug>` |
| Cart: the juice box fills up to free shipping | The box fills with every project you open (kept per visit) |
| "Pick the next flavour" vote | The next two projects |
| Sticky buy bar | Sticky project bar in a case |
| Ingredients label | About |
| "Get in touch" page | Contact page: `#contact` |
| Footer | Footer, with a button to the contact page |

## Files from the shop (`jouz/`)
- `jz-juice.js`: the 3D juice, unchanged.
- `jz-foil-wide.webp`, `jz-foil-phone.webp`: the foil room, unchanged.
- `inflatable.js`: the shop's inflatable stage, extended with a "card" shape so any image can be inflated, video on the object, and loading piece by piece.
- `three-r128.min.js` (MIT) and `shapes.js`: the 3D library and shapes. "shirt" is the shop's pink longsleeve, "person" is made from the AutoMatte frame.
- `longsleeve-front.webp`, `longsleeve-back.webp`: the product photos of the pink longsleeve.
- `shots.html`: makes the product shots, see below.

Without WebGL, or with data saver on, the page shows the product shots and flat waves. With reduced motion everything stands still.

## Colours and fonts
At the top of `index.html`, block **THEME**. The values are copied from the shop's theme, so when the shop changes, change them there. Eina01 and GT Pressura Mono load from the Jouz Shopify CDN. They are commercial fonts: check that the licence covers jhazmuhamad.com. The shop sets all body text in GT Pressura Mono, so this site does too; Assistant is only the fallback name in the stack.

## Add, change or remove a project
Search `index.html` for **PROJECTS**. One object per project: texts, `links`, `visuals` (`ratio` is width/height of the file), and:

- `world`: `bg`, `hi` (light edge), `lo` (shade), `ink` (text). Keep `ink` on `bg` at 4.5:1 contrast or more.
- `object`: what floats on the stage.
  `{"shape":"card","front":{"img":"media/x.webp","crop":[x,y,width,height]},"back":{"img":"media/y.webp"},"video":"media/x.mp4"}`. `crop`, `back` and `video` are optional.
- `placeholder: true` says "Placeholder project" in the case.

## Product shots
The tiles, menu and box use `media/shot-<slug>.webp`. After changing an `object`, open `/jouz/shots.html` on the site, click the project to download its shot, and put it in `media/`.

## Images
`.webp` for images (around 1200px wide), short muted `.mp4` loops for video. `jz-juicebox.webp` is the Jouz box sprite (13 frames) and `jhaz-logo.png` is the Jhaz logo.

## Contact form
`#contact` sends messages to the address in `FORM_TO` (in the script of `index.html`) through [FormSubmit](https://formsubmit.co), so the site needs no server. The first message from a new address or domain triggers an activation email: click the link in it once, after that messages come through. When sending fails, visitors keep their text and get a link that opens it in their own mail app.
