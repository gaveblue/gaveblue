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
 p.wait_for_selector('#install');shot('start11')
 def choose(t):p.locator('button:visible').filter(has_text=t).first.evaluate('b=>b.click()')
 for t in ['Novo jogo','Modo Progresso','Normal','Do zero','Criar mundo','Construir']:choose(t)
 def visit(t):p.locator('#panel [aria-label="'+t+'"]').click()
 for i,n in enumerate(['Indústrias','Processamento','Serraria','Voltar']):
  shot('cat'+str(i));visit(n)
 visit('Serraria')
 p.locator('.place').click()
 assert 'Serraria' in p.locator('#tip').text_content()
 choose('Construir')
 for w,h in [(320,640),(844,390),(1360,768)]:
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(300)
  print(w,p.locator('#panel').evaluate('b=>[b.clientWidth,b.scrollWidth,b.clientHeight,b.scrollHeight,b.getBoundingClientRect().right]'))
  assert p.locator('#panel').evaluate('b=>b.clientHeight>200 && b.scrollHeight<=b.clientHeight && b.scrollWidth<=b.clientWidth')
  shot('cat'+str(w))
