"""Build the standalone race. Only Python's standard library is needed."""
from pathlib import Path
from base64 import b64encode
import re, shutil, sys
hosted = "--hosted" in sys.argv
root = Path(__file__).resolve().parent
src = root / 'src'
dest = root / 'dist'
dest.mkdir(exist_ok=True)
html = (src / 'index.html').read_text('utf8')
# A media-free source checkout can still build the game. The private media
# pack optionally supplies a replacement theme, retaining the previous loop.
theme = src / 'assets' / 'intro-theme.mp3'
if theme.is_file():
    html = html.replace('src="assets/main-track.mp3"', 'src="assets/intro-theme.mp3"')
    html = html.replace('<audio id="mainTrack"', '<audio id="classicTrack" loop preload="none" src="assets/main-track.mp3"></audio>\n<audio id="mainTrack"')
html = html.replace('<link rel="stylesheet" href="style.css">','<style>\n'+(src/'style.css').read_text('utf8')+'\n</style>')
html = re.sub(r'<script src="(\w+.js)"></script>',lambda m: '<script>\n'+(src/m[1]).read_text('utf8')+'\n</script>',html)
for file in sorted((src/'assets').iterdir()):
    if file.suffix=='.txt':
        html=html.replace('</body>', '<!-- '+file.name+'\n'+file.read_text().replace('--','- -')+' -->\n</body>')
        continue
    mime={'.mp4':'video/mp4','.mp3':'audio/mpeg','.webp':'image/webp','.woff':'font/woff'}[file.suffix]
    ref='assets/'+file.name
    assert ref in html,ref
    if hosted and file.suffix in ('.mp3','.mp4') and file.name!=('intro-theme.mp3' if theme.is_file() else 'main-track.mp3'):
        music = dest / ('video' if file.suffix=='.mp4' else 'music')
        music.mkdir(exist_ok=True)
        shutil.copyfile(file, music / file.name)
        html=html.replace(ref,music.name+'/'+file.name)
        continue
    html=html.replace(ref,'data:'+mime+';base64,'+b64encode(file.read_bytes()).decode('ascii'))
# The public source branch excludes the private soundtrack and credits.
# Resolve only absent media externally, leaving graphics validation intact.
html = re.sub(r'assets/([\w-]+\.mp3)', r'music/\1', html)
html = html.replace('assets/night-league.mp4', 'video/night-league.mp4')
assert 'assets/' not in html and '<script src=' not in html and '<iframe' not in html
(dest/'index.html').write_text(html,'utf8')
print('Hosted build' if hosted else 'Standalone build',len(html),'characters')

