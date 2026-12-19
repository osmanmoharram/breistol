# Rebuild the HTML pages from src/: python3 tools/build.py src .
import os,re,sys
src=sys.argv[1]; out=sys.argv[2]
P=lambda n: open(f'{src}/partials/{n}.html').read()
for f in sorted(os.listdir(src)):
    if not f.endswith('.html'): continue
    s=open(f'{src}/{f}').read()
    m=re.match(r'<!--\s*title:(.*?)\|page:(.*?)\s*-->\n',s); title,page=m.group(1).strip(),m.group(2).strip(); s=s[m.end():]
    html=P('head').replace('{{title}}',title).replace('{{page}}',page)+P('header')+s+P('footer')
    open(f'{out}/{f}','w').write(html); print('built',f)
