from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET,json,time
from pathlib import Path
out=Path("audit-output/evidence");base="https://cudasolutions.org";rows=json.loads((out/"pages.json").read_text())
with sync_playwright() as w:
 b=w.chromium.launch(channel="chrome");p=b.new_page(viewport={"width":1440,"height":900});p.set_default_timeout(20000)
 p.route("**/*",lambda r:r.continue_() if r.request.method in ["GET","HEAD","OPTIONS"] else r.abort())
 urls=[urlsplit(e.text).path for e in ET.fromstring(p.request.get(base+"/sitemap.xml").body()).iter("{*}loc")]
 paths=list(dict.fromkeys(["/services","/forgot-password"]+[x for x in urls if x not in {r["path"] for r in rows}]))
 more=[]; requests=[]
 p.on("response",lambda r:requests.append([r.request.resource_type,r.url.split("?")[0],r.status]))
 for path in paths:
  p.goto(base+path,wait_until="domcontentloaded");p.wait_for_timeout(600)
  if path=="/services":
   try:p.get_by_text("Loading services…",exact=True).wait_for(state="hidden",timeout=35000)
   except:pass
  v=p.evaluate("""()=>({body:document.body.innerText.slice(0,4000),h:[...document.querySelectorAll('h1')].map(x=>x.innerText),links:[...document.links].map(x=>x.href),title:document.title})""")
  more.append(dict(path=path,**v))
  for link in v["links"]:
   u=urlsplit(link)
   if u.netloc=="cudasolutions.org" and u.path.startswith("/services/") and u.path not in paths and u.path not in [x["path"] for x in rows]:paths.append(u.path)
 (out/"more.json").write_text(json.dumps(more),encoding="utf8");(out/"requests.json").write_text(json.dumps(requests))
 perf=[]
 for width in [375,1440]:
  q=b.new_page(viewport={"width":width,"height":900})
  q.add_init_script("""window.audit={cls:0};new PerformanceObserver(l=>{for(const e of l.getEntries())window.audit.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.audit.cls+=e.value}).observe({type:'layout-shift',buffered:true})""")
  q.goto(base,wait_until="domcontentloaded");q.wait_for_timeout(5000)
  perf.append(q.evaluate("""()=>({width:innerWidth,...window.audit,fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,requests:performance.getEntriesByType('resource').length,bytes:performance.getEntriesByType('resource').reduce((s,e)=>s+e.transferSize,0),ttfb:performance.getEntriesByType('navigation')[0].responseStart,load:performance.getEntriesByType('navigation')[0].loadEventEnd})"""));q.close()
 (out/"perf.json").write_text(json.dumps(perf))
