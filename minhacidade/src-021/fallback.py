from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as a:
 b=a.chromium.launch(executable_path=os.getenv("CHROMIUM","/tmp/chromium"),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page();p.goto(Path('MinhaCidade.html').absolute().as_uri());assert 'WebGL' in p.locator('#info').inner_text()
 assert p.get_by_text('Tentar novamente').is_visible()
 print('Fallback OK')
