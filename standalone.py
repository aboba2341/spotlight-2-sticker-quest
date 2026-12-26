"""Build the single-file game and (optionally) the GitHub Pages ZIP."""
import argparse
import base64
import html
import json
from pathlib import Path
import re
import zipfile

root = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument('output', type=Path, nargs='?', default=root.parent/'Sticker-Quest-Spotlight-2.html')
parser.add_argument('--zip', type=Path)
args = parser.parse_args()


def data_url(file):
    mime = {'.ttf':'font/ttf','.woff':'font/woff','.webp':'image/webp',
            '.mp3':'audio/mpeg','.svg':'image/svg+xml'}[file.suffix]
    return 'data:'+mime+';base64,'+base64.b64encode(file.read_bytes()).decode('ascii')


def content(filename):
    return (root/filename).read_text(encoding='utf-8')


def inline_css(match):
    css = re.sub(r'url\((assets/[^)]+)\)', lambda m: 'url('+data_url(root/m[1])+')',
                 content(match[1]))
    return '<style>'+css+'</style>'


assets = [f for f in (root/'assets').rglob('*') if f.is_file() and not f.name.startswith('.')]
media = {f.relative_to(root).as_posix(): data_url(f) for f in assets
         if f.parent.name in {'painted','words','voice','hi','letters','phonics','alphabet','family','classroom','studio'} or f.suffix=='.svg'}
source = content('index.html')
styles = r'<link rel="stylesheet" href="([\w.-]+\.css)(?:\?[^"]*)?">'
scripts = r'<script defer src="([\w.-]+\.js)(?:\?[^"]*)?"></script>'
files = re.findall(scripts,source)
result = re.sub(styles,inline_css,source.replace('assets/painted/star.webp',media['assets/painted/star.webp']))
result = re.sub(scripts,'',result)
credits = '<div hidden><pre>'+html.escape(content('assets/OFL.txt')+'\n'+content('assets/Fraunces-OFL.txt'))+'</pre></div>'
code = '<script>window.questMedia='+json.dumps(media)+'</script>'
code += ''.join('<script>'+content(f)+'</script>' for f in files)
args.output.write_text(result.replace('</body>',credits+code+'</body>'),encoding='utf-8')
print(args.output.name,args.output.stat().st_size)
if args.zip:
    with zipfile.ZipFile(args.zip, 'w', compression=zipfile.ZIP_DEFLATED) as z:
        for f in ['.nojekyll','index.html','README.md','standalone.py',*files,*re.findall(styles,source)]:
            z.write(root/f,f)
        for f in [*assets,*sorted((root/'tests').glob('*.*'))]:
            if f.is_file() and not f.name.startswith('.'):
                z.write(f,f.relative_to(root))

