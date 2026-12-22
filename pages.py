"""Makes /work/<slug>/index.html, the preview pictures and sitemap.xml from index.html.
Run it after every change in index.html:  python3 pages.py   (needs: pip install pillow)"""
import html,json,os
from PIL import Image
R=os.path.dirname(os.path.abspath(__file__))+'/'; E=lambda s:html.escape(s,quote=True); D='https://jhazmuhamad.com/'
full=open(R+'index.html').read(); k=full.index('<body'); m=full.index('<script>\n/* ==='); head,body,end=full[:k],full[k:m],full[m:]
k=full.index('const PROJECTS = [')+17; P=json.loads(full[k:full.index('];\n',k)+1])
# one real page per project: own title, text and preview picture, and the same site around it
def swap(s,a,b): assert a in s,a[:80]; return s.replace(a,b,1)
for p in P:
    u=f'work/{p["slug"]}/'; os.makedirs(R+u,exist_ok=True); im=Image.open(R+'media/'+p['cover']['img']).convert('RGB'); w,h=im.size
    if w/h>1.15: s=max(1200/w,630/h); im=im.resize((round(w*s),round(h*s)),Image.LANCZOS); x=(im.width-1200)//2; y=0 if p['slug'] in('nour','the-archivist') else (im.height-630)//2; im=im.crop((x,y,x+1200,y+630))
    else: s=630/h; im=im.resize((round(w*s),630),Image.LANCZOS); c=Image.new('RGB',(1200,630),im.getpixel((3,3))); c.paste(im,((1200-im.width)//2,0)); im=c
    im.save(R+u+'og.jpg',quality=86)
    H=head; t=f'{p["title"]}, Jhaz Muhamad'
    H=swap(H,'<title>Jhaz Muhamad: The Player. Designer and founder from Rotterdam</title>',f'<title>{E(t)}</title>')
    i=H.index('<meta name="description"'); j=H.index('\n',i); H=H[:i]+f'<meta name="description" content="{E(p["summary"])}">'+H[j:]
    H=swap(H,'<link rel="canonical" href="https://jhazmuhamad.com/">',f'<link rel="canonical" href="{D}{u}">'); H=swap(H,'<meta property="og:url" content="https://jhazmuhamad.com/">',f'<meta property="og:url" content="{D}{u}">'); H=swap(H,'content="Jhaz Muhamad: The Player"',f'content="{E(t)}"'); H=swap(H,'content="My portfolio is the game. I am the player."',f'content="{E(p["summary"])}"'); H=swap(H,D+'player/og.jpg',D+u+'og.jpg')
    H=H.replace('#s-work,#s-project,#s-skills{display:none}[hidden].screen:not(#s-work):not(#s-project):not(#s-skills){display:block!important}','')
    tx='<div class="case"><h1>'+E(p['title'])+'</h1><p class="sum">'+E(p['summary'])+'</p><dl class="brief">'+''.join(f'<div><dt>{k}</dt><dd>{E(v)}</dd></div>' for k,v in zip(('Why','What I did','Result'),p['brief']))+'</dl><figure class="big"><img src="media/'+p['visuals'][0]['img']+'" alt="'+E(p['visuals'][0]['cap'])+'"></figure><div class="tale"><section><h2>Problem</h2>'+''.join(f'<p>{E(x)}</p>' for x in p['problem'])+'</section><section><h2>Process</h2>'+''.join(f'<h3>{E(k)}</h3><p>{E(v)}</p>' for k,v in p['process'])+'</section></div></div>'
    B=swap(body,'<article class="screen" id="s-project" hidden></article>',f'<article class="screen" id="s-project">{tx}</article>'); B=swap(B,'<body data-view="menu">','<body data-view="project">'); B=swap(B,'id="s-menu" aria-labelledby="name">','id="s-menu" aria-labelledby="name" hidden>')
    open(R+u+'index.html','w').write(H+B+end)
urls=['']+[f'work/{p["slug"]}/' for p in P]
open(R+'sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{D}{u}</loc></url>\n' for u in urls)+'</urlset>\n')
