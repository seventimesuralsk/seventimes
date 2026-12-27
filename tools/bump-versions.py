# Обновить ?v=<md5[:8]> у всех assets/*.js|css во всех HTML и sw.js (кэш браузера и Service Worker).
# python3 tools/bump-versions.py
import re,hashlib,glob,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),".."))
# Главная (RU, KK): core.css лежит прямо в странице — первый экран рисуется без ожидания второго файла;
# картинка первого баннера берётся из кадра и грузится сразу. Править стили — только в assets/core.css.
css=re.sub(r"/\*[\s\S]*?\*/","",open("assets/core.css",encoding="utf8").read())
css=re.sub(r"\s*\n\s*","\n",css).strip()
assert "</style" not in css and "url(" not in css.replace("url(data:","").replace('url("data:',""),"в core.css появился путь к файлу — для kk/ его надо чинить"
for f in ("index.html","kk/index.html"):
    s=open(f,encoding="utf8").read()
    s2,n=re.subn(r'<style id="coreCss">[\s\S]*?</style>',lambda m:'<style id="coreCss">'+css+"</style>",s);assert n==1,f
    m=re.search(r'promo-card"[^>]*?background-image: url\(&quot;([^&]+)&quot;',s2)
    if m: s2=re.sub(r'(id="promoPre" href=")[^"]*',lambda k:k.group(1)+m.group(1),s2)
    if s2!=s: open(f,"w",encoding="utf8").write(s2)
files=[f for f in glob.glob("**/*.html",recursive=True) if not f.startswith("_src")]+["sw.js"]
for f in files:
    s=open(f,encoding="utf8").read();kk=f.startswith("kk/")
    def rep(m):
        p=m.group(1)
        for root in (["kk"] if kk else [])+["."]:
            q=os.path.normpath(os.path.join(root,p.lstrip("./")))
            if os.path.exists(q): return p+"?v="+hashlib.md5(open(q,"rb").read()).hexdigest()[:8]
        return m.group(0)
    s2=re.sub(r'((?:\.\./)*(?:\./)?assets/[\w.-]+\.(?:js|css))\?v=[0-9a-f]+',rep,s)
    if s2!=s: open(f,"w",encoding="utf8").write(s2)
h=hashlib.md5(b"".join(open(x,"rb").read() for x in sorted(glob.glob("assets/*")+glob.glob("kk/assets/*")))).hexdigest()[:8]
s=open("sw.js",encoding="utf8").read();s=re.sub(r'seventimes-app-[0-9a-f]{8}','seventimes-app-'+h,s);open("sw.js","w",encoding="utf8").write(s)
print("versions bumped, APP_CACHE",h)
# Версия сборки для «живого» обновления открытых страниц: assets + HTML (без самой метки) → version.json и <meta name="st-b"> на каждой странице
pages=[f for f in glob.glob("**/*.html",recursive=True) if not f.startswith("_src")]
META=re.compile(r'\s*<meta name="st-b" content="[0-9a-f]*"\s*/?>')
hb=hashlib.md5()
for x in sorted(glob.glob("assets/*")+glob.glob("kk/assets/*")): hb.update(open(x,"rb").read())
for f in sorted(pages): hb.update(META.sub("",open(f,encoding="utf8").read()).encode())
B=hb.hexdigest()[:10]
for f in pages:
    s=open(f,encoding="utf8").read()
    if not re.search(r'<meta charset=[^>]*>',s,re.I): continue
    s2=META.sub("",s)
    s2=re.sub(r'(<meta charset=[^>]*>)',lambda m:m.group(1)+'<meta name="st-b" content="'+B+'"/>',s2,count=1,flags=re.I)
    if s2!=s: open(f,"w",encoding="utf8").write(s2)
open("version.json","w",encoding="utf8").write('{"b":"'+B+'"}\n')
print("build",B)

