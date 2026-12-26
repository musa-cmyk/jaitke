# Membuat gambar README dari ruang contoh (data karangan): python3 uji/gambar-readme.py (setelah tampilan berubah)
import subprocess,io,time,base64
from PIL import Image
from playwright.sync_api import sync_playwright
A='http://127.0.0.1:4174/jaitke/';OUT='docs/gambar'
subprocess.run(['node','node_modules/vite/bin/vite.js','build','--outDir','/tmp/jaitke-readme','--emptyOutDir'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
srv=subprocess.Popen(['node','node_modules/vite/bin/vite.js','preview','--outDir','/tmp/jaitke-readme','--port','4174','--host','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1.5)
def simpan(b,nama,q=84):Image.open(io.BytesIO(b)).save(f'{OUT}/{nama}.webp',quality=q,method=6)
url=lambda b,j='png':f'data:image/{j};base64,'+base64.b64encode(b).decode()
try:
  with sync_playwright() as p:
    b=p.chromium.launch();k=b.new_context(viewport={'width':360,'height':720},device_scale_factor=2,locale='id-ID',timezone_id='Asia/Jakarta',service_workers='block')
    k.route(lambda u:not u.startswith('http://127.0.0.1') and u.startswith('http'),lambda r:r.abort())
    h=k.new_page();layar={}
    def ambil(nama,alamat,tunggu,ke=None,pas=None):
        h.goto('about:blank');h.goto(A+alamat);h.wait_for_selector(tunggu);h.wait_for_selector('#pembuka',state='detached')
        h.add_style_tag(content='.pita-contoh,.contoh,.alat .angka{display:none!important}')
        if pas:pas()
        if ke:h.locator(ke).first.evaluate("e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-20)")
        h.wait_for_timeout(900);h.wait_for_function("[...document.images].filter(i=>i.getBoundingClientRect().top<innerHeight&&i.getBoundingClientRect().bottom>0&&i.getBoundingClientRect().left<innerWidth).every(i=>i.complete)");layar[nama]=h.screenshot()
    ambil('profil','kelola/?contoh=1#/profil','form')
    ambil('model','kelola/?contoh=1#/model','.baris')
    ambil('katalog','katalog/?t=contoh','.model img')
    ambil('uang','kelola/?contoh=1#/uang','.baris-uang')
    ambil('jasa','katalog/?t=contoh','.jasa','.jasa')
    ambil('ucapan','katalog/?t=contoh','.kata','.kata',lambda:h.click('text=Lihat semua (9)'))
    ambil('riwayat','kelola/?contoh=1#/riwayat','.lipat')
    ambil('rekap','kelola/?contoh=1#/rekap','.grafik')
    t=k.new_page();t.goto(A);t.wait_for_timeout(300)
    # bingkai: tepi abu-abu tengah supaya terlihat di tema terang dan gelap
    for n,g in layar.items():
        t.set_viewport_size({'width':388,'height':748});t.set_content(f'<body style="margin:0;background:transparent"><div style="margin:4px;width:360px;height:720px;border:10px solid #22305C;outline:2px solid #8A8FA3;border-radius:38px;overflow:hidden;box-sizing:content-box"><img src="{url(g)}" style="width:360px;display:block"></div>');t.wait_for_timeout(150);simpan(t.screenshot(omit_background=True),'layar-'+n)
    logo=url(open('public/jaitke-logo-gelap.svg','rb').read(),'svg+xml')
    huruf=t.context.new_page();huruf.set_viewport_size({'width':1280,'height':640});huruf.goto(A)
    hp=lambda n,x,y,r:f'<div style="position:absolute;left:{x}px;top:{y}px;width:270px;height:540px;border:9px solid #111A38;outline:2px solid #6E7BA6;border-radius:34px;overflow:hidden;transform:rotate({r}deg)"><img src="{url(layar[n])}" style="width:270px;display:block"></div>'
    huruf.evaluate("x=>{document.body.innerHTML=x;document.body.style.cssText='margin:0;padding:0;background:transparent'}",f'''<div style="position:relative;width:1280px;height:640px;background:#22305C;border-radius:28px;overflow:hidden;color:#FBF6EA"><div style="position:absolute;inset:18px;border:3px dashed #C8622D;border-radius:18px"></div><div style="position:absolute;left:84px;top:150px;width:520px"><img src="{logo}" style="height:120px;display:block;margin-left:-6px"><p style="font:700 40px/1.2 'Bricolage Grotesque';margin:36px 0 16px">Etalase dan catatan uang untuk penjahit</p><p style="font:400 24px/1.45 'Instrument Sans';margin:0;color:#D5DAEA">Pajang hasil jahitan, bagikan satu link, lanjut tanya jawab lewat WhatsApp.</p></div>{hp('uang',930,120,5)}{hp('katalog',680,64,-4)}</div>''')
    huruf.wait_for_timeout(500);simpan(huruf.screenshot(omit_background=True),'banner')
    for n,x,bg,w in[('tombol-buka','Buka aplikasi','#B4521F',250),('tombol-contoh','Lihat ruang contoh','#22305C',310)]:
        huruf.set_viewport_size({'width':w,'height':72});huruf.evaluate("x=>{document.body.innerHTML=x}",f'<div style="box-sizing:border-box;width:{w-4}px;height:68px;margin:2px;border-radius:16px;background:{bg};outline:2px solid #8A8FA3;color:#fff;display:grid;place-items:center;font:600 25px \'Instrument Sans\'">{x}</div>');huruf.wait_for_timeout(100);simpan(huruf.screenshot(omit_background=True),n,90)
    d=b.new_context(viewport={'width':1280,'height':800},device_scale_factor=1.25,locale='id-ID',service_workers='block').new_page();d.goto(A+'katalog/?t=contoh');d.wait_for_selector('.model img');d.add_style_tag(content='.contoh{display:none!important}');d.wait_for_timeout(900);simpan(d.screenshot(),'laptop-katalog')
finally:srv.terminate()
