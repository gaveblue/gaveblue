import os
open('debug.js','w').write(open('main.js').read()+'\n'+open('probe.js').read())
exec(open('build.py').read().replace('main.js','debug.js').replace('MinhaCidade.html','qa.html'))
from playwright.sync_api import sync_playwright
import http.server,threading,os,shutil,tempfile
root=tempfile.mkdtemp()
for n in ['sw.js','city-192.png','city-512.png','manifest.webmanifest','qa.html']:shutil.copy(n if os.path.exists(n) else '../'+n,root+'/'+('index.html' if n.endswith('html') else n))
os.chdir(root)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as a:
 b=a.chromium.launch(executable_path=os.getenv("CHROMIUM","/tmp/chromium"),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 errors=[];p=b.new_page(viewport={'width':390,'height':780});p.set_default_timeout(35000);p.on('console',lambda m:print(m.text[:450]) if m.type=='error' else None);p.on('pageerror',lambda e:errors.append(str(e)));p.goto('http://127.0.0.1:'+str(server.server_port)+'/')
 def tap(t):p.locator('button:visible').filter(has_text=t).first.click()
 def shot(name):p.screenshot(path='/tmp/'+name+'.jpg')
 p.wait_for_selector('#install');shot('start11')
 results=[p.evaluate(f'probe({v})') for v in [1,2,4]]
 print(results)
 assert all(v['valid'] and v['min']>=0 and v['samples']==results[0]['samples'] and v['samples'][-1][2]>=20 for v in results)
 print('underserved',p.evaluate('probe(1,false)'))
 assert p.evaluate('panels()')[0]
 f=p.evaluate('freight()');print('freight',f)
 assert f['valid'] and f['seen'] and f['traffic']['flow'] and f['fees']['Pedágio']==f['traffic']['gross']
 p.wait_for_timeout(400);shot('market21')
 t=p.evaluate('soak()');print(t)
 assert t['village'][1]>t['village'][0] and t['village'][-1]==0 and t['dense'][-1]
 assert not errors,errors
