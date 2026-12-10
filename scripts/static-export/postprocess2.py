"""Second pass on the static mirror: fix absolute asset paths in Next's page data, stop background
prefetches, make search work in the browser, and explain that the contact form cannot send from a preview."""
import glob, html, json, os, re, sys
root = sys.argv[1]
OLD = re.compile(r'<script>\(function\(\)\{var b=document\.createElement\("base"\).*?\}\)\(\);</script>', re.S)
SHIM = r'''<script>(function(){
var b=document.createElement("base");b.href=location.href.split("#")[0];document.head.prepend(b);
var R=document.currentScript.getAttribute("data-root");
var f=window.fetch;window.fetch=function(u){var s=String(u&&u.url||u);if(s.indexOf("_rsc=")>-1||s.indexOf("/api/")>-1)return new Promise(function(){});return f.apply(this,arguments)};
window.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;var h=a.getAttribute("href");if(/^(https?:|mailto:|tel:|#)/.test(h)||a.target)return;e.stopPropagation();},true);
window.addEventListener("submit",function(e){var t=e.target;e.preventDefault();e.stopPropagation();
 if(t.getAttribute("role")==="search"){var q=(t.querySelector("input")||{}).value||"";location.href=new URL(R+"search/index.html#"+encodeURIComponent(q.trim()),document.baseURI).href;return}
 if(!t.querySelector(".preview-note")){var p=document.createElement("p");p.className="preview-note";p.setAttribute("role","status");p.style.cssText="margin-top:12px;padding:12px 14px;border-radius:12px;background:#fff7ed;color:#7c2d12;font-size:14px";p.textContent="This is a preview copy, so messages cannot be sent from here. The form works on the live site.";t.appendChild(p)}},true);
})();</script>'''
pages, n = [], 0
for f in sorted(glob.glob(os.path.join(root, "**/*.html"), recursive=True)):
    rel = os.path.relpath(f, root)
    if rel.startswith("search/"): continue
    depth = rel.count("/")
    prefix = "../" * depth
    s = open(f, encoding="utf-8").read()
    s = OLD.sub("", s)
    s = s.replace("<head>", "<head>" + SHIM.replace("<script>", f'<script data-root="{prefix}">', 1), 1)
    s = s.replace('\\"/_next/', '\\"' + prefix + '_next/')   # stylesheet and font links inside Next's page data
    open(f, "w", encoding="utf-8").write(s); n += 1
    t = re.search(r"<title>(.*?)</title>", s, re.S)
    d = re.search(r'<meta name="description" content="([^"]*)"', s)
    if t and "noindex" not in s[:20000]:
        pages.append({"t": html.unescape(t.group(1)).replace(" | PKL Schedule", ""), "d": html.unescape(d.group(1)) if d else "", "u": rel})
json.dump(pages, open(os.path.join(root, "search-index.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print("pages", n, "indexed", len(pages))
