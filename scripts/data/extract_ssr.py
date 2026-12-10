"""Extract window.<name> = {...} JSON blobs embedded in saved prokabaddi.com HTML pages.

Usage: python3 scripts/data/extract_ssr.py raw/standings.html raw/stats.html ...
Writes raw/<page>__<name>.json next to each input file."""
import re,json,sys,os
for f in sys.argv[1:]:
    h=open(f).read()
    for m in re.finditer(r'window\.(\w+)\s*=\s*', h):
        name=m.group(1); start=m.end()
        if h[start] not in '{[': continue
        try:
            obj,end=json.JSONDecoder().raw_decode(h,start)
        except Exception as e:
            print(f,name,'decode fail',e); continue
        out=f.replace('.html','')+'__'+name+'.json'
        json.dump(obj,open(out,'w'))
        print(f,name,len(json.dumps(obj)))
