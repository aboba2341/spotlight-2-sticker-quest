"""Make one self-contained playable HTML from this game's source, no build tools."""
import base64
import html
import json
from pathlib import Path
import re
root=Path(__file__).resolve().parent
output=root.parent/'Sticker-Quest-Spotlight-2.html'
def data_url(file):
    mime={'.ttf':'font/ttf','.woff':'font/woff','.webp':'image/webp','.mp3':'audio/mpeg','.svg':'image/svg+xml'}[file.suffix]
    return 'data:'+mime+';base64,'+base64.b64encode(file.read_bytes()).decode('ascii')
def content(filename):
    return (root/filename).read_text(encoding='utf-8')
def inline_css(match):
    return 'url('+data_url(root/match.group(1))+')'
media={f.relative_to(root).as_posix():data_url(f) for f in (root/'assets').rglob('*') if f.is_file() and (f.parent.name in {'cards','words'} or f.suffix=='.svg')}
css=re.sub(r'url\((assets/[^)]+)\)',inline_css,content('game.css'))
result=content('index.html').replace('assets/star.svg',media['assets/star.svg'])
result=result.replace('<link rel="stylesheet" href="game.css">','<style>'+css+'</style>')
result=re.sub(r'<script defer [^>]+></script>','',result)
code=content('game.js').replace('assets/star.svg',media['assets/star.svg'])
for folder,ext in [('cards/','.webp'),('','.svg')]:
    raw="assets/"+folder+"'+slug(word)+'"+ext
    assert raw in code
    code=code.replace(raw,"'+media['assets/"+folder+"'+slug(word)+'"+ext+"']+'")
code=code.replace("new Audio('assets/words/'+slug(text.toLowerCase())+'.mp3')","new Audio(media['assets/words/'+slug(text.toLowerCase())+'.mp3'])")
credits='<div hidden><pre>'+html.escape(content('assets/OFL.txt')+'\n'+content('assets/Fraunces-OFL.txt'))+'</pre></div>'
scripts='<script>const media='+json.dumps(media)+';</script><script>'+content('course.js')+'</script><script>'+code+'</script>'
result=result.replace('</body>',credits+scripts+'</body>')
output.write_text(result,encoding='utf-8')
print(output.name,output.stat().st_size)

