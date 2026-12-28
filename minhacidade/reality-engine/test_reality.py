from playwright.sync_api import sync_playwright
import http.server,threading,os,time,json
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(server.server_port)+'/?qa=1'
with sync_playwright() as a:
 b=a.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1024,'height':650});p.set_default_timeout(60000)
 errors=[];p.on('console',lambda m:errors.append(m.text[:1200]) if m.type=='error' else None);p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("localStorage.setItem('gb.reality22.graphics','Médio')");p.goto(url);p.wait_for_function('!!window.realityQA',timeout=90000)
 print('ready',p.evaluate('realityQA.info()'),flush=True)
 # Production sentinel must never be opened, overwritten, or deleted.
 p.evaluate("localStorage.setItem('gb.city.09.zero.production-test', JSON.stringify({name:'Production sentinel'}))")
 print('opening reference',flush=True)
 p.evaluate("Array.from(document.querySelectorAll('#choices button')).find(b=>b.textContent.startsWith('Explorar')).click()")
 print('opened',flush=True)
 p.evaluate('realityQA.pause()')
 for name,args in [('day',[3,1,5,0]),('housing',[3,6,5.3,1]),('lake',[1,10,7.2,0]),('night',[3,1,5,2])]:
  p.evaluate('a=>realityQA.look(...a)',args);p.wait_for_timeout(500)
  p.screenshot(path='/tmp/realitycaps/'+name+'.jpg',quality=94)
  print(name,p.evaluate('realityQA.info()'),flush=True)
 # measure steady rendering over a fixed interval. Software GPU only.
 for q in ['Baixo','Médio','Alto']:
  p.evaluate('q=>realityQA.quality(q)',q)
  p.wait_for_timeout(4500)
  print('benchmark',q,p.evaluate('realityQA.info()'),flush=True)
 print('errors',errors,flush=True)
 assert not errors,errors
 assert p.evaluate("JSON.parse(localStorage.getItem('gb.city.09.zero.production-test')).name")=='Production sentinel'
 assert p.evaluate("realityQA.info().storage.startsWith('gb.reality22.world.')")
 p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 p.context.set_offline(True)
 p.reload();p.wait_for_function('!!window.realityQA',timeout=90000)
 assert p.locator('#choices button').filter(has_text='Explorar bairro').count()==1
 print('offline and storage isolation OK',flush=True)
 b.close()
