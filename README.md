# JHAZ — THE PLAYER

Jhaz Muhamad's portfolio as a lost console game from 2004. One page, `index.html`, plus `media/` (project files) and `player/` (the game). No framework, no build step: upload the folder to any static host.

| Screen | Address |
|---|---|
| Main menu | `/` |
| Start game | `#start` |
| Missions, and one mission | `#missions`, `#missions/<slug>` |
| Player profile | `#profile` |
| Inventory | `#inventory` |
| Contact | `#contact` |

Old links (`#work`, `#work/<slug>`, `#about`) still work.

## The character: replace one file
`player/player.glb` is a **stand-in**: a dressed mannequin without a face. Put your own model there under the same name and it appears everywhere.

- GLB, facing +Z (the glTF default), any size: it is scaled to 1.8 m and put on the ground.
- Idle: an animation called `idle` in the file plays by itself. Without one, the page moves the bones: breathing, weight shift, looking around, following the mouse. That needs the bone names Hips, Spine, Spine1 (or Chest), Neck, Head, LeftArm, RightArm, LeftUpLeg, RightUpLeg. Mixamo names work.
- To match the street: 3,000 to 7,000 triangles, one 512 or 1024 px texture, no normal maps. Do not use Draco or Meshopt compression: the loader here does not read them.
- Then open `/player/stills.html` on the site, download the two pictures and put them in `player/`. People see those before the 3D loads, or instead of it.

## The street
`player/street.glb`: low-poly, about 10,700 faces, with the light baked into the vertex colours. `player/world.js` draws it at 480 lines, 30 fps, dithered to 15-bit colour. Camera positions per screen are in `VIEW` in that file.

The page never waits for the 3D: the menu works at once on a still picture and the street loads after the page. Without WebGL, with data saver on, or when a file fails, the picture stays. With reduced motion the scene holds still. On a mission page the 3D is paused.

## Change the content
Search `index.html` for **PROJECTS** (missions: texts, `cover`, `links`, `visuals`) and **SKILLS** / **TOOLS** (inventory: `img` is a file in `player/items`, `used` links to missions by slug). Colours and fonts are at the top under **THEME**.

## Sound
Off until the visitor turns it on. The two sounds are made in the browser, there are no audio files.

## Contact form
Messages go to the address in `FORM_TO` through [FormSubmit](https://formsubmit.co). The first message from a new address or domain triggers an activation email: click the link in it once. When sending fails, visitors keep their text and get a link that opens it in their own mail app.

## Fonts and libraries
Squada One, Barlow and Barlow Condensed (SIL Open Font License), served from `player/fonts`. three.js r128 and its GLTFLoader (MIT).
