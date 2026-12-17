"""Structure for the case studies. All copy comes from the existing project data (p.json):
intro = short, context = lede + context section, role = role, process = remaining sections,
outcome = status/next notes. Nothing here is new copy except short role lines that condense
the existing role text for the overview cards."""

ORDER = ['jouz-studio', 'doekoe', 'the-archivist', 'nour', 'motion', 'blender', 'huh', 'automatte']

# Which existing section headings belong to which part of the case.
MAP = {
    'jouz-studio':   {'context': ['What it is'], 'outcome': []},
    'the-archivist': {'context': ['Why'], 'outcome': ['Status']},
    'motion':        {'context': [], 'outcome': []},
    'nour':          {'context': [], 'outcome': ["What’s next"]},
    'huh':           {'context': [], 'outcome': ['Status']},
    'automatte':     {'context': [], 'outcome': ['Next']},
    'blender':       {'context': [], 'outcome': []},
    'doekoe':        {'context': [], 'outcome': ['Case study']},
}

# Short role for the overview cards, condensed from each project's role text.
ROLE_SHORT = {
    'jouz-studio': 'Founder: brand, graphics, film, store',
    'doekoe': 'Research, prototype, motion · team of 4',
    'the-archivist': 'Research, UX/UI, identity',
    'nour': 'Concept, design and build',
    'motion': 'Concept, design, animation, edit',
    'blender': 'Modelling, materials, lighting, render',
    'huh': 'Concept, interface design',
    'automatte': 'Concept, interface design',
}

# Each project keeps its own colour on the overview, taken from its own visuals.
TONE = {
    'jouz-studio':   ('#1D211B', '#E9E2D2'),
    'doekoe':        ('#ECE9FB', '#2B1F7A'),
    'the-archivist': ('#1F2B45', '#F1D9CC'),
    'nour':          ('#F49AC9', '#1D211B'),
    'motion':        ('#C5A66B', '#1D211B'),
    'blender':       ('#5A5E3B', '#E9E2D2'),
    'huh':           ('#E7DCC8', '#1D211B'),
    'automatte':     ('#D9D9D6', '#1D211B'),
}

# Overview thumbnail: (image, optional hover video, aspect for the card frame)
THUMB = {
    'jouz-studio':   ('jouz-film.webp', 'jouz-film.mp4', '4/3'),
    'doekoe':        ('doekoe-hero.webp', None, '1000/1019'),
    'the-archivist': ('archivist-14.webp', None, '1400/989'),
    'nour':          ('nour-hero.webp', None, '1400/788'),
    'motion':        ('motion-ui.webp', 'motion-ui.mp4', '1/1'),
    'blender':       ('blender-bare.webp', None, '933/1200'),
    'huh':           ('huh-ae.webp', 'huh-ae.mp4', '1000/690'),
    'automatte':     ('automatte-matte.webp', 'automatte-matte.mp4', '4/5'),
}

# Grid placement on the overview (12 columns on desktop).
SPAN = {
    'jouz-studio': 'w8', 'doekoe': 'w4 tall',
    'the-archivist': 'w7', 'nour': 'w5 drop',
    'motion': 'w4', 'blender': 'w4 drop', 'huh': 'w4',
    'automatte': 'w4',
}

INTRO_H1 = 'Jhaz Muhamad'
INTRO_TXT = 'Graphic designer, art director and motion maker from Rotterdam. I run the streetwear label Jouz Studio and study Communication & Multimedia Design.'
AVAIL = 'Available for jobs, internships and freelance.'

ABOUT_H = 'I learned design by having to ship it.'
ABOUT_P = [
    'A drop needs a wordmark, the wordmark needs a campaign, the campaign needs film, and the film sometimes needs a tool that doesn’t exist yet. So I make that too.',
    'I like work with one clear idea and a lot of care in the details. Type first, then image, and motion only where it means something.',
]
FACTS = [('Base', 'Rotterdam, NL'), ('Study', 'Communication & Multimedia Design'), ('Runs', 'Jouz Studio, since about 2024'), ('Open to', 'Jobs, internships, freelance')]
MODULES = [
    ('Graphic Design', 'Garment graphics, campaign posts, a research poster.', ['jouz-studio', 'doekoe']),
    ('Branding & Art Direction', 'A label’s identity and its campaigns, an identity for a pitch, 3D product renders.', ['jouz-studio', 'the-archivist', 'blender']),
    ('UI/UX Design', 'Websites, apps and tool interfaces, from research to screens.', ['the-archivist', 'nour', 'doekoe', 'huh', 'automatte']),
    ('Motion Design', 'Campaign films, explainers, UI animation, and tools that speed up my own motion work.', ['motion', 'jouz-studio', 'doekoe', 'huh', 'automatte']),
]
TOOLS = ['Figma', 'After Effects', 'Illustrator', 'Premiere Pro', 'Blender', 'Shopify', 'Code']
NOW = 'Studying CMD. Preparing the next Jouz drop. Building huh. and AutoMatte.'

MAIL = 'jhazmuhamad@gmail.com'
SOCIALS = [
    ('Instagram', '@jhzmhd', 'https://www.instagram.com/jhzmhd/'),
    ('LinkedIn', 'Jhaz Muhamad', 'https://www.linkedin.com/in/jhaz-muhamad'),
    ('Jouz Studio', '@jouz.studio', 'https://www.instagram.com/jouz.studio/'),
    ('TikTok', '@behind.jouz', 'https://www.tiktok.com/@behind.jouz'),
]
