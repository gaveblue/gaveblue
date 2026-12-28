import subprocess
from pathlib import Path
modules=Path('node_modules') if Path('node_modules').exists() else Path('../node_modules')
subprocess.run([str(modules/'.bin/esbuild'),'main.js','--bundle','--minify','--outfile=app.js'],check=True)
open('MinhaCidade.html','w').write(open('template.html').read()+'<script>'+open('app.js').read()+'</script><!--'+open(modules/'three/LICENSE').read()+'\nModels CC0 https://github.com/KenneyNL/Starter-Kit-City-Builder -->')
