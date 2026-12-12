import os,re,sys,json,collections
from urllib.parse import urljoin
def norm(base,l):
    u=urljoin('https://x'+base,l)[len('https://x'):].split('#')[0].split('?')[0]
    if u.endswith('index.html'): u=u[:-10]
    return u
root=sys.argv[1]
sm=re.findall(r'<loc>https://pklschedule.org([^<]*)</loc>',open(os.path.join(root,'sitemap.xml')).read())
inbound=collections.defaultdict(set); outcount={}; body_in=collections.defaultdict(set)
for dp,_,fs in os.walk(root):
    if 'index.html' not in fs: continue
    page='/'+os.path.relpath(dp,root).replace('.','',1).strip('/')
    page=(page.rstrip('/')+'/') if page!='/' else '/'
    h=open(os.path.join(dp,'index.html'),encoding='utf-8').read()
    main=re.search(r'<main[\s\S]*?</main>',h); main=main.group(0) if main else h
    links={norm(page,l) for l in re.findall(r'href="([^"]*)"',h) if not l.startswith(('http','mailto','tel','data','\''))}; outcount[page]=len(links)
    for l in links: inbound[l].add(page)
    for l in {norm(page,l) for l in re.findall(r'href="([^"]*)"',main) if not l.startswith(('http','mailto','tel','data','\''))}: body_in[l].add(page)
res={'sitemap_urls':len(sm),'orphans_any':[u for u in sm if not (inbound[u]-{u})],
     'no_body_links':[u for u in sm if not (body_in[u]-{u})],
     'weak_body_1to2':[u for u in sm if 1<=len(body_in[u]-{u})<=2],
     'median_inbound_body':sorted(len(body_in[u]-{u}) for u in sm)[len(sm)//2],
     'by_section':{}}
sec=collections.defaultdict(list)
for u in sm: sec['/'+u.strip('/').split('/')[0]].append(len(body_in[u]-{u}))
res['by_section']={k:{'pages':len(v),'min':min(v),'median':sorted(v)[len(v)//2]} for k,v in sec.items()}
print(json.dumps(res,indent=1)[:4000])
json.dump(res,open(sys.argv[2],'w'),indent=1)
