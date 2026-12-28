from playwright.sync_api import sync_playwright
import os,http.server,threading
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as a:
 b=a.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':390,'height':780});p.set_default_timeout(90000)
 err=[];p.on('pageerror',lambda e:err.append(str(e)));p.on('console',lambda m:err.append(m.text[:500]) if m.type=='error' else None)
 p.add_init_script("localStorage.setItem('gb.reality22.graphics','Baixo')")
 p.goto('http://127.0.0.1:'+str(srv.server_port)+'/?qa=1');p.wait_for_function('!!window.realityQA',timeout=90000)
 p.evaluate("Array.from(document.querySelectorAll('#choices button')).find(b=>b.textContent.startsWith('Explorar')).click()")
 p.evaluate('realityQA.look(0,9,4,0)')
 p.wait_for_timeout(4000);print('mobile',p.evaluate('realityQA.info()'),flush=True)
 # menu -> construction -> zone; test actual road tool on empty plot using pointer at projected central map
 p.evaluate("Array.from(document.querySelectorAll('footer button')).find(b=>b.textContent.includes('Vias')).click()")
 p.evaluate("Array.from(document.querySelectorAll('#panel button.tile')).find(b=>b.textContent.includes('Terra')).click()")
 # Center of camera is clear on tile (0,9), south of existing road at (0,8).
 p.mouse.click(195,390)
 if p.locator('#accept').is_visible():
  p.locator('#accept').evaluate('b=>b.click()')
  print('construction accepted',flush=True)
 else: print('construction selection unavailable',flush=True)
 p.wait_for_timeout(4000)
 state=p.evaluate("JSON.parse(localStorage.getItem(realityQA.info().storage))")
 print('saved',state['name'],state['day'],state['map'].get('0,9'),flush=True)
 assert state['map'].get('0,9')=='Terra' or '0,9' in state.get('roadworks',{}),state['map'].get('0,9')
 p.screenshot(path='/tmp/realitycaps/mobile.jpg')
 p.context.set_offline(True);p.reload();p.wait_for_function('!!window.realityQA',timeout=90000)
 p.evaluate("Array.from(document.querySelectorAll('#choices button')).find(b=>b.textContent.startsWith('Continuar')).click()")
 p.evaluate("Array.from(document.querySelectorAll('#choices button')).find(b=>b.textContent.startsWith('Vila do Horizonte')).click()")
 print('offline resume',p.evaluate('realityQA.info()'),flush=True)
 assert not err,err
