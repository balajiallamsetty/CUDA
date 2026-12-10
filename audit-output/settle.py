from playwright.sync_api import sync_playwright
import json,pathlib
out=pathlib.Path("audit-output/evidence")
allpages=json.loads((out/"pages.json").read_text())+json.loads((out/"more.json").read_text())
with sync_playwright() as w:
 b=w.chromium.launch(channel="chrome");p=b.new_page(viewport={"width":375,"height":812});p.set_default_timeout(12000)
 p.route("**/*",lambda r:r.continue_() if r.request.method in ["GET","HEAD","OPTIONS"] else r.abort())
 res={}
 for path in dict.fromkeys([x["path"] for x in allpages if not x.get("h")]+["/","/contact","/login"]):
  try:
   r=p.goto("https://cudasolutions.org"+path,wait_until="domcontentloaded");p.locator("h1").first.wait_for()
   res[path]={"title":p.title(),"h":p.locator("h1").all_inner_texts(),"status":r.status,"body":p.locator("body").inner_text()[:2800]}
   if path=="/":
    t=p.get_by_role("button",name="Open menu");t.click();p.wait_for_timeout(300);p.keyboard.press("Escape");p.wait_for_timeout(500);res[path]["escape"]=p.locator("button[aria-expanded]").first.get_attribute("aria-expanded")
   if path=="/contact":
    p.reload(wait_until="domcontentloaded");p.locator("h1").wait_for();res[path]["refresh"]=p.locator("h1").inner_text();p.go_back(wait_until="domcontentloaded");p.wait_for_timeout(600);res[path]["back"]=p.url
  except Exception as e:res[path]={"error":str(e)[:200]}
  (out/"settled.json").write_text(json.dumps(res),encoding="utf8")
