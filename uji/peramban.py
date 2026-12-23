# Uji alur lengkap di peramban: python3 uji/peramban.py (butuh playwright, pillow, dan hasil "npm run build")
import subprocess,re,io,os,sys,urllib.request,time
from PIL import Image
from playwright.sync_api import sync_playwright
S='http://127.0.0.1:8124';A='http://127.0.0.1:4173/jaitke/';KODE='AKfycb'+'x'*40;OUT=os.environ.get('GAMBAR','/tmp/jaitke-uji');os.makedirs(OUT,exist_ok=True)
get=lambda p:urllib.request.urlopen(S+p).read().decode()
def foto(warna,ukuran=(4000,3000),putar=None):
    im=Image.new('RGB',ukuran,warna);im.paste((250,240,220),(ukuran[0]//3,ukuran[1]//4,ukuran[0]*2//3,ukuran[1]*3//4));e=Image.Exif()
    if putar:e[0x0112]=putar
    e[0x8825]={1:'S',2:(7.0,24.0,0.0),3:'E',4:(110.0,40.0,0.0)};b=io.BytesIO();im.save(b,'JPEG',exif=e);return b.getvalue()
p1=subprocess.Popen(['node','uji/server-tiruan.mjs'],stdout=subprocess.PIPE);p1.stdout.readline()
p2=subprocess.Popen(['node','node_modules/vite/bin/vite.js','preview','--port','4173','--host','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(2);galat=[];mati=set();unggah=[]
def pasang(k):
    def skrip(r):
        q=r.request
        if 'putus' in mati:return r.abort()
        if q.method=='POST' and 'foto.unggah' in (q.post_data or '')[:40]:unggah.append(q.post_data)
        u=S+'/exec'+(('?'+q.url.split('?')[1]) if '?' in q.url else '')
        x=urllib.request.urlopen(urllib.request.Request(u,data=q.post_data.encode() if q.method=='POST' else None,method=q.method));r.fulfill(body=x.read(),headers={'access-control-allow-origin':'*','content-type':'application/json'})
    def gambar(r):
        if 'drive' in mati:return r.abort()
        i=re.search(r'(berkas\d+)',r.request.url)[1]
        try:r.fulfill(body=urllib.request.urlopen(f'{S}/foto?id={i}').read(),headers={'content-type':'image/jpeg'})
        except Exception:r.fulfill(status=403)
    k.route(re.compile('script.google.com'),skrip);k.route(re.compile('googleusercontent|drive.google'),gambar);k.route(re.compile('raw.githubusercontent'),lambda r:r.fulfill(body=open('meta/info.json').read(),headers={'access-control-allow-origin':'*'}))
def tunggu(h,syarat):
    # Bukan wait_for_function, karena pengaman halaman (CSP) menolak eval.
    for _ in range(120):
        if h.evaluate(syarat):return
        h.wait_for_timeout(100)
    raise TimeoutError(syarat)
def cek(n,b):
    print(('LOLOS ' if b else 'GAGAL ')+n)
    if not b:galat.append(n)
try:
  with sync_playwright() as p:
    b=p.chromium.launch();k=b.new_context(viewport={'width':360,'height':780},device_scale_factor=2,locale='id-ID');pasang(k);k.grant_permissions(['clipboard-read','clipboard-write'])
    h=k.new_page();h.set_default_timeout(12000);h.on('pageerror',lambda e:galat.append('JS '+str(e)));h.on('console',lambda m:galat.append('KONSOL '+m.text) if m.type=='error' and 'Content Security' in m.text else None)
    jepret=lambda n,f=False:h.screenshot(path=f'{OUT}/{n}.png',full_page=f)
    lebar=lambda n:cek(f'{n}: tidak melebar ke samping',h.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    h.goto(A);jepret('beranda',True);lebar('beranda');h.goto(A+'panduan/');h.click('text=Salin kode skrip');cek('kode skrip tersalin utuh',h.evaluate('navigator.clipboard.readText()').strip()==open('apps-script/Kode.gs').read().strip());jepret('panduan',True);lebar('panduan')
    h.goto(A+'kelola/');h.fill('input','https://contoh.com/exec');h.click('text=Lanjut');cek('alamat asing ditolak','Alamat belum benar' in h.inner_text('.pesan-galat'));jepret('alamat')
    h.fill('input',f'https://script.google.com/macros/s/{KODE}/exec');h.click('text=Lanjut');h.wait_for_selector('text=Kode pemasangan');s=h.locator('input');s.nth(0).fill(get('/kode'));s.nth(1).fill('rahasia-123');s.nth(2).fill('rahasia-123');jepret('pasang');h.click('button:text-is("Pasang")')
    h.wait_for_selector('text=Kenalkan usaha Anda');h.get_by_label('Nama usaha').fill('Jahit Bu Siti');cek('nama aplikasi mengikuti nama usaha',h.get_by_label('Nama aplikasi Anda').input_value()=='Jahit Bu Siti')
    h.get_by_label('Nomor WhatsApp').fill('0812');h.click('text=Simpan profil');cek('WA salah ditolak, isian tetap','belum benar' in h.inner_text('.pesan-galat') and h.get_by_label('Nama usaha').input_value()=='Jahit Bu Siti')
    h.get_by_label('Nomor WhatsApp').fill('0812-3456-7890');h.get_by_label('Daerah').fill('Desa Contoh');h.get_by_label('Perkiraan').fill('7');jepret('profil',True);lebar('profil');h.click('text=Simpan profil');h.wait_for_selector('text=Belum ada model')
    h.click('text=Tambah model');h.set_input_files('input[type=file]',[{'name':'a.jpg','mimeType':'image/jpeg','buffer':foto((34,48,92),putar=6)},{'name':'b.jpg','mimeType':'image/jpeg','buffer':foto((200,97,43))}]);h.wait_for_selector('.foto-form>div:nth-child(2) img');h.wait_for_selector('.foto-form>div:nth-child(1) img')
    tunggu(h,"document.querySelectorAll('.foto-form>div').length==2");NAMA='<img src=x onerror=alert(1)> Gamis';h.get_by_label('Nama model').fill(NAMA);h.get_by_label('Ongkos').fill('150000');cek('ongkos diberi titik',h.get_by_label('Ongkos').input_value()=='150.000')
    h.click('text=Terbitkan');cek('pertanyaan wajah wajib','wajah' in h.inner_text('.pesan-galat'));h.get_by_label('Ada, dan orangnya').check();jepret('model-baru',True);lebar('model baru')
    mati.add('putus');h.click('text=Terbitkan');h.wait_for_selector('text=Tidak bisa terhubung');cek('gagal kirim: isian tetap',h.get_by_label('Nama model').input_value()==NAMA);mati.clear()
    get('/tunda?ms=250');h.locator('button:text-is("Terbitkan")').evaluate('b=>{b.click();b.click();b.click()}');cek('tombol terkunci saat mengirim',h.locator('form button:disabled').count()>=2);h.wait_for_selector('.cap.terbit');get('/tunda?ms=0')
    cek('ditekan berkali-kali: satu model, dua foto',get('/isi')=='{"model":1,"foto":2}')
    import json,base64
    d=[json.loads(u)['data'] for u in unggah];im=Image.open(io.BytesIO(base64.b64decode(d[-2]['besar'])));cek('foto diputar tegak dan dikecilkan 960x1280',im.size==(960,1280));cek('data lokasi hilang',not im.getexif());cek('foto kecil 480',max(Image.open(io.BytesIO(base64.b64decode(d[-1]['kecil']))).size)==480)
    h.wait_for_timeout(400);jepret('daftar-model');lebar('daftar model');h.click('text=Atur');jepret('atur-model');h.click('dialog >> text="Bagikan"');h.wait_for_selector('text=Simpan foto');h.keyboard.press('Escape')
    # pelanggan: peramban lain tanpa masuk
    k2=b.new_context(viewport={'width':360,'height':780},device_scale_factor=2);pasang(k2);c=k2.new_page();c.set_default_timeout(12000);c.on('pageerror',lambda e:galat.append('JS '+str(e)));c.on('dialog',lambda x:galat.append('XSS'))
    c.goto(A+'katalog/?t='+KODE);c.wait_for_selector('.model');cek('judul memakai nama penjahit',c.inner_text('h1')=='Jahit Bu Siti');cek('nama asli tetap ada','Dibuat dengan Jaitke · by musa-cmyk' in c.inner_text('footer'));cek('HTML tampil sebagai teks',c.inner_text('.model h3')==NAMA)
    tunggu(c,"document.querySelector('.model img').naturalWidth>50");c.click('.model');u=c.get_attribute('dialog a.tombol','href');cek('link WA benar',u.startswith('https://wa.me/6281234567890?text=') and 'Gamis' in u);c.keyboard.press('Escape');c.wait_for_timeout(200);cek('alamat bersih setelah ditutup','#' not in c.url)
    c.goto(A+'katalog/?t='+KODE+'#m='+json.loads(urllib.request.urlopen(S+'/exec?aksi=katalog').read())['data']['model'][0]['id']);c.wait_for_selector('dialog[open]');cek('link model langsung terbuka',True)
    k3=b.new_context();pasang(k3);mati.add('drive');e=k3.new_page();e.goto(A+'katalog/?t='+KODE);tunggu(e,"document.querySelector('.model img')?.src.startsWith('data:image/jpeg')&&document.querySelector('.model img').naturalWidth>50");cek('Drive gagal: foto lewat skrip',True);mati.clear()
    mati.add('putus');c.reload();c.wait_for_selector('.model');cek('saat putus, katalog terakhir tetap tampil',True);mati.clear()
    c.goto(A+'katalog/?t=https://jahat.id');cek('link rusak dijelaskan','belum benar' in c.inner_text('h2'))
    # nama tampilan, tarik, keluar
    h.click('nav >> text=Profil');h.get_by_label('Nama aplikasi Anda').fill('');cek('pratinjau kembali ke Jaitke',h.inner_text('.pratinjau-nama span')=='Jaitke');h.get_by_label('Nama aplikasi Anda').fill('Siti Modiste');h.click('text=Simpan profil');h.wait_for_selector('h1:text("Siti Modiste")');cek('didukung Jaitke tetap ada','didukung Jaitke' in h.inner_text('header'))
    c.goto(A+'katalog/?t='+KODE);c.wait_for_selector('h1:text("Siti Modiste")');cek('katalog ikut berganti nama',True)
    h.click('nav >> text=Model');h.click('text=Atur');h.click('text=Tarik dari katalog');h.wait_for_selector('.cap.draf');c.reload();c.wait_for_selector('text=Belum ada model');cek('model ditarik hilang dari katalog',True)
    h.click('.lonceng');h.wait_for_selector('text=Selamat datang di Jaitke');h.keyboard.press('Escape');cek('lonceng dibaca',h.locator('.badge').is_hidden());h.click('nav >> text=Lainnya');h.wait_for_selector('.tentang');cek('Tentang memuat Jaitke dan pembuat','Dibuat oleh musa-cmyk · Ruang Digital' in h.inner_text('main'));jepret('lainnya',True)
    h.click('text=Keluar dari perangkat ini');h.wait_for_selector('h1:text("Masuk")');h.fill('input','salah-sekali');h.click('button:text-is("Masuk")');h.wait_for_selector('text=Kata sandi salah');h.fill('input','rahasia-123');h.click('button:text-is("Masuk")');h.wait_for_selector('.baris');cek('masuk lagi berhasil',True)
    c.goto(A+'katalog/?t=contoh');c.wait_for_selector('.model');c.wait_for_timeout(300);c.screenshot(path=f'{OUT}/contoh.png',full_page=True);c.click('.model');c.wait_for_timeout(300);c.screenshot(path=f'{OUT}/contoh-detail.png')
    c.set_viewport_size({'width':1280,'height':860});c.goto(A+'katalog/?t=contoh');c.wait_for_timeout(300);c.screenshot(path=f'{OUT}/contoh-desktop.png');c.goto(A);c.wait_for_timeout(300);c.screenshot(path=f'{OUT}/beranda-desktop.png');c.set_viewport_size({'width':1200,'height':630});c.screenshot(path=f'{OUT}/og.png')
    b.close()
finally:p1.kill();p2.terminate()
print('SEMUA LOLOS' if not galat else f'{len(galat)} MASALAH: {galat}');sys.exit(bool(galat))
