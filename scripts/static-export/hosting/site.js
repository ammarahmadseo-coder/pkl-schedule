(function(){
var R=document.currentScript.getAttribute("data-root")||"/",t0=Date.now();
// Static hosting has no React Server Component payloads. Answer those requests at once,
// without a network call, with a non-RSC response: Next.js then uses normal page loads.
// Every other request is untouched.
var f=window.fetch;window.fetch=function(u){var s=String(u&&u.url||u);if(s.indexOf("_rsc=")>-1)return Promise.resolve(new Response("",{status:200,headers:{"Content-Type":"text/plain"}}));return f.apply(this,arguments)};
// The 404 and search pages are plain HTML without the React runtime: give their header
// buttons working fallbacks (search page, section pages, a simple mobile menu).
var NAV=__NAV__;
document.addEventListener("DOMContentLoaded",function(){if(self.__next_f)return;var h=document.querySelector("header");if(!h)return;
 h.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.getAttribute("aria-label")==="Search the site"){location.href=R+"search/";return}
  if(b.getAttribute("aria-haspopup")){var it=NAV.filter(function(n){return n[1]===b.textContent.trim()})[0];if(it)location.href=R+it[0].slice(1);return}
  if(b.getAttribute("aria-controls")==="mobile-nav"){var m=document.getElementById("mobile-nav");
   if(m){m.remove();b.setAttribute("aria-expanded","false");return}
   m=document.createElement("nav");m.id="mobile-nav";m.setAttribute("aria-label","Mobile");m.className="border-t border-white/10 bg-navy-900 xl:hidden";
   m.innerHTML='<ul class="container-x grid gap-1 py-3">'+NAV.map(function(n){return '<li><a class="block rounded-lg px-3 py-2.5 font-semibold text-slate-100 hover:bg-white/10" href="'+R+n[0].slice(1)+'">'+n[1]+'</a></li>'}).join("")+'</ul>';
   h.appendChild(m);b.setAttribute("aria-expanded","true")}});});
// Internal links load the next page directly.
window.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;var h=a.getAttribute("href");if(/^(https?:|mailto:|tel:|#)/.test(h)||a.target)return;e.stopPropagation();},true);
window.addEventListener("submit",function(e){var t=e.target;
 if(t.getAttribute("role")==="search"){e.preventDefault();e.stopPropagation();var q=(t.querySelector("input")||{}).value||"";location.href=new URL(R+"search/#"+encodeURIComponent(q.trim()),location.href).href;return}
 if(!t.querySelector('textarea[name="message"]'))return;
 e.preventDefault();e.stopPropagation();send(t)},true);
function send(t){var b=t.querySelector('button[type="submit"]'),st=t.querySelector(".form-status"),label=b.textContent;
 if(!st){st=document.createElement("p");st.className="form-status";st.setAttribute("role","alert");b.parentNode.insertBefore(st,b)}
 t.querySelectorAll(".field-err").forEach(function(x){x.remove()});t.querySelectorAll("[aria-invalid]").forEach(function(x){x.setAttribute("aria-invalid","false");x.classList.remove("border-rose-500")});
 st.textContent="";var fd=new FormData(t);fd.delete("started");fd.set("elapsed",String(Date.now()-t0));b.disabled=true;b.textContent="Sending…";
 fetch(R+"contact.php",{method:"POST",body:fd,headers:{Accept:"application/json"}}).then(function(r){return r.json()}).then(function(j){
  if(j.ok){var d=document.createElement("div");d.setAttribute("role","status");d.className="card border-l-4 border-l-emerald-500 p-6 font-semibold";d.textContent=j.message;t.replaceWith(d);return}
  st.className="form-status text-sm font-semibold text-rose-700";st.textContent=j.message||"Your message could not be sent. Please try again.";
  Object.keys(j.errors||{}).forEach(function(k){var i=t.querySelector('[name="'+k+'"]');if(!i)return;i.setAttribute("aria-invalid","true");i.classList.add("border-rose-500");var p=document.createElement("p");p.id=k+"-err";p.className="field-err mt-1 text-sm text-rose-700";p.textContent=j.errors[k];i.setAttribute("aria-describedby",p.id);i.after(p)});
 }).catch(function(){st.className="form-status text-sm font-semibold text-rose-700";st.textContent="Your message could not be sent. Check your connection and try again."})
 .then(function(){b.disabled=false;b.textContent=label})}
})();
