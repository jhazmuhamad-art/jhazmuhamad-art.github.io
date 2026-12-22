# JHAZ — THE PLAYER

Jhaz Muhamad's portfolio as a lost console game from 2004. One page, `index.html`, plus `media/` (project files) and `player/` (the game). No framework, no build step: upload the folder to any static host.

| Screen | Address |
|---|---|
| Main menu | `/` |
| About me | `#about` |
| Work, and one project | `#work`, `#work/<slug>` |
| Skills | `#skills` |
| Contact | `#contact` |
| Outfit | `#outfit` |
| Photo mode | `#photo` |
| Cheats, after finding all five juice packs | `#cheats` |

Old links (`#missions/<slug>`, `#profile`, `#inventory`) still work.

## The character: replace one file
`player/player.glb` is a **stand-in**: a dressed mannequin without a face. Put your own model there under the same name and it appears everywhere.

- GLB, facing +Z (the glTF default), any size: it is scaled to 1.8 m and put on the ground.
- Idle: an animation called `idle` in the file plays by itself. Without one, the page moves the bones: breathing, weight shift, looking around, following the mouse. That needs the bone names Hips, Spine, Spine1 (or Chest), Neck, Head, LeftArm, RightArm, LeftUpLeg, RightUpLeg. Mixamo names work.
- Waving and holding a phone also need LeftArm, LeftForeArm, LeftHand and the same on the right. Changing clothes needs separate parts named `long`, `jersey` and `cap`; without them the Outfit menu stays away.
- To match the street: 3,000 to 7,000 triangles, one 512 or 1024 px texture, no normal maps. Do not use Draco or Meshopt compression: the loader here does not read them.
- Then open `/player/stills.html` on the site, download the two pictures and put them in `player/`. People see those before the 3D loads, or instead of it.

## The street
`player/street.glb`: low-poly, about 10,700 faces, with the light baked into the vertex colours. `player/world.js` draws it at 480 lines (620 on a phone), up to 60 fps, dithered to 15-bit colour. If a device cannot keep up it steps down by itself: fewer lines first, then 30 fps (`STEPS`). On a phone it stops drawing behind Work, Skills, Contact and project pages. Camera positions per screen are in `VIEW` in that file.

`player/movers.glb` holds everything that moves: the metro (every 26 seconds), cars, gulls and pigeons. The newspaper and the drifting sky are made in `world.js`, in `loadLife`. All timing is there.

The page never waits for the 3D: the menu works at once on a still picture and the street loads after the page. Without WebGL, with data saver on, or when a file fails, the picture stays. With reduced motion the scene holds still. On a project page the 3D is paused.

## Change the content
Search `index.html` for **PROJECTS** (work: texts, `cover`, `links`, `visuals`) and **SKILLS** / **TOOLS** (skills: `img` is a file in `player/items`, `used` links to projects by slug). Colours and fonts are at the top under **THEME**.

## Tool icons
`player/items/tool-*.webp` are the official icons of Figma, After Effects, Premiere Pro, Illustrator, Blender and Animate, unchanged, on the front of a low-poly block. They are trademarks of their owners and only show which tools Jhaz works with.

## Work in the street
Projects with `featured: true` are shown large; keep them first in the list.
Every project hangs somewhere outside. The places are in `SPOTS` in `player/world.js`, in the same order as PROJECTS: position, direction, height and kind of board. The picture (or video) is the project's `cover`.

## Time and weather
The sun follows the real height of the sun in Rotterdam. The weather comes from [Open-Meteo](https://open-meteo.com) at most every 30 minutes; no key needed, free for non-commercial use, and the line at the end of About me is the credit their licence asks for. If it does not answer, it is simply dry. Try it with `?hour=22&weather=rain`. Hour: 0 to 23 or `dusk`. Weather: `clear`, `cloud`, `rain`, `snow`, `fog`.

## Loading screen
1.5 seconds, once per visit, 3 at most on a slow connection. Any key or tap skips it. It does not show with reduced motion.

## Outfit
Real Jouz pieces, painted from the product photos. Names and shop links are in `FITS` in `index.html`, the extra textures in `player/outfits`.

## Hidden things
Click the pigeons, the parked cars, the character and the five juice packs (`AT` in `world.js`). Found packs are kept in the visitor's browser.

## Editing projects and project pages
Projects live in `PROJECTS` in `index.html` (plain JSON). Every project also has its own page, `/work/<slug>/`, with its own title, text and preview picture for LinkedIn, WhatsApp and Google. After any change in `index.html`, run `python3 pages.py`; it remakes those pages, the pictures and `sitemap.xml`. Do not edit files in `work/` by hand.

`brief` is the three lines at the top: why, what I did, result. `compare` is an optional before and after with a slider. `#contact/<slug>` opens the contact form with that project already mentioned. `#quick` is the one-page overview for recruiters.

## Switches
- `SHOP` in `index.html`: `false` while the webshop is behind a password, then Outfit links to Instagram. Set it to `true` when the shop opens.
- "Turn 3D off" in the menu is remembered per visitor.

## Sound and radio
Off until the visitor presses Play music. That choice is remembered and comes back at the first tap of a next visit. `player/sound.js` makes the street: wind, city, metro, cars, gulls and rain. The song is played by YouTube's own player, which has to stay visible (at least 200 by 200 px) while it plays; the video is `SONG` in `index.html`. On a phone it plays in the menu only, where there is room. Do not replace it with an mp3 of the song without a licence.

## Colours
Night blue. All colours are variables at the top of the styles in `index.html`; the blue of the 3D picture is `GRADE` in `player/world.js`. The project boards keep their own colours.

## CV
`cv/jhaz-muhamad-cv.pdf`, linked from About me and Contact. Replace the file under the same name to update it.

## Contact form
Messages go to the address in `FORM_TO` through [FormSubmit](https://formsubmit.co). The first message from a new address or domain triggers an activation email: click the link in it once. When sending fails, visitors keep their text and get a link that opens it in their own mail app.

## Fonts and libraries
Squada One, Barlow and Barlow Condensed (SIL Open Font License), served from `player/fonts`. three.js r128 and its GLTFLoader (MIT).
