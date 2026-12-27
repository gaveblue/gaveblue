from playwright.sync_api import sync_playwright
import http.server,threading,os,shutil,tempfile
root=tempfile.mkdtemp()
for n in ['sw.js','city-192.png','city-512.png','manifest.webmanifest','MinhaCidade.html']:shutil.copy(n if os.path.exists(n) else '../'+n,root+'/'+('index.html' if n.endswith('html') else n))
os.chdir(root)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as a:
 b=a.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':390,'height':780});p.set_default_timeout(19000);p.on('pageerror',lambda e:print('ERROR',e));p.goto('http://127.0.0.1:'+str(server.server_port)+'/')
 def tap(t):p.locator('button:visible').filter(has_text=t).first.click()
 def shot(name):p.screenshot(path='/tmp/'+name+'.jpg')
 errors=[];p.on('console',lambda m: errors.append(m.text[:200]) if m.type=='error' else None);p.on('pageerror',lambda e: errors.append(str(e)))
 p.wait_for_selector('#install');shot('start11')
 def choose(t):p.locator('button:visible').filter(has_text=t).first.evaluate('b=>b.click()')
 for t in ['Novo jogo','Modo Progresso','Normal','Do zero','Criar mundo','Construir']:choose(t)
 p.locator('#panel .circle').first.click()
 for i in range(4):
  p.wait_for_timeout(350);shot('street'+str(i))
  p.locator('#light').evaluate('el=>el.click()')
 choose('Vias')
 assert 'Luzes' not in p.locator('#panel').inner_text()
 p.evaluate('navigator.serviceWorker.ready.then(()=>true)');p.context.set_offline(True);p.reload();p.wait_for_selector('#install');print('offline OK')
 assert not errors,errors
