"""Slaže sve u jedan HTML: običan skript bez modula i importmapa, radi i na starijim mobitelima."""
import subprocess,re
a=open('app.js').read(); L=a.split('\n'); n=max(i for i,l in enumerate(L) if l.startswith('import '))+1
t='\n'.join(L[n:]); x="await (await fetch('geo.json')).json()"; assert t.count(x)==1
t=t.replace(x,'window.GEO_PODACI')
open('_app.js','w').write('\n'.join(L[:n])+"\n(async () => {\n"+t+"\n})().catch(e => window.__pad(e));\n")
r=subprocess.run(['npx','esbuild','_app.js','--bundle','--format=iife','--minify','--target=es2020','--legal-comments=none','--charset=utf8'],capture_output=True,text=True)
if r.returncode: print(r.stderr[-1500:]); raise SystemExit(1)
js=r.stdout.replace('</script','<\\/script')
h=open('index.html').read(); h=re.sub(r'<script type="importmap">.*?</script>\n','',h,flags=re.S)
# light-dark() -> obične varijable
m=re.search(r':root\{color-scheme:light dark;(.*?)\}',h); v=m.group(1); sv=re.sub(r'light-dark\((#\w+),(#\w+)\)',r'\1',v); ta=re.sub(r'light-dark\((#\w+),(#\w+)\)',r'\2',v)
h=h.replace(m.group(0),':root{color-scheme:light;'+sv+'}@media(prefers-color-scheme:dark){:root:not([data-theme=light]){color-scheme:dark;'+ta+'}}:root[data-theme=dark]{'+ta+'}',1); assert 'light-dark' not in h
h=h.replace('.stage{height:66svh;','.stage{height:66vh;height:66svh;')
p='<div class="load" id="load">Učitavam 3D model…</div>'; assert p in h
h=h.replace(p,'<div class="load" id="load"><div>Učitavam 3D model…<br><small style="font-weight:400">Ako se ne pojavi za nekoliko sekundi, otvori stranicu u Safariju ili Chromeu.</small></div></div>')
g=open('geo.json').read().replace('</','<\\/')
pad="window.__pad=function(e){var l=document.getElementById('load');if(l)l.textContent='3D prikaz se ne može pokrenuti na ovom uređaju. Otvori stranicu u Safariju ili Chromeu, ili na računalu. ('+(e&&e.message||e)+')'};window.addEventListener('error',function(e){if(e.message)window.__pad(e.message)});"
a1='<script src="ponuda.js"></script>'; a2='<script type="module" src="app.js"></script>'; assert a1 in h and a2 in h
h=h.replace(a1,'<script>'+pad+'\n'+open('ponuda.js').read()+'\nwindow.GEO_PODACI='+g+';window.PONUDA=PONUDA;</script>').replace(a2,'<script>'+js+'</script>')
open('van/Pineta i Maslina 3D model.html','w').write(h); open('van/index.html','w').write(h); print(len(h)//1024,'KB','type="module"' in h)
