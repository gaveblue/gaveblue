from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,os
root=Path.cwd()
os.chdir(root)
Path('qa.js').write_text(Path('main.js').read_text()+'\n'+(root/'regression.js').read_text())
subprocess.run([str(next(p for p in [Path('node_modules/.bin/esbuild').absolute(),Path('../node_modules/.bin/esbuild')] if p.exists())),'qa.js','--bundle','--minify','--outfile=qa-build.js'],check=True)
Path('qa.html').write_text(Path('template.html').read_text()+'<script>'+Path('qa-build.js').read_text()+'</script>')
with sync_playwright() as a:
 b=a.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':390,'height':780})
 p.on('pageerror',lambda e:print('ERROR',e))
 import http.server,threading;server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=server.serve_forever,daemon=True).start();p.goto('http://127.0.0.1:'+str(server.server_port)+'/qa.html');p.wait_for_selector('#install',state='attached')
 r=p.evaluate('tripTest()');print(r);assert all(v['done'] and v['solved'] and v['max']<.09 and (v['stopped']>25 or k=='Civil') for k,v in r.items());assert r['Aterro']['removed']==1
 bus=p.evaluate('busTest()');print(bus);assert bus['returned'] and bus['max']<.09
 print(p.evaluate('testAir()'))
