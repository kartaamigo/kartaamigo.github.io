"""Rebuild generated CSS/JS after editing portfolio source files (stdlib only)."""
from pathlib import Path
from urllib.parse import urlsplit
import os,re,json,hashlib

def build(base):
 base=Path(base).resolve();personal=base/'personal-portfolio-concept'
 manifest_file=personal/'bundle-sources.json'
 manifest=json.loads(manifest_file.read_text(encoding='utf-8')) if manifest_file.exists() else {}
 pages=[personal/'folders.html',personal/'folders-compact.html']
 if (base/'index.en.html').exists() and '<base ' in (base/'index.html').read_text(encoding='utf-8'):pages.extend([base/'index.html',base/'index.en.html'])
 for page in pages:
  if not page.exists():continue
  text=page.read_text(encoding='utf-8');key=page.relative_to(base).as_posix()
  effective=personal if '<base href="/personal-portfolio-concept/">' in text else page.parent
  def resolve(url):return (effective/urlsplit(url).path).resolve()
  styles=re.findall(r'<link\b[^>]*rel="stylesheet"[^>]*>',text)
  scripts=re.findall(r'<script\b[^>]*src="[^"]+"[^>]*defer[^>]*></script>',text)
  if key not in manifest:
   manifest[key]={'css':[resolve(re.search(r'href="([^"]+)"',tag).group(1)).relative_to(base).as_posix() for tag in styles], 'js':[resolve(re.search(r'src="([^"]+)"',tag).group(1)).relative_to(base).as_posix() for tag in scripts]}
  sources=manifest[key];css=[];js=[]
  for name in sources['css']:
   path=base/name;source=path.read_text(encoding='utf-8')
   def rewrite(match):
    raw=match.group(2).strip()
    if not raw or raw.startswith(('data:','http:','https:','/','#')):return match.group(0)
    parsed=urlsplit(raw);target=(path.parent/parsed.path).resolve()
    relative=os.path.relpath(target,personal).replace('\\','/')
    if parsed.query:relative+='?'+parsed.query
    if parsed.fragment:relative+='#'+parsed.fragment
    return 'url("'+relative+'")'
   source=re.sub(r'url\(\s*(["\x27]?)(.*?)\1\s*\)',rewrite,source)
   css.append('/* '+name+' */\n'+source)
  for name in sources['js']:js.append('/* '+name+' */\n'+(base/name).read_text(encoding='utf-8')+'\n;')
  # All four entry pages share the same source graph; keep the version stable until rebuilt.
  suffix='main' if page.name!='folders-compact.html' else 'compact'
  css_file=personal/f'portfolio-{suffix}-110.css';js_file=personal/f'portfolio-{suffix}-110.js'
  css_file.write_text('\n'.join(css),encoding='utf-8');js_file.write_text('\n'.join(js),encoding='utf-8')
  css_version=hashlib.sha256(css_file.read_bytes()).hexdigest()[:12]
  js_version=hashlib.sha256(js_file.read_bytes()).hexdigest()[:12]
  prefix='' if effective==personal else os.path.relpath(personal,effective).replace('\\','/')+'/'
  css_count=0
  def replace_css(match):
   nonlocal css_count
   css_count+=1
   return f'<link rel="stylesheet" href="{prefix}{css_file.name}?v={css_version}">' if css_count==1 else ''
  js_count=0
  def replace_js(match):
   nonlocal js_count
   js_count+=1
   return f'<script src="{prefix}{js_file.name}?v={js_version}" defer></script>' if js_count==1 else ''
  text=re.sub(r'<link\b[^>]*rel="stylesheet"[^>]*>',replace_css,text)
  text=re.sub(r'<script\b[^>]*src="[^"]+"[^>]*defer[^>]*></script>',replace_js,text)
  page.write_text(text,encoding='utf-8')
 manifest_file.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
 print(base.name,': bundled',len(manifest),'entry pages')

if __name__=='__main__':
 import sys
 build(sys.argv[1] if len(sys.argv)>1 else Path(__file__).parent)
