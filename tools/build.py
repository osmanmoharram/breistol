# Rebuild the pages from src/: python3 tools/build.py src .
# Arabic is the source. The English store in en/ is made from the same files with the texts of src/en.json:
#   "phrases": exact pieces of markup or code, replaced first; "text": whole texts.
# The build stops when an Arabic text has no English one, so the two languages can't drift apart.
import json,os,re,sys
src=sys.argv[1]; out=sys.argv[2]
P=lambda n: open(f'{src}/partials/{n}.html').read()
EN=json.load(open(f'{src}/en.json')); missing=set(); used=set()
AR=re.compile(r'[^<>`"\'{}$\n]*[\u0621-\u064a\u0661-\u0669][^<>`"\'{}$\n]*')
def english(s,name):
    for a,b in EN['phrases']:
        if a in s: used.add(a); s=s.replace(a,b)
    def one(m):
        t=m.group(0); k=t.strip()
        if k.endswith(' | Breistol'): k=k[:-11] # page titles
        if k not in EN['text']: missing.add(f'{name}: {k}'); return t
        used.add(k); return t.replace(k,EN['text'][k])
    return '\n'.join(l if '[any language]' in l else AR.sub(one,l) for l in s.split('\n'))
def write(path,s):
    os.makedirs(os.path.dirname(path) or '.',exist_ok=True); open(path,'w').write(s)
def fill(s,**kw):
    for k,v in kw.items(): s=s.replace('{{'+k+'}}',v)
    return s
todo=[]
for f in sorted(os.listdir(src)):
    if not f.endswith('.html'): continue
    s=open(f'{src}/{f}').read()
    m=re.match(r'<!--\s*title:(.*?)\|page:(.*?)\s*-->\n',s); title,page=m.group(1).strip(),m.group(2).strip(); s=s[m.end():]
    html=fill(P('head')+P('header')+s+P('footer'),title=title,page=page)
    todo.append((f'{out}/{f}',fill(html,ar=f,en=f'en/{f}',other=f'en/{f}',olang='en',oname='English',oshort='EN')))
    e=english(html,f).replace('<html lang="ar" dir="rtl">','<html lang="en" dir="ltr">').replace('assets/img/','../assets/img/').replace('assets/css/','../assets/css/')
    todo.append((f'{out}/en/{f}',fill(e,ar=f'../{f}',en=f,other=f'../{f}',olang='ar',oname='العربية',oshort='عربي')))
for f in ('data.js','breistol.js'):
    s=open(f'{out}/assets/js/{f}').read()
    if f=='data.js': s=re.sub(r"(cat: '\w+', +name: )'([^']*)'",lambda m: f"{m[0]}, /*ar*/ '{m[2]}'",s)
    parts=re.split(r"(/\*ar\*/ '[^']*')",s) # the Arabic names stay beside the English ones, for the search
    s=''.join(p.replace('/*ar*/','ar:') if p.startswith('/*ar*/') else english(p,f) for p in parts)
    todo.append((f'{out}/en/assets/js/{f}',s.replace('assets/img/','../assets/img/')))
if missing: sys.exit('No English text in src/en.json for:\n  '+'\n  '.join(sorted(missing)))
for path,s in todo: write(path,s)
left=[k for k in [a for a,_ in EN['phrases']]+list(EN['text']) if k not in used]
print(f'built {len(todo)} files, Arabic and English'+(f'; {len(left)} unused English texts: {left}' if left else ''))
