"""Build the standalone race. Only Python's standard library is needed."""
from pathlib import Path
from base64 import b64encode
import re
root = Path(__file__).resolve().parent
src = root / 'src'
dest = root / 'dist'
dest.mkdir(exist_ok=True)
html = (src / 'index.html').read_text('utf8')
html = html.replace('<link rel="stylesheet" href="style.css">','<style>\n'+(src/'style.css').read_text('utf8')+'\n</style>')
html = re.sub(r'<script src="(\w+.js)"></script>',lambda m: '<script>\n'+(src/m[1]).read_text('utf8')+'\n</script>',html)
for file in sorted((src/'assets').iterdir()):
    if file.suffix=='.txt':
        html=html.replace('</body>', '<!-- '+file.name+'\n'+file.read_text().replace('--','- -')+' -->\n</body>')
        continue
    mime={'.webp':'image/webp','.woff':'font/woff'}[file.suffix]
    ref='assets/'+file.name
    assert ref in html,ref
    html=html.replace(ref,'data:'+mime+';base64,'+b64encode(file.read_bytes()).decode('ascii'))
assert 'assets/' not in html and '<script src=' not in html and '<iframe' not in html
(dest/'index.html').write_text(html,'utf8')
print('Standalone build',len(html),'characters')

