"""python3 tools/captures.py : refait assets/img/ecran-carte.png et og.png après un changement d'exemple (demande playwright et pillow). À lancer après node tools/build.mjs."""
import os,threading,functools,http.server
from playwright.sync_api import sync_playwright
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=srv.serve_forever,daemon=True).start();B=f'http://127.0.0.1:{srv.server_port}/'
code=open(R+'/assets/img/exemple-lien.txt').read().strip()
OG='''<div style="position:fixed;inset:0;z-index:9999;background:#ffe02e;color:#3a1136;overflow:hidden"><div style="position:absolute;left:64px;top:54px;width:600px"><p style="font:400 34px/1 'Lilita One';margin:0 0 34px">Carte Allergènes</p><p style="font:400 82px/1.02 'Lilita One';margin:0;letter-spacing:-.01em">Vos allergènes affichés, plat par plat</p><p style="font:600 28px/1.35 Gabarito;margin:26px 0 0">Tableau, étiquettes, chevalets et QR code.</p></div><div style="position:absolute;right:-60px;top:62px;width:540px;transform:rotate(3deg);box-shadow:0 0 0 4px #3a1136,14px 14px 0 #3a1136;background:#fff"><img src="assets/img/doc-tableau.svg" style="display:block;width:100%"></div><div style="position:absolute;left:0;right:0;bottom:0;height:116px;background:#3a1136;display:flex;gap:14px;align-items:center;justify-content:center" id="r"></div></div>'''
with sync_playwright() as p:
    b=p.chromium.launch();t=b.new_page(viewport=dict(width=390,height=715),device_scale_factor=1.6,reduced_motion='reduce',locale='fr-FR');t.goto(B+'carte.html#'+code);t.wait_for_timeout(500)
    t.evaluate("document.querySelectorAll('.c-al')[6].click();document.querySelectorAll('.c-al')[7].click();window.scrollTo(0,0)");t.add_style_tag(content='.c-filtre h2{margin-bottom:10px}');t.wait_for_timeout(400);t.screenshot(path=R+'/assets/img/ecran-carte.png')
    o=b.new_page(viewport=dict(width=1200,height=630));o.goto(B+'index.html')
    o.evaluate("h=>{document.body.insertAdjacentHTML('beforeend',h);for(let i=0;i<14;i++)document.getElementById('r').insertAdjacentHTML('beforeend','<span style=\"width:68px;height:68px;padding:11px;box-sizing:border-box;border-radius:50%;background:#fff;color:#3a1136;display:block\">'+PICTOS.svg(i)+'</span>')}",OG);o.wait_for_timeout(700);o.screenshot(path=R+'/og.png');b.close()
for f,c in (('assets/img/ecran-carte.png',96),('og.png',128)):
    q=R+'/'+f;Image.open(q).convert('RGB').quantize(c,dither=0).save(q,optimize=True);print(f,os.path.getsize(q)//1024,'Ko')
