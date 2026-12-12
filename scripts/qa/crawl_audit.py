"""Fetch every sitemap URL from the local server, save HTML, run claude-seo page_checks.py
(file mode) on each, and collect our own site-wide checks. Usage: crawl_audit.py OUTDIR"""
import sys, os, json, re, subprocess, urllib.request, html, hashlib, collections
OUT=sys.argv[1]; os.makedirs(OUT+'/html',exist_ok=True)
BASE=os.environ.get('BASE','http://localhost:3200'); PUB='https://pklschedule.org'
FW=os.environ.get('CLAUDE_SEO_PAGE_CHECKS','')  # path to claude-seo scripts/page_checks.py (optional)
PY=os.environ.get('SEO_PYTHON',sys.executable)
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
sm=op.open(BASE+'/sitemap.xml').read().decode()
urls=[u.replace(PUB,'') for u in re.findall(r'<loc>([^<]+)</loc>',sm) if u.startswith(PUB) and '/images/' not in u]
urls=list(dict.fromkeys(urls))
rows=[]; sev=collections.Counter(); fid=collections.Counter()
for p in urls:
    try:
        r=op.open(BASE+p); code=r.status; body=r.read().decode('utf-8','replace')
    except urllib.error.HTTPError as e: code=e.code; body=''
    fn=OUT+'/html/'+(hashlib.md5(p.encode()).hexdigest())+'.html'; open(fn,'w').write(body)
    g=lambda rx: (re.search(rx,body,re.S) or [None,None])[1]
    title=html.unescape(g(r'<title>(.*?)</title>') or '')
    desc=html.unescape(g(r'<meta name="description" content="([^"]*)"') or '')
    canon=g(r'<link rel="canonical" href="([^"]*)"')
    robots=g(r'<meta name="robots" content="([^"]*)"') or ''
    ogimg=g(r'<meta property="og:image" content="([^"]*)"')
    lang=g(r'<html[^>]*lang="([^"]*)"')
    h1=len(re.findall(r'<h1[\s>]',body))
    imgs=re.findall(r'<img\b[^>]*>',body)
    noalt=sum(1 for i in imgs if ' alt=' not in i)
    nodim=sum(1 for i in imgs if ' width=' not in i or ' height=' not in i)
    lds=re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>',body,re.S); ldbad=0; types=set()
    for l in lds:
        try:
            d=json.loads(l); items=d.get('@graph',[d]) if isinstance(d,dict) else d
            for it in items: types.add(str(it.get('@type')))
        except Exception: ldbad+=1
    hre=re.findall(r'<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"',body)
    fj={'findings':[],'summary':{}}
    if FW:
        fw=subprocess.run([PY,FW,'--file',fn,'--base-url',PUB+p],capture_output=True,text=True)
        try: fj=json.loads(fw.stdout)
        except Exception: pass
    for f in fj.get('findings',[]): sev[f['severity']]+=1; fid[f['id']]+=1
    rows.append(dict(path=p,status=code,title=title,title_len=len(title),desc=desc,desc_len=len(desc),canonical=canon,canonical_ok=(canon==PUB+p),robots=robots,og_image=ogimg,lang=lang,h1=h1,imgs=len(imgs),img_no_alt=noalt,img_no_dims=nodim,jsonld=len(lds),jsonld_invalid=ldbad,types=sorted(types),hreflang=hre,fw_summary=fj.get('summary',{}),fw_findings=[f['id'] for f in fj.get('findings',[])]))
dup=lambda k: {v:c for v,c in collections.Counter(r[k] for r in rows).items() if c>1}
summary=dict(pages=len(rows),non200=[r['path'] for r in rows if r['status']!=200],dup_titles=dup('title'),dup_desc=dup('desc'),
  canonical_mismatch=[r['path'] for r in rows if not r['canonical_ok']],h1_not_1=[r['path'] for r in rows if r['h1']!=1],
  img_no_alt=sum(r['img_no_alt'] for r in rows),img_no_dims=sum(r['img_no_dims'] for r in rows),jsonld_invalid=sum(r['jsonld_invalid'] for r in rows),
  og_default=[r['path'] for r in rows if r['og_image'] and r['og_image'].endswith('default.jpg')],
  og_missing=[r['path'] for r in rows if not r['og_image']], hindi=[r['path'] for r in rows if r['lang']=='hi'],
  framework_severity=dict(sev),framework_findings=dict(fid.most_common()))
json.dump(rows,open(OUT+'/pages.json','w'),ensure_ascii=False,indent=1)
json.dump(summary,open(OUT+'/summary.json','w'),ensure_ascii=False,indent=1)
print(json.dumps({k:(v if not isinstance(v,list) or len(v)<15 else f'{len(v)} items') for k,v in summary.items()},ensure_ascii=False,indent=1))
