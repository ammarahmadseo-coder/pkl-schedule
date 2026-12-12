import json,os,re,sys,collections
from bs4 import BeautifulSoup
root=sys.argv[1]
REQ={'Article':['headline','image','datePublished','dateModified','author','publisher'],
     'NewsArticle':['headline','image','datePublished','dateModified','author','publisher'],
     'SportsEvent':['name','startDate','location','eventStatus','sport'],
     'BreadcrumbList':['itemListElement'],'FAQPage':['mainEntity'],
     'SportsTeam':['name','sport','url'],'Person':['name'],
     'Organization':['name','url','logo'],'WebSite':['name','url'],'WebPage':['url','name']}
issues=collections.Counter(); ex={}; counts=collections.Counter(); ids=set(); refs=[]; checked=0
ev_status=collections.Counter(); comp=collections.Counter()
def walk(n,page):
    if isinstance(n,list):
        for x in n: walk(x,page)
        return
    if not isinstance(n,dict): return
    if '@id' in n and len(n)>1: ids.add(n['@id'])
    if '@id' in n and len(n)==1: refs.append((n['@id'],page))
    t=n.get('@type')
    if set(n.keys())<= {'@type','name'}: 
        if t: counts[t+' (name-only reference)']+=1
        return
    for tt in ([t] if isinstance(t,str) else (t or [])):
        counts[tt]+=1
        for r in REQ.get(tt,[]):
            if r not in n or n[r] in ('',None,[]):
                k=f'{tt} missing {r}'; issues[k]+=1; ex.setdefault(k,page)
        if tt=='SportsEvent':
            ev_status[n.get('eventStatus')]+=1
            if not (n.get('homeTeam') and n.get('awayTeam')) and not n.get('competitor'): issues['SportsEvent no teams']+=1
        if tt=='BreadcrumbList':
            pos=[i.get('position') for i in n.get('itemListElement',[])]
            if pos!=list(range(1,len(pos)+1)): issues['Breadcrumb bad positions']+=1; ex.setdefault('Breadcrumb bad positions',page)
        if tt=='FAQPage':
            for q in n.get('mainEntity',[]):
                if not q.get('acceptedAnswer',{}).get('text'): issues['FAQ empty answer']+=1
        if tt in('Article','NewsArticle'):
            a=n.get('author'); a=a[0] if isinstance(a,list) else a
            if not (isinstance(a,dict) and (a.get('name') or a.get('@id'))): issues[f'{tt} author no name']+=1
            if 'inLanguage' not in n: issues[f'{tt} no inLanguage']+=1
    for v in n.values(): walk(v,page)
faq_vis_mismatch=0
for dp,_,fs in os.walk(root):
    for f in fs:
        if not f.endswith('.html'): continue
        page=os.path.relpath(os.path.join(dp,f),root); html=open(os.path.join(dp,f),encoding='utf-8').read()
        s=BeautifulSoup(html,'lxml'); checked+=1
        for sc in s.find_all('script',type='application/ld+json'):
            d=json.loads(sc.string); walk(d,page)
            # FAQ visible check
            txt=s.get_text(' ')
            for node in (d.get('@graph',[d]) if isinstance(d,dict) else d):
                if isinstance(node,dict) and node.get('@type')=='FAQPage':
                    for q in node['mainEntity']:
                        if q['name'][:40] not in txt: faq_vis_mismatch+=1; ex.setdefault('faq not visible',page)
unres=[(r,p) for r,p in refs if r not in ids and not r.startswith('https://pklschedule.org/#')]
out={'pages_checked':checked,'type_counts':dict(counts),'issues':dict(issues),'examples':ex,'faq_questions_not_visible':faq_vis_mismatch,
     'unresolved_id_refs':len(unres),'unresolved_examples':unres[:5],'sportsevent_status':dict(ev_status)}
print(json.dumps(out,indent=1,ensure_ascii=False))
