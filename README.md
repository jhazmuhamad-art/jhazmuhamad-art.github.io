# jhazmuhamad.com

Portfolio of Jhaz Muhamad. Static site, served by Vercel from this repo (every push to `main` goes live).

- `index.html` — work overview, `/work/<project>/` — case studies, `/about/`, `/contact/`, `404.html`
- `assets/` CSS and a small JS file (the site works without it), `fonts/` self-hosted Silkscreen + IBM Plex, `media/` images and clips
- `src/` — the generator: `content.py` (structure), `p.json` (project copy), `build2.py` (writes the site)
