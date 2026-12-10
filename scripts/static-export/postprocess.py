"""Make the static mirror work from any sub-path, with no server."""
import glob, os, re, sys
root = sys.argv[1]
# 1. Webpack loads lazy chunks from an absolute "/_next/" path; derive it from the runtime script's own address instead.
for f in glob.glob(os.path.join(root, "_next/static/chunks/webpack-*.js")):
    s = open(f).read()
    assert 'r.p="/_next/"' in s
    s = s.replace('r.p="/_next/"', 'r.p=(document.querySelector(\'script[src*="/webpack-"]\')||{src:"/_next/static/chunks/x"}).src.replace(/static\\/chunks\\/[^/]*$/,"")')
    open(f, "w").write(s)
# 2. Every page: pin relative links to the page's own address, and let the browser follow internal links itself.
SHIM = ('<script>(function(){var b=document.createElement("base");b.href=location.href.split("#")[0];document.head.prepend(b);'
        'window.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;'
        'var h=a.getAttribute("href");if(/^(https?:|mailto:|tel:|#)/.test(h)||a.target)return;e.stopPropagation();},true);})();</script>')
n = 0
for f in glob.glob(os.path.join(root, "**/*.html"), recursive=True):
    s = open(f, encoding="utf-8").read()
    if SHIM in s: continue
    s, k = re.subn(r"<head>", "<head>" + SHIM, s, count=1)
    assert k == 1, f
    open(f, "w", encoding="utf-8").write(s); n += 1
print("pages patched", n)
