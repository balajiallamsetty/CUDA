from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
import json,pathlib
out=pathlib.Path("audit-output/evidence")
base="https://cudasolutions.org"
with sync_playwright() as w:
 b=w.chromium.launch(channel="chrome",headless=True)
 p=b.new_page(viewport={"width":1440,"height":900})
 p.set_default_timeout(9000)
 p.route("**/*",lambda r:r.continue_() if r.request.method in ["GET","HEAD","OPTIONS"] else r.abort())
 queue=["/"]; rows=[]; errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)[:180]))
 for path in queue:
  try:
   r=p.goto(base+path,wait_until="domcontentloaded");p.wait_for_timeout(750)
   d=p.evaluate("""() => ({title:document.title,h:[...document.querySelectorAll('h1')].map(x=>x.innerText),links:[...new Set([...document.links].map(x=>x.href))],body:document.body.innerText.slice(0,7000),forms:document.forms.length,canonical:document.querySelector('link[rel=canonical]')?.href,desc:document.querySelector('meta[name=description]')?.content,images:[...document.images].map(i=>[i.alt,i.complete&&i.naturalWidth===0]),resources:performance.getEntriesByType('resource').map(x=>({url:x.name.split('?')[0],bytes:x.transferSize})),timing:performance.getEntriesByType('navigation').map(x=>[x.responseStart-x.requestStart,x.loadEventEnd]),paint:performance.getEntriesByType('paint').map(x=>[x.name,x.startTime])})""")
   d.update(path=path,status=r.status,headers=r.headers);rows.append(d)
   for link in d["links"]:
    u=urlsplit(link)
    if u.netloc=="cudasolutions.org" and u.path not in queue and not u.path.startswith(("/admin","/dashboard","/api","/assets")) and "." not in u.path and u.path:queue.append(u.path)
   if path in ["/","/services","/contact","/portfolio"]:p.screenshot(path=str(out/(path.strip("/") or "home"))+".png")
  except Exception as e:rows.append(dict(path=path,error=str(e)[:220]))
  (out/"pages.json").write_text(json.dumps(rows,indent=1),encoding="utf8")
  if len(rows)>=120:break
 matrix=[]
 for width in [320,375,425,768,1024,1280,1440,1920,2560]:
  p.set_viewport_size({"width":width,"height":820})
  for path in ["/","/services","/contact"]:
   p.goto(base+path,wait_until="domcontentloaded");p.wait_for_timeout(300)
   matrix.append([width,path,p.evaluate("document.documentElement.scrollWidth"),p.locator("h1").count()])
   if width==375 and path=="/":p.screenshot(path=str(out/"mobile.png"))
 (out/"widths.json").write_text(json.dumps(matrix))
 for path in ["/robots.txt","/sitemap.xml","/cuda-audit-missing-page"]:
  r=p.goto(base+path);p.wait_for_timeout(350);print(path,r.status,p.locator("body").inner_text()[:450])
 print("pages",len(rows),"errors",errors[:5])
