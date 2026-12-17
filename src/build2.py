#!/usr/bin/env python3
"""Build the restructured portfolio.
  python3 v2/build2.py https://jhazmuhamad.com   -> v2/out/ (static site for Vercel)
                                                  -> v2/artifact.html (single file, hash routes, media inlined)
Project copy is read from p.json (exported from the previous site). Nothing is invented here."""
import json, os, re, sys, shutil, html, base64, asyncio
sys.path.insert(0, os.path.dirname(__file__))
import content as C

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(HERE, 'out')
BASE = (sys.argv[1] if len(sys.argv) > 1 else 'https://jhazmuhamad.com').rstrip('/')
P = {p['s']: p for p in json.load(open(os.path.join(ROOT, 'p.json')))}
DIMS = json.load(open(os.path.join(ROOT, 'dims.json')))
e = lambda s: html.escape(str(s), quote=True)
FONTS = {'silkscreen-400': 'silkscreen/files/silkscreen-latin-400-normal.woff2', 'silkscreen-700': 'silkscreen/files/silkscreen-latin-700-normal.woff2',
         'plex-sans-400': 'ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2', 'plex-sans-500': 'ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff2',
         'plex-sans-600': 'ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff2', 'plex-mono-400': 'ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2',
         'plex-mono-500': 'ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2'}
FONT_SRC = '/tmp/fs/node_modules/@fontsource/'
FAV = "data:image/svg+xml," + "%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' fill='%231D211B'/%3E%3Cpath fill='%23E9E2D2' d='M7 3h5v7H11v2H5v-2H4V8h3v2h2V3H7z'/%3E%3Crect x='12' y='11' width='3' height='3' fill='%23B65C3D'/%3E%3C/svg%3E"

def ratio(r):
    a, b = r.split('/'); return float(a) / float(b)

def dims(src):
    w, h = DIMS.get(os.path.basename(src), (0, 0)); return w, h

def strip(name, extra=''):
    return f'<div class="strip" aria-hidden="true"><b>{e(name)}</b>{f"<span>{e(extra)}</span>" if extra else ""}<span class="sq"><i></i><i></i><i></i></span></div>'

def media(a, eager=False, cls=''):
    """a = [caption, word, tone, ratio, variant, image, video]; only real media is rendered."""
    cap, r, img = a[0], a[3], a[5] if len(a) > 5 else None
    vid = a[6] if len(a) > 6 else None
    w, h = dims(img)
    if vid:
        el = (f'<video src="/media/{e(os.path.basename(vid))}" poster="/media/{e(os.path.basename(img))}" muted loop playsinline controls '
              f'preload="{"metadata" if eager else "none"}" data-auto width="{w}" height="{h}" aria-label="{e(cap)}"></video>')
    else:
        el = (f'<img src="/media/{e(os.path.basename(img))}" alt="{e(cap)}" width="{w}" height="{h}" '
              f'{"fetchpriority=high" if eager else "loading=lazy"} decoding="async">')
    return f'<div class="media{(" " + cls) if cls else ""}" style="--r:{r}">{el}</div>'

def real(pl):
    return [a for a in pl if len(a) > 5 and a[5]]

def head(title, desc, path, extra=''):
    url = BASE + path
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#E9E2D2">
<meta property="og:type" content="website"><meta property="og:site_name" content="Jhaz Muhamad">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{FAV}">
<link rel="preload" href="/fonts/silkscreen-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/plex-sans-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
<script>document.documentElement.classList.add('js')</script>
{extra}</head>'''

def bar(cur):
    items = [('Work', '/', 'work'), ('About', '/about/', 'about'), ('Contact', '/contact/', 'contact')]
    nav = ''.join(f'<li><a href="{h}"{" aria-current=page" if k == cur else ""}>{n}</a></li>' for n, h, k in items)
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="bar"><div class="wrap">
<a class="brand" href="/" aria-label="Jhaz Muhamad, home"><i aria-hidden="true"></i><span>JHAZ</span></a>
<nav aria-label="Main"><ul class="nav">{nav}</ul></nav>
<span class="clock" aria-hidden="true">RTM <time>--:--</time></span>
</div></header>'''

def foot():
    soc = ''.join(f'<a href="{h}" rel="noopener" target="_blank">{e(n)}<span class="sr"> (opens in a new tab)</span></a>' for n, u, h in C.SOCIALS)
    return f'''<footer class="foot"><div class="wrap">
<a class="big" href="/contact/">Open a channel<span class="dot">.</span></a>
<div class="fm"><a href="mailto:{C.MAIL}">{C.MAIL}</a>{soc}</div>
<div class="base"><span>© 2026 Jhaz Muhamad · Rotterdam</span><span>{e(C.AVAIL)}</span><span>JHAZ OS 2.0 · end of file</span></div>
</div></footer>
<script src="/assets/site.js" defer></script>
</body></html>'''

def page(cur, title, desc, path, main, extra=''):
    return head(title, desc, path, extra) + f'\n<body data-mail="{C.MAIL}">\n' + bar(cur) + f'\n<main id="main">\n{main}\n</main>\n' + foot()

# ---------------- home ----------------
def card(i, s):
    p = P[s]; img, clip, r = C.THUMB[s]; bg, fg = C.TONE[s]
    w, h = dims(img)
    dc = f' data-clip="/media/{clip}"' if clip else ''
    return f'''<article class="card rv {C.SPAN[s]}"{dc} style="--tone:{bg}">
<div class="frame">{strip(p["f"], f"{i + 1:02d}")}<div class="media" style="--r:{r}"><img src="/media/{img}" alt="" width="{w}" height="{h}" {"fetchpriority=high" if i < 2 else "loading=lazy"} decoding="async"></div></div>
<div class="txt"><h3><a href="/work/{s}/">{e(p["t"])}</a></h3><span class="yr">{e(p["y"])}</span>
<p>{e(p["short"])}</p><span class="role">{e(C.ROLE_SHORT[s])}</span><span class="go" aria-hidden="true">Open case <span>→</span></span></div>
</article>'''

def home():
    cards = '\n'.join(card(i, s) for i, s in enumerate(C.ORDER))
    pw, ph = dims('jhaz-portrait.webp')
    cards += f'''
<div class="teaser rv"><div class="tp"><img src="/media/jhaz-portrait.webp" alt="" width="{pw}" height="{ph}" loading="lazy" decoding="async"></div>
<div><p class="q">{e(C.ABOUT_H)}</p><p>{e(C.ABOUT_P[0])}</p><a class="btn" href="/about/">More about me <span class="ar" aria-hidden="true">→</span></a></div></div>'''
    main = f'''<section class="intro" aria-labelledby="t"><div class="wrap">
<h1 class="display" id="t">{e(C.INTRO_H1)}<span class="dot">.</span></h1>
<p class="lede">{e(C.INTRO_TXT)}</p>
<div class="side"><p class="avail">{e(C.AVAIL)}</p><p class="path">C:/JHAZ/WORK — {len(C.ORDER)} files mounted<span class="cursor" aria-hidden="true"></span></p></div>
</div></section>
<section class="work" id="work" aria-labelledby="w"><div class="wrap">
<div class="sechead"><h2 class="h2" id="w">Selected work</h2><span class="label">{len(C.ORDER):02d} projects · 2024–2026</span></div>
<div class="grid">
{cards}
</div></div></section>'''
    ld = {'@context': 'https://schema.org', '@type': 'Person', 'name': 'Jhaz Muhamad', 'url': BASE + '/', 'image': BASE + '/media/jhaz-portrait.webp',
          'jobTitle': 'Graphic designer, art director and motion designer', 'address': {'@type': 'PostalAddress', 'addressLocality': 'Rotterdam', 'addressCountry': 'NL'},
          'email': 'mailto:' + C.MAIL, 'sameAs': [h for _, _, h in C.SOCIALS]}
    return page('work', 'Jhaz Muhamad — graphic designer, art director and motion maker, Rotterdam',
                'Portfolio of Jhaz Muhamad: branding, UI/UX, motion and 3D. Founder of Jouz Studio, Rotterdam. ' + C.AVAIL, '/', main,
                f'<script type="application/ld+json">{json.dumps(ld)}</script>\n')

# ---------------- case ----------------
def secs_by(p, names):
    return [x for x in p['sec'] if x[0] in names]

def gal_class(r, w=0):
    if r >= 1.7 and w >= 1200: return 'wide'
    if r >= 1.2: return 'land'
    if r > 0.85: return ''
    if r > 0.5: return 'port'
    return 'phone'

def case(i, s):
    p = P[s]; mp = C.MAP[s]
    ctx = secs_by(p, mp['context']); outc = secs_by(p, mp['outcome'])
    proc = [x for x in p['sec'] if x[0] not in mp['context'] + mp['outcome']]
    pl = real(p['pl']); hero = pl[0]; rest = pl[1:]
    hr = ratio(hero[3])
    links = ''
    if p.get('live'):
        links += f'<a class="btn solid" href="{e(p["live"])}" target="_blank" rel="noopener">{e(p.get("liveLabel") or "Open the live site")} <span class="ar" aria-hidden="true">↗</span><span class="sr"> (opens in a new tab)</span></a>'
    if p.get('live2'):
        links += f'<a class="btn" href="{e(p["live2"])}" target="_blank" rel="noopener">{e(p["liveLabel2"])} <span class="ar" aria-hidden="true">↗</span><span class="sr"> (opens in a new tab)</span></a>'
    n = 0
    def sec(label, body):
        nonlocal n; n += 1
        return f'<section class="sec rv"><h2 class="label"><span>{n:02d}</span>{label}</h2><div class="body">{body}</div></section>'
    out = []
    ctx_body = f'<div class="prose"><p>{e(p["lede"])}</p>' + ''.join(f'<p>{e(t)}</p>' for _, t in ctx) + '</div>'
    out.append(sec('Context &amp; challenge', ctx_body))
    out.append(sec('My role', f'<div class="prose"><p>{e(p["role"])}</p></div>'))
    if proc:
        out.append(sec('Process &amp; decisions', '<div class="prose">' + ''.join(f'<h3 class="h3">{e(h)}</h3><p>{e(t)}</p>' for h, t in proc) + '</div>'))
    gal = ''.join(f'<figure class="{gal_class(ratio(a[3]), dims(a[5])[0])}">{media(a)}<figcaption>{e(a[0])}</figcaption></figure>' for a in rest)
    note = ''.join(f'<div class="outnote prose"><h3 class="h3">{e(h)}</h3><p>{e(t)}</p></div>' for h, t in outc)
    if gal or note:
        out.append(f'<section class="sec rv" aria-labelledby="oc"><h2 class="label" id="oc"><span>{n + 1:02d}</span>Outcome</h2><div class="body">{note}</div></section>'
                   + (f'<div class="gallery">{gal}</div>' if gal else ''))
    nx = P[C.ORDER[(i + 1) % len(C.ORDER)]]
    main = f'''<div class="wrap">
<p class="crumb"><a href="/">C:/JHAZ/WORK</a> / {e(p["f"].upper())}</p>
<header class="chead"><h1 class="display">{e(p["t"])}</h1>
<div class="row"><p class="lede">{e(p["short"])}</p>
<dl class="meta"><dt>Year</dt><dd>{e(p["y"])}</dd><dt>Type</dt><dd>{e(p["k"])}</dd><dt>Role</dt><dd>{e(C.ROLE_SHORT[s])}</dd><dt>Fields</dt><dd>{e(", ".join(p["c"]))}</dd></dl></div>
{f'<div class="links">{links}</div>' if links else ''}</header>
<div class="hero{" port" if hr < 0.9 else ""}" style="--rr:{hero[3]}"><div class="frame">{strip(p["f"], hero[0])}{media(hero, eager=True)}</div></div>
{''.join(out)}
</div>
<nav class="next" aria-label="Next project"><div class="wrap"><span class="label">Next file · {e(nx["f"].upper())}</span>
<a class="nt" href="/work/{nx["s"]}/">{e(nx["t"])} <span aria-hidden="true">→</span></a><p>{e(nx["short"])}</p>
<a class="btn all" href="/">All work</a></div></nav>'''
    ld = {'@context': 'https://schema.org', '@type': 'CreativeWork', 'name': p['t'], 'description': p['short'], 'url': f'{BASE}/work/{s}/',
          'creator': {'@type': 'Person', 'name': 'Jhaz Muhamad'}, 'image': BASE + '/media/' + os.path.basename(hero[5])}
    return page('work', f'{p["t"]} — {p["k"]} — Jhaz Muhamad', p['short'], f'/work/{s}/', main,
                f'<script type="application/ld+json">{json.dumps(ld)}</script>\n')

# ---------------- about / contact / 404 ----------------
def about():
    facts = ''.join(f'<dt>{e(a)}</dt><dd>{e(b)}</dd>' for a, b in C.FACTS)
    mods = ''.join(f'<li><b>{e(n)}</b><p>{e(d)}</p><span class="ps">{" ".join(f"<a class=ul href=/work/{s}/>{e(P[s]["t"])}</a>" for s in ps)}</span></li>' for n, d, ps in C.MODULES)
    tools = ''.join(f'<li>{e(t)}</li>' for t in C.TOOLS)
    w, h = dims('jhaz-portrait.webp')
    main = f'''<section class="about"><div class="wrap">
<div class="pic"><div class="frame">{strip("JHAZ.JPG")}<div class="media" style="--r:3/4"><img src="/media/jhaz-portrait.webp" alt="Portrait of Jhaz Muhamad" width="{w}" height="{h}" fetchpriority="high"></div></div>
<dl class="facts">{facts}</dl></div>
<div class="txt"><h1 class="display">{e(C.ABOUT_H)}</h1>
<div class="prose">{"".join(f"<p class=lede>{e(x)}</p>" if k == 0 else f"<p>{e(x)}</p>" for k, x in enumerate(C.ABOUT_P))}</div>
<h2 class="label">What I do</h2><ul class="mods">{mods}</ul>
<h2 class="label">Tools</h2><ul class="tools">{tools}</ul>
<h2 class="label">Right now</h2><p>{e(C.NOW)}</p>
<div class="links"><a class="btn solid" href="/contact/">Get in touch <span class="ar" aria-hidden="true">→</span></a><a class="btn" href="/">See the work</a></div>
</div></div></section>'''
    return page('about', 'About — Jhaz Muhamad', 'Jhaz Muhamad: graphic designer, art director and motion maker from Rotterdam. ' + C.AVAIL, '/about/', main)

def contact():
    soc = ''.join(f'<li><a href="{h}" target="_blank" rel="noopener">{e(n)}<span>{e(u)}</span><span class="sr"> (opens in a new tab)</span></a></li>' for n, u, h in C.SOCIALS)
    main = f'''<section class="contact"><div class="wrap">
<div class="head"><h1 class="display">Open a channel<span class="dot">.</span></h1><p class="lede">Available for jobs, internships and freelance projects. Mail me with what you’re working on.</p></div>
<div class="mailrow"><a class="mailbig" href="mailto:{C.MAIL}">{C.MAIL.replace("@", "@<wbr>")}</a>
<div class="btns"><a class="btn solid" href="mailto:{C.MAIL}">Write an email <span class="ar" aria-hidden="true">→</span></a><button class="btn" type="button" data-copy hidden>Copy address</button></div></div>
<ul class="soc" aria-label="Elsewhere">{soc}</ul>
<form class="cf" id="cf" novalidate aria-labelledby="cfh"><h2 class="label" id="cfh">Or start the message here</h2>
<label for="cfN">Your name<input type="text" id="cfN" autocomplete="name"></label>
<label for="cfM">Message<textarea id="cfM" placeholder="What are you working on?"></textarea></label>
<div class="links"><button class="btn solid" type="submit">Open in my mail app <span class="ar" aria-hidden="true">→</span></button></div>
<p class="note" id="cfS" aria-live="polite">Nothing is sent from this page. Your own mail app does that.</p></form>
</div></section>'''
    return page('contact', 'Contact — Jhaz Muhamad', 'Mail Jhaz Muhamad: ' + C.MAIL + '. ' + C.AVAIL, '/contact/', main)

def nf():
    li = ''.join(f'<li><a class="ul" href="/work/{s}/">{e(P[s]["f"].upper())}</a></li>' for s in C.ORDER)
    main = f'''<section class="nf"><div class="wrap"><p class="label">Error 404</p><h1 class="display">File not found<span class="dot">.</span></h1>
<p class="lede" style="margin-top:24px">This address doesn’t point to anything. These files do:</p><ul>{li}</ul>
<div class="links"><a class="btn solid" href="/">Back to the work</a></div></div></section>'''
    return page('', 'File not found — Jhaz Muhamad', 'This page does not exist.', '/404.html', main, '<meta name="robots" content="noindex">\n').replace(f'<link rel="canonical" href="{BASE}/404.html">\n', '')

# ---------------- write ----------------
def build():
    if os.path.exists(OUT): shutil.rmtree(OUT)
    os.makedirs(OUT + '/assets'); os.makedirs(OUT + '/fonts')
    pages = {'/': home(), '/about/': about(), '/contact/': contact()}
    for i, s in enumerate(C.ORDER): pages[f'/work/{s}/'] = case(i, s)
    pages['/work/'] = page('work', 'Work — Jhaz Muhamad', 'Selected work by Jhaz Muhamad.', '/work/',
                          '<div class="wrap nf"><p class="lede">The work is on the <a class="ul" href="/">front page</a>.</p></div>',
                          f'<meta http-equiv="refresh" content="0; url=/#work"><meta name="robots" content="noindex">\n')
    for path, h in pages.items():
        d = os.path.join(OUT, path.strip('/')); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(h)
    open(os.path.join(OUT, '404.html'), 'w', encoding='utf-8').write(nf())
    shutil.copy(os.path.join(HERE, 'site.css'), OUT + '/assets/site.css')
    shutil.copy(os.path.join(HERE, 'site.js'), OUT + '/assets/site.js')
    for k, v in FONTS.items(): shutil.copy(FONT_SRC + v, f'{OUT}/fonts/{k}.woff2')
    used = set()
    for h in list(pages.values()) + [nf()]: used |= set(re.findall(r'/media/([\w.-]+)', h))
    os.makedirs(OUT + '/media')
    for f in sorted(used): shutil.copy(os.path.join(ROOT, 'media', f), OUT + '/media/' + f)
    urls = ['/', '/about/', '/contact/'] + [f'/work/{s}/' for s in C.ORDER]
    open(OUT + '/sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{BASE}{u}</loc></url>\n' for u in urls) + '</urlset>\n')
    open(OUT + '/robots.txt', 'w').write(f'User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n')
    open(OUT + '/vercel.json', 'w').write(json.dumps({'trailingSlash': True, 'headers': [{'source': '/(media|fonts|assets)/(.*)', 'headers': [{'key': 'Cache-Control', 'value': 'public, max-age=604800'}]}]}, indent=2))
    print('pages', len(pages) + 1, 'media', len(used))
    return pages

def artifact(pages):
    """One file for claude.ai: every page as a <template>, a tiny hash router, fonts and media inlined."""
    css = open(os.path.join(HERE, 'site.css')).read()
    for k in FONTS: css = css.replace(f'url(/fonts/{k}.woff2)', 'url(data:font/woff2;base64,' + base64.b64encode(open(f'{OUT}/fonts/{k}.woff2', 'rb').read()).decode() + ')')
    js = open(os.path.join(HERE, 'site.js')).read()
    def body(h):
        m = re.search(r'<main id="main">\n(.*)\n</main>', h, re.S); return m.group(1)
    def title(h): return html.unescape(re.search(r'<title>(.*?)</title>', h).group(1))
    allp = dict(pages); allp.pop('/work/')
    tpl = ''.join(f'<template data-r="{p}" data-t="{e(title(h))}">{body(h)}</template>\n' for p, h in allp.items())
    shell = home()
    shell = re.sub(r'<link rel="(preload|stylesheet)"[^>]*>\n', '', shell)
    shell = shell.replace('<script src="/assets/site.js" defer></script>', '')
    shell = re.sub(r'<main id="main">\n.*\n</main>', '<main id="main"></main>', shell, flags=re.S)
    router = '''<script>
(function(){var T={};[].forEach.call(document.querySelectorAll('template[data-r]'),function(t){T[t.dataset.r]=t});
var main=document.getElementById('main');
function show(){if(location.hash&&location.hash.indexOf('#/')!==0)return;var h=location.hash.replace(/^#/,'')||'/';var anchor='';if(h.indexOf('#')>0){anchor=h.split('#')[1];h=h.split('#')[0]}
 if(h.charAt(h.length-1)!=='/')h+='/';var t=T[h]||T['/'];main.innerHTML='';var c=t.content.cloneNode(true);[].forEach.call(c.querySelectorAll('[src^="/media/"],[poster^="/media/"],[data-clip^="/media/"]'),function(el){['src','poster','data-clip'].forEach(function(a){var v=el.getAttribute(a);if(v&&v.indexOf('/media/')===0)el.setAttribute(a,window.__M[v.slice(7)]||v)})});main.appendChild(c);document.title=t.dataset.t;
 var k=h==='/'||h.indexOf('/work/')===0?'work':h.replace(/\\//g,'');[].forEach.call(document.querySelectorAll('.nav a'),function(a){if(a.dataset.k===k)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 var s=document.createElement('script');s.textContent=window.__JS;document.body.appendChild(s);s.remove();
 if(anchor){var el=document.getElementById(anchor);if(el){el.scrollIntoView();return}}window.scrollTo(0,0)}
window.addEventListener('hashchange',show);show()})();
</script>'''
    shell = shell.replace('</body></html>', f'{tpl}<script>window.__JS={json.dumps(js)}</script>{router}</body></html>')
    shell = shell.replace('<head>', '<head>\n<style>' + css + '</style>', 1)
    shell = re.sub(r'href="/([^"]*)"', lambda m: f'href="#/{m.group(1)}"', shell)
    for k, n in [('/', 'work'), ('/about/', 'about'), ('/contact/', 'contact')]:
        shell = shell.replace(f'<a href="#{k}"', f'<a data-k="{n}" href="#{k}"', 1)
    shell = shell.replace('href="#/#work"', 'href="#/#work"')
    mt = {'webp': 'image/webp', 'mp4': 'video/mp4'}
    names = sorted(set(re.findall(r'/media/([\w.-]+\.(?:webp|mp4))', shell)))
    M = {f: f'data:{mt[f.rsplit(".", 1)[1]]};base64,' + base64.b64encode(open(os.path.join(ROOT, 'media', f), 'rb').read()).decode() for f in names}
    shell = shell.replace('<script>window.__JS=', '<script>window.__M=' + json.dumps(M) + ';window.__JS=', 1)
    open(os.path.join(HERE, 'artifact.html'), 'w', encoding='utf-8').write(shell)
    print('artifact MB', round(len(shell) / 1e6, 1))

async def og():
    from playwright.async_api import async_playwright
    import http.server, threading, functools
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8799), functools.partial(http.server.SimpleHTTPRequestHandler, directory=OUT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1200, 'height': 630}, reduced_motion='reduce')
        await pg.goto('http://127.0.0.1:8799/'); await pg.wait_for_timeout(800)
        await pg.add_style_tag(content='.bar{position:static}.intro{padding-top:56px}.cursor{display:none}')
        await pg.screenshot(path=OUT + '/og.png'); await b.close()
    srv.shutdown()
    from PIL import Image
    Image.open(OUT + '/og.png').convert('RGB').quantize(colors=128, method=Image.Quantize.FASTOCTREE).save(OUT + '/og.png', optimize=True)

if __name__ == '__main__':
    pages = build()
    asyncio.run(og())
    artifact(pages)
