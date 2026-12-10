from playwright.sync_api import sync_playwright
import json
with sync_playwright() as w:
 b=w.chromium.launch(channel="chrome")
 p=b.new_page(viewport={"width":375,"height":812});p.set_default_timeout(15000)
 p.route("**/*",lambda r:r.continue_() if r.request.method in ["GET","HEAD","OPTIONS"] else r.abort())
 d={};base="https://cudasolutions.org"
 for path in ["/","/contact","/portfolio/smart-attendance-assistant","/talks","/services"]:
  p.goto(base+path,wait_until="domcontentloaded");p.wait_for_timeout(2500)
  row={"body":p.locator("main").inner_text()[:4200] if p.locator("main").count() else p.locator("body").inner_text()[:4200],"buttons":p.get_by_role("button").all_text_contents(),"desc":p.locator("meta[name=description]").get_attribute("content"),"schema":p.locator("script[type='application/ld+json']").count(),"og":p.locator("meta[property='og:title']").count()}
  if path=="/":
   p.keyboard.press("Tab");row["firstFocus"]=p.evaluate("document.activeElement.outerHTML.slice(0,400)")
   toggle=p.locator("button[aria-expanded]").first
   if toggle.count():
    toggle.click();row["menuOpened"]=toggle.get_attribute("aria-expanded");p.keyboard.press("Escape");row["menuAfterEsc"]=toggle.get_attribute("aria-expanded")
  if path=="/contact":
   row["fields"]=p.locator("form input,form textarea").evaluate_all("(a)=>a.map(x=>[x.name,x.required,x.labels?.[0]?.textContent,x.validity.valid])")
  d[path]=row
 for path in ["/robots.txt","/sitemap.xml","/cuda-audit-missing-page"]:
  r=p.goto(base+path,wait_until="domcontentloaded");p.wait_for_timeout(500);d[path]=[r.status,r.headers.get("content-type"),p.locator("body").inner_text()[:1100]]
 d["http"]=p.request.get("http://cudasolutions.org/",max_redirects=0).status
 open("audit-output/evidence/checks.json","w",encoding="utf8").write(json.dumps(d,indent=1))

