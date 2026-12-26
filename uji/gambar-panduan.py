# Membuat gambar panduan dari tampilan Jaitke yang sebenarnya: python3 uji/gambar-panduan.py (setelah tampilan berubah)
import subprocess,re,io,os,time,urllib.request,urllib.error
from PIL import Image
from playwright.sync_api import sync_playwright
S='http://127.0.0.1:8124';A='http://127.0.0.1:4173/jaitke/';OUT='public/panduan'
GSI="window.google={accounts:{oauth2:{initTokenClient:c=>({requestAccessToken(){setTimeout(()=>c.callback({access_token:'tanda-siti',expires_in:3599,scope:c.scope}),30)}})}}}"
env={**os.environ,'VITE_ID_KLIEN':'uji.apps.googleusercontent.com','VITE_KUNCI_API':'kunci-uji'}
subprocess.run(['node','node_modules/vite/bin/vite.js','build','--outDir','/tmp/jaitke-dist','--emptyOutDir'],env=env,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
p1=subprocess.Popen(['node','uji/server-tiruan.mjs'],stdout=subprocess.PIPE);p1.stdout.readline()
p2=subprocess.Popen(['node','node_modules/vite/bin/vite.js','preview','--outDir','/tmp/jaitke-dist','--port','4173','--host','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1.5)
def drive(r):
    q=r.request;h={x:v for x,v in q.headers.items() if x in('authorization','content-type')}
    try:x=urllib.request.urlopen(urllib.request.Request(S+q.url.split('googleapis.com')[1],data=q.post_data_buffer,method=q.method,headers=h));s=x.status
    except urllib.error.HTTPError as e:x=e;s=e.code
    r.fulfill(status=s,body=x.read(),headers={'access-control-allow-origin':'*','content-type':x.headers['content-type']})
def gambar(r):r.fulfill(body=urllib.request.urlopen(S+'/umum?id='+re.search(r'(berkas-tiruan-\d+)',r.request.url)[1]).read(),headers={'content-type':'image/jpeg'})
def potret(h,nama,sel,atas=None):
    '''Melingkari satu tombol, lalu memotong layar 360x480 di sekitarnya.'''
    h.wait_for_timeout(500);l=h.locator(sel).first;l.scroll_into_view_if_needed();h.evaluate("document.querySelectorAll('.kabar,.sorot').forEach(e=>e.remove())")
    b=l.bounding_box();y=min(max(0,b['y']+b['height']/2-240 if atas is None else atas),780-480)
    l.evaluate("(e,w)=>{const b=e.getBoundingClientRect(),s=document.createElement('div');s.className='sorot';s.style.cssText=`margin:0;position:fixed;z-index:99;pointer-events:none;left:${Math.max(4,b.left-7)}px;top:${b.top-7}px;width:${Math.min(b.width+14,352)}px;height:${b.height+14}px;border:4px solid #E4572E;border-radius:16px`;(e.closest('dialog')??document.body).append(s)}",None)
    im=Image.open(io.BytesIO(h.screenshot(clip={'x':0,'y':y,'width':360,'height':480})));im.convert('RGB').save(f'{OUT}/{nama}.webp',quality=82,method=6);h.evaluate("document.querySelectorAll('.sorot').forEach(e=>e.remove())")
try:
  with sync_playwright() as p:
    b=p.chromium.launch();k=b.new_context(viewport={'width':360,'height':780},device_scale_factor=2,locale='id-ID',service_workers='block')
    k.route(re.compile('www.googleapis.com'),drive);k.route(re.compile('googleusercontent|drive.google'),gambar);k.route(re.compile('accounts.google.com/gsi'),lambda r:r.fulfill(body=GSI,content_type='text/javascript'));k.route(re.compile('raw.githubusercontent'),lambda r:r.fulfill(body='{}',headers={'access-control-allow-origin':'*'}))
    h=k.new_page();h.goto(A+'katalog/?t=contoh');h.wait_for_selector('.model img')
    baju=[]
    for i in range(3):
        x=h.locator('.model img').nth(i).get_attribute('src');t=k.new_page();t.set_viewport_size({'width':480,'height':640});t.goto(x);baju.append(t.screenshot(type='jpeg',quality=92));t.close()
    h.goto(A+'kelola/');h.wait_for_selector('#pembuka',state='detached');h.wait_for_timeout(500);potret(h,'masuk','.tombol-google',0)
    h.click('.tombol-google');h.wait_for_selector('text=Kenalkan usaha Anda');h.get_by_label('Nama usaha').fill('Jahit Bu Siti');h.get_by_label('Daerah').fill('Desa Contoh');h.get_by_label('Nomor WhatsApp').fill('0812-0000-0000');h.evaluate('document.activeElement.blur();scrollTo(0,0)');potret(h,'profil','.isian>div:nth-child(1)',70)
    h.get_by_label('Perkiraan lama').fill('7');h.click('text=Simpan profil');h.wait_for_selector('text=Belum ada model')
    for i,(n,o) in enumerate([('Seragam batik kantor','110000'),('Kebaya kutubaru','200000'),('Gamis motif silang','150000')]):
        h.click('text=Tambah model');h.set_input_files('input[type=file]',[{'name':'a.jpg','mimeType':'image/jpeg','buffer':baju[2-i]}]);h.wait_for_selector('.foto-form>div img');h.get_by_label('Nama model').fill(n);h.get_by_label('Ongkos').fill(o);h.get_by_label('Tidak ada').check();h.evaluate('document.activeElement.blur()')
        if i==2:h.evaluate('scrollTo(0,0)');potret(h,'model','.foto-form',75);h.evaluate('scrollTo(0,document.body.scrollHeight)');potret(h,'terbit','button:text-is("Terbitkan")')
        h.click('text=Terbitkan');h.wait_for_selector('text=sudah tampil');h.wait_for_timeout(1200)
    potret(h,'bagikan','.bagi .tombol',0);link=h.get_attribute('text=Lihat','href')
    h.click('text=Atur >> nth=0');[h.click('[aria-label="Tambah pesanan"]') for _ in range(5)];potret(h,'pesanan','.pesanan');h.click('text=Simpan jumlah');h.wait_for_selector('text=Dipesan 5 kali')
    h.click('text=Jasa kecil')
    for n,o,t in [('Menambal bagian sobek','10000','Bisa ditunggu'),('Memotong celana','15000','Selesai di hari yang sama'),('Mengganti resleting','20000','')]:h.click('button:text-is("Tambah")');h.get_by_label('Nama jasa').fill(n);h.get_by_label('Ongkos (Rp)').fill(o);h.get_by_label('Keterangan').fill(t);h.click('text=Simpan dan tampilkan');h.wait_for_selector('dialog',state='detached')
    h.wait_for_timeout(3800);potret(h,'jasa','.judul .tombol',60)
    c=k.new_page();c.goto(A+'katalog/'+link[link.index('?'):]);c.wait_for_selector('.model');c.click('.model >> nth=0');c.wait_for_timeout(700);potret(c,'pelanggan','dialog a.tombol')
    h.click('nav >> text=Uang')
    for j,n,t in [('keluar','40000','Benang dan resleting'),('masuk','150000','Gamis Bu Ani'),('masuk','200000','Kebaya Bu Rina')]:h.click(f'button:text-is("Uang {j}")');h.get_by_label('Jumlah').fill(n);h.get_by_label('Keterangan').fill(t);h.click('dialog >> text=Simpan');h.wait_for_selector('dialog',state='detached')
    potret(h,'uang','.dua .tombol',60);b.close()
finally:p1.kill();p2.terminate()
