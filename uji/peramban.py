# Uji alur lengkap di peramban dengan Google tiruan: python3 uji/peramban.py (butuh playwright dan pillow)
import subprocess,re,io,os,sys,json,urllib.request,urllib.error,time
from PIL import Image
from playwright.sync_api import sync_playwright
S='http://127.0.0.1:8124';A='http://127.0.0.1:4173/jaitke/';OUT=os.environ.get('GAMBAR','/tmp/jaitke-uji');os.makedirs(OUT,exist_ok=True)
get=lambda p:urllib.request.urlopen(S+p).read().decode()
isi=lambda a:json.loads(get('/isi?akun='+a))
def foto(warna,ukuran=(4000,3000),putar=None):
    im=Image.new('RGB',ukuran,warna);im.paste((250,240,220),(ukuran[0]//3,ukuran[1]//4,ukuran[0]*2//3,ukuran[1]*3//4));e=Image.Exif()
    if putar:e[0x0112]=putar
    e[0x8825]={1:'S',2:(7.0,24.0,0.0),3:'E',4:(110.0,40.0,0.0)};b=io.BytesIO();im.save(b,'JPEG',exif=e);return b.getvalue()
GSI="""window.google={accounts:{oauth2:{initTokenClient:c=>({requestAccessToken(){window.jumlahMasuk=(window.jumlahMasuk||0)+1;const a=localStorage.getItem('uji:akun');setTimeout(()=>{if(a==='tutup')return c.error_callback({type:'popup_closed'});if(a==='tolak')return c.callback({access_token:'x',scope:'',expires_in:3599});c.callback({access_token:'tanda-'+a,expires_in:3599,scope:c.scope})},30)}})}}}"""
env={**os.environ,'VITE_ID_KLIEN':'uji.apps.googleusercontent.com','VITE_KUNCI_API':'kunci-uji'}
subprocess.run(['node','node_modules/vite/bin/vite.js','build','--outDir','/tmp/jaitke-dist','--emptyOutDir'],env=env,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
p1=subprocess.Popen(['node','uji/server-tiruan.mjs'],stdout=subprocess.PIPE);p1.stdout.readline()
p2=subprocess.Popen(['node','node_modules/vite/bin/vite.js','preview','--outDir','/tmp/jaitke-dist','--port','4173','--host','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1.5);galat=[];mati=set();unggah=[]
def pasang(k):
    def drive(r):
        q=r.request
        if 'putus' in mati:return r.abort()
        h={x:v for x,v in q.headers.items() if x in('authorization','content-type')};d=q.post_data_buffer
        if d and b'image/jpeg' in d[:900]:unggah.append(d)
        try:x=urllib.request.urlopen(urllib.request.Request(S+q.url.split('googleapis.com')[1],data=d,method=q.method,headers=h));s=x.status
        except urllib.error.HTTPError as e:x=e;s=e.code
        r.fulfill(status=s,body=x.read(),headers={'access-control-allow-origin':'*','content-type':x.headers['content-type']})
    def gambar(r):
        if 'foto' in mati:return r.abort()
        try:r.fulfill(body=urllib.request.urlopen(S+'/umum?id='+re.search(r'(berkas-tiruan-\d+)',r.request.url)[1]).read(),headers={'content-type':'image/jpeg'})
        except Exception:r.fulfill(status=403)
    k.route(re.compile('www.googleapis.com'),drive);k.route(re.compile('googleusercontent|drive.google'),gambar);k.route(re.compile('accounts.google.com/gsi'),lambda r:r.fulfill(body=GSI,content_type='text/javascript'));k.route(re.compile('raw.githubusercontent'),lambda r:r.fulfill(body=open('meta/info.json').read(),headers={'access-control-allow-origin':'*'}))
def cek(n,b):
    print(('LOLOS ' if b else 'GAGAL ')+n)
    if not b:galat.append(n)
def tunggu(h,s):
    for _ in range(120):
        if h.evaluate(s):return
        h.wait_for_timeout(100)
    raise TimeoutError(s)
def halaman(k,akun=None):
    h=k.new_page();h.set_default_timeout(12000);h.on('pageerror',lambda e:galat.append('JS '+str(e)));h.on('console',lambda m:galat.append('CSP '+m.text) if 'Content Security' in m.text else None)
    if akun:h.goto(A);h.evaluate(f"localStorage.setItem('uji:akun','{akun}')")
    return h
def isi_model(h,nama,warna):
    h.click('text=Tambah model');h.set_input_files('input[type=file]',[{'name':'a.jpg','mimeType':'image/jpeg','buffer':foto(warna,putar=6)}]);h.wait_for_selector('.foto-form>div img');h.get_by_label('Nama model').fill(nama)
try:
  with sync_playwright() as p:
    b=p.chromium.launch();buat=lambda:b.new_context(viewport={'width':360,'height':780},device_scale_factor=2,locale='id-ID')
    k=buat();pasang(k);k.grant_permissions(['clipboard-read','clipboard-write']);h=halaman(k,'siti')
    jepret=lambda n,f=False:h.screenshot(path=f'{OUT}/{n}.png',full_page=f)
    lebar=lambda n:cek(f'{n}: tidak melebar ke samping',h.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    jepret('beranda',True);lebar('beranda');h.goto(A+'privasi/');h.wait_for_selector('h1');jepret('privasi',True);lebar('privasi')
    h.goto(A+'kelola/');h.wait_for_selector('#pembuka',state='detached');jepret('masuk');lebar('masuk');tunggu(h,'!!window.google')
    h.evaluate("localStorage.setItem('uji:akun','tutup')");h.click('.tombol-google');h.wait_for_selector('text=ditutup sebelum selesai');h.evaluate("localStorage.setItem('uji:akun','tolak')");h.click('.tombol-google');h.wait_for_selector('text=belum dicentang');cek('jendela ditutup atau izin tidak dicentang: dijelaskan',True)
    h.evaluate("localStorage.setItem('uji:akun','siti')");h.click('.tombol-google');h.wait_for_selector('text=Kenalkan usaha Anda');cek('sekali ketuk langsung ke isian usaha',True);cek('folder Drive dibuat otomatis',{'akar','pribadi','umum','data','katalog'}<={f['jenis'] for f in isi('siti')})
    h.get_by_label('Nama usaha').fill('Jahit Bu Siti');h.get_by_label('Nomor WhatsApp').fill('0812');h.click('text=Simpan profil');cek('WA salah ditolak, isian tetap','belum benar' in h.inner_text('.pesan-galat') and h.get_by_label('Nama usaha').input_value()=='Jahit Bu Siti')
    h.get_by_label('Nomor WhatsApp').fill('0812-3456-7890');h.get_by_label('Daerah').fill('Desa Contoh');h.click('text=Simpan profil');h.wait_for_selector('text=Belum ada model')
    NAMA='<img src=x onerror=alert(1)> Gamis';isi_model(h,NAMA,(34,48,92));h.get_by_label('Ongkos').fill('150000');h.click('text=Terbitkan');cek('pertanyaan wajah wajib','wajah' in h.inner_text('.pesan-galat'));h.get_by_label('Ada, dan orangnya').check();lebar('model baru')
    mati.add('putus');h.click('text=Terbitkan');h.wait_for_selector('text=Tidak bisa terhubung');cek('gagal kirim: isian tetap',h.get_by_label('Nama model').input_value()==NAMA);mati.clear()
    get('/habis');h.click('text=Terbitkan');h.wait_for_selector('text=Sambungkan dan lanjutkan');get('/pulih');get('/tunda?ms=120');h.click('text=Sambungkan dan lanjutkan');h.wait_for_selector('.cap.terbit',timeout=30000);get('/tunda?ms=0');cek('izin habis di tengah jalan: disambung lalu selesai sendiri',True)
    cek('tidak ada foto ganda',sum('f-' in f['nama'] for f in isi('siti'))==2)
    besar=[u for u in unggah if b'-besar.jpg' in u][-1];im=Image.open(io.BytesIO(besar[besar.index(b'\xff\xd8'):]));cek('foto tegak, 960x1280, tanpa lokasi',im.size==(960,1280) and not im.getexif())
    h.wait_for_timeout(400);jepret('daftar-model');lebar('daftar model');link=h.get_attribute('text=Lihat','href').split('?')[1];KAT=link[2:]
    # pelanggan tanpa akun
    k2=buat();pasang(k2);c=halaman(k2);c.on('dialog',lambda x:galat.append('XSS'));c.goto(A+'katalog/?t='+KAT);c.wait_for_selector('.model');cek('katalog terbuka tanpa akun, nama penjahit tampil',c.inner_text('h1')=='Jahit Bu Siti');cek('logo Jaitke tetap ada di bawah katalog',c.locator('footer img[alt=Jaitke]').is_visible() and 'by musa-cmyk' in c.inner_text('footer'));cek('HTML tampil sebagai teks',c.inner_text('.model h3')==NAMA)
    tunggu(c,"document.querySelector('.model img').naturalWidth>50");c.click('.model');u=c.get_attribute('dialog a.tombol','href');cek('link WA benar',u.startswith('https://wa.me/6281234567890?text=') and 'Gamis' in u)
    k3=buat();pasang(k3);mati.add('foto');e=halaman(k3);e.goto(A+'katalog/?t='+KAT);tunggu(e,"document.querySelector('.model img')?.naturalWidth>50");cek('jalur foto cadangan bekerja','googleapis.com' in e.evaluate("document.querySelector('.model img').src"));mati.clear()
    for t,s in [('berkas-tiruan-99999999','tidak ditemukan'),('https://jahat.id','belum benar'),([f['id'] for f in isi('siti') if f.get('jenis')=='data'][0],'tidak ditemukan')]:
        e.goto(A+'katalog/?t='+t);e.wait_for_selector('main h2');cek(f'link salah atau pribadi ditolak ({s})',s in e.inner_text('main'))
    # penjahit kedua di HP lain, menyimpan bersamaan
    k4=buat();pasang(k4);d=halaman(k4,'budi');d.goto(A+'kelola/');d.wait_for_selector('#pembuka',state='detached');tunggu(d,'!!window.google');d.click('.tombol-google');d.wait_for_selector('text=Kenalkan usaha Anda');d.get_by_label('Nama usaha').fill('Budi Tailor');d.get_by_label('Nomor WhatsApp').fill('081299998888');d.click('text=Simpan profil');d.wait_for_selector('text=Belum ada model')
    isi_model(d,'Jas Budi',(60,90,87));d.get_by_label('Tidak ada').check();isi_model(h,'Rok Siti',(200,97,43));h.get_by_label('Tidak ada').check();get('/tunda?ms=60')
    for x in (d,h):x.locator('button:text-is("Terbitkan")').evaluate('b=>{b.click();b.click()}')
    for x in (d,h):x.wait_for_selector('text=Model sudah tampil',timeout=30000)
    get('/tunda?ms=0');KB=d.get_attribute('text=Lihat','href').split('?t=')[1];daftar={}
    for n,t in (('siti',KAT),('budi',KB)):
        c.goto(A+'katalog/?t='+t);c.wait_for_selector('.model');tunggu(c,f"document.querySelectorAll('.model').length=={2 if n=='siti' else 1}");daftar[n]=(c.inner_text('h1'),sorted(c.locator('.model h3').all_inner_texts()))
    cek('dua penjahit menyimpan bersamaan: katalog tidak tercampur',daftar=={'siti':('Jahit Bu Siti',sorted([NAMA,'Rok Siti'])),'budi':('Budi Tailor',['Jas Budi'])})
    h.click('nav >> text=Profil');h.get_by_label('Nama aplikasi Anda').fill('Siti Modiste');h.click('text=Simpan profil');h.wait_for_selector('h1:text("Siti Modiste")');c.goto(A+'katalog/?t='+KB);c.wait_for_selector('.model');nb=c.inner_text('h1');c.goto(A+'katalog/?t='+KAT);c.wait_for_selector('h1:text("Siti Modiste")');cek('nama diganti satu penjahit, penjahit lain tidak berubah',nb=='Budi Tailor');d.reload();d.wait_for_selector('.baris');d.wait_for_selector('#pembuka',state='detached');cek('ruang Budi tetap milik Budi',d.inner_text('h1')=='Budi Tailor' and d.locator('.baris h3').all_inner_texts()==['Jas Budi'])
    # dimuat ulang: tetap tersambung, data terbaru diambil sendiri
    h.click('nav >> text=Model');jepret('kepala');cek('didukung + logo',h.locator('header img[alt=Jaitke]').is_visible());masuk=h.evaluate('window.jumlahMasuk');h.reload();cek('layar pembuka tampil',h.locator('#pembuka').is_visible());h.wait_for_timeout(700);jepret('pembuka');h.wait_for_selector('#pembuka',state='detached');cek('dimuat ulang: tidak ada tulisan belum tersambung','elum tersambung' not in h.inner_text('body'))
    h.click('text=Atur >> nth=0');h.click('text=Tarik dari katalog');h.wait_for_selector('.cap.draf');cek('dimuat ulang: menyimpan tanpa jendela Google',not h.evaluate('window.jumlahMasuk'))
    # Sampah: dihapus, dipulihkan, aplikasi ditutup, dibuka lagi
    TAMPIL="[...document.querySelectorAll('.baris img')].length>0&&[...document.querySelectorAll('.baris img')].every(i=>i.naturalWidth>50)"
    baris=lambda x,nama:x.locator('.baris',has_text=nama)
    baris(h,'Rok Siti').locator('text=Atur').click();h.click('text=Pindahkan ke Sampah');h.wait_for_selector('text=dipindahkan ke Sampah');h.click('[aria-label^="Sampah"]');h.wait_for_selector('.sisa');cek('Sampah: sisa hari dan tanggal terhapus tampil','Sisa 30 hari' in h.inner_text('.baris') and 'Terhapus permanen' in h.inner_text('.baris'));tunggu(h,TAMPIL);h.wait_for_timeout(3600);jepret('sampah');lebar('sampah')
    h.click('text=Atur');h.click('dialog >> text=Pulihkan');h.wait_for_selector('text=Sampah kosong');h.click('nav >> text=Model')
    n=halaman(k);n.goto(A+'kelola/');n.wait_for_selector('#pembuka',state='detached');tunggu(n,TAMPIL);cek('dibuka lagi setelah dipulihkan: foto draf tampil tanpa menyambung',not n.evaluate('window.jumlahMasuk') and n.locator('.muat-foto').count()==0)
    n.evaluate("new Promise(y=>{const r=indexedDB.open('jaitke-foto');r.onsuccess=()=>{const t=r.result.transaction('foto','readwrite');t.objectStore('foto').clear();t.oncomplete=()=>{r.result.close();y()}}})");n.reload();n.wait_for_selector('.muat-foto');n.wait_for_selector('#pembuka',state='detached');n.screenshot(path=OUT+'/muat-foto.png');tunggu(n,'!!window.google');mati.add('putus');n.click('text=Muat foto');n.wait_for_selector('.muat-foto .pesan-galat:visible');cek('gagal memuat: ikon tombol tetap ada',n.locator('.muat-foto button svg').count()==1);mati.clear();n.click('text=Muat foto');tunggu(n,TAMPIL);cek('salinan foto hilang: sekali ketuk foto kembali',n.locator('.muat-foto').count()==0);n.close()
    # pesanan
    baris(h,'Rok Siti').locator('text=Atur').click();h.click('text=Terbitkan');h.wait_for_selector('text=sudah tampil');baris(h,'Rok Siti').locator('text=Atur').click()
    for _ in range(4):h.click('[aria-label="Tambah pesanan"]')
    h.click('[aria-label="Kurangi pesanan"]');h.wait_for_timeout(300);jepret('pesanan');h.click('text=Simpan jumlah');h.wait_for_selector('text=Dipesan 3 kali');lebar('pesanan')
    c.goto(A+'katalog/?t='+KAT);c.wait_for_selector('text=Paling banyak dipesan · 3 kali');cek('pesanan tampil di katalog pelanggan',True)
    c.goto(A+'katalog/?t=contoh');c.wait_for_selector('.model');c.click('.urut >> text=Paling banyak dipesan');x=c.locator('.model h3').all_inner_texts();cek('katalog bisa diurutkan dari yang paling banyak dipesan',x[0]=='Seragam batik kantor');c.screenshot(path=OUT+'/katalog-laris.png');cek('katalog laris: tidak melebar',c.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    # dibuka di tab baru: tampil dari salinan, menyambung saat dibutuhkan
    n=halaman(k);n.goto(A+'kelola/');n.wait_for_selector('.baris');n.wait_for_selector('#pembuka',state='detached');cek('tab baru: langsung tampil tanpa peringatan','elum tersambung' not in n.inner_text('body'));tunggu(n,'!!window.google');n.click('nav >> text=Lainnya');n.click('text=Ambil data terbaru');n.wait_for_selector('text=Data sudah terbaru');cek('ikon tombol kembali setelah selesai',n.locator('button:has-text("Ambil data terbaru") svg').count()==1);cek('ambil data terbaru: satu jendela Google',n.evaluate('window.jumlahMasuk')==1);n.close()
    # bagikan
    h.evaluate("window.terkirim=null;navigator.share=async d=>{window.terkirim=d}");h.click('[aria-label="Bagikan aplikasi"]');h.wait_for_timeout(300);jepret('bagikan');h.click('text=Kirim link');t=h.evaluate('window.terkirim');cek('bagikan aplikasi: hanya alamat web',t['url']=='https://musa-cmyk.github.io/jaitke/' and 'siti' not in json.dumps(t).lower() and KAT not in json.dumps(t));h.click('text=Salin link');cek('salin link',h.evaluate('navigator.clipboard.readText()')=='https://musa-cmyk.github.io/jaitke/');h.keyboard.press('Escape')
    # uang
    h.click('nav >> text=Uang');h.wait_for_selector('text=Belum ada catatan bulan ini');lebar('uang kosong')
    h.click('button:text-is("Uang masuk")');h.click('dialog >> text=Simpan');cek('jumlah wajib diisi','Isi jumlah' in h.inner_text('dialog .pesan-galat'));h.get_by_label('Jumlah').fill('250000');h.get_by_label('Keterangan').fill('Gamis Bu Ani');jepret('uang-form');h.locator('dialog button:text-is("Simpan")').evaluate('b=>{b.click();b.click()}');h.wait_for_selector('.baris-uang')
    h.click('button:text-is("Uang keluar")');h.get_by_label('Jumlah').fill('40000');h.get_by_label('Keterangan').fill('Benang dan resleting');h.click('dialog >> text=Simpan');tunggu(h,"document.querySelectorAll('.baris-uang').length==2");cek('uang bersih = masuk - keluar, tanpa ganda',h.inner_text('.ringkas strong')=='Rp210.000');h.wait_for_timeout(300);jepret('uang',True);lebar('uang')
    h.click('.baris-uang >> text=Benang');h.click('text=Hapus catatan');h.wait_for_selector('.dihapus');cek('dihapus: tidak dihitung',h.inner_text('.ringkas strong')=='Rp250.000');h.click('.dihapus summary');h.click('.dihapus .baris-uang');h.click('dialog >> text=Pulihkan');tunggu(h,"document.querySelector('.ringkas strong').textContent=='Rp210.000'");cek('dipulihkan: dihitung lagi',True)
    h.click('[aria-label="Bulan sebelumnya"]');h.wait_for_selector('text=Tidak ada catatan di bulan ini');h.click('[aria-label="Bulan berikutnya"]');cek('pindah bulan',h.locator('.baris-uang').count()==2 and h.locator('[aria-label="Bulan berikutnya"]').is_disabled())
    d.click('nav >> text=Uang');cek('uang Budi tidak tercampur',d.locator('.baris-uang').count()==0);h.reload();h.wait_for_selector('.baris-uang');h.wait_for_selector('#pembuka',state='detached');cek('dibuka lagi: catatan uang langsung tampil',h.locator('.baris-uang').count()==2);h.click('nav >> text=Model')
    # grafik dengan data beberapa bulan
    h.click('nav >> text=Uang');h.evaluate('''()=>{const d=JSON.parse(localStorage.getItem('jaitke:ruang'));const kini=new Date();[[5,300],[4,-120],[3,450],[2,380],[1,160]].forEach(([m,j],i)=>{const t=new Date(kini.getFullYear(),kini.getMonth()-m,1);const s=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-01';d.uang.push({id:'contoh-uji-'+i,jenis:j<0?'keluar':'masuk',jumlah:Math.abs(j)*1000,ket:'',tanggal:s,dihapus:false,dibuat:s,diubah:s})});localStorage.setItem('jaitke:ruang',JSON.stringify(d));sessionStorage.clear()}''');h.reload();h.wait_for_selector('#pembuka',state='detached');cek('grafik: enam bulan dan kalimat naik',h.locator('.batang button').count()==6 and 'Naik Rp50.000' in h.inner_text('.grafik p'));jepret('grafik',True);lebar('grafik');h.click('.batang button >> nth=1');cek('ketuk batang: pindah bulan, minus terbaca',h.inner_text('.ringkas strong').endswith('Rp120.000') and h.inner_text('.ringkas strong')[0]!='R' and 'Turun Rp420.000' in h.inner_text('.grafik p'));h.click('nav >> text=Model')
    h.click('nav >> text=Uang');h.click('text=Rekap');h.wait_for_selector('.ringkas');jepret('rekap',True);lebar('rekap');hitung=h.evaluate("(()=>{const y=String(new Date().getFullYear()),u=JSON.parse(localStorage.getItem('jaitke:ruang')).uang.filter(x=>!x.dihapus&&x.tanggal.startsWith(y));return u.reduce((n,x)=>n+(x.jenis=='masuk'?x.jumlah:-x.jumlah),0)})()");cek('rekap setahun = jumlah catatan',int(re.sub(r'\D','',h.inner_text('.ringkas strong')))==abs(hitung))
    h.click('text=Pilih tanggal');T=h.evaluate("(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})()");h.get_by_label('Dari tanggal').fill(T);h.get_by_label('Sampai tanggal').fill(T);tunggu(h,"document.querySelector('.ringkas strong').textContent=='Rp210.000'");cek('rekap tanggal pilihan',True);h.get_by_label('Sampai tanggal').fill('2020-01-01');h.wait_for_selector('text=Tanggal awal harus');cek('rekap: tanggal terbalik dijelaskan',True);jepret('rekap-tanggal',True);lebar('rekap tanggal');h.click('nav >> text=Model')
    # akun lain di HP yang sama
    h.reload();h.wait_for_selector('.baris');h.wait_for_selector('#pembuka',state='detached');tunggu(h,'!!window.google');h.evaluate("localStorage.setItem('uji:akun','budi')");h.click('text=Atur >> nth=0');h.click('text=Pindahkan ke Sampah');h.wait_for_selector('text=Akun berbeda');h.keyboard.press('Escape');cek('akun berganti: aksi dibatalkan, data yang tampil milik akun baru',h.locator('.baris h3').all_inner_texts()==['Jas Budi'] and h.inner_text('h1')=='Budi Tailor')
    c.goto(A+'katalog/?t='+KB);c.wait_for_selector('.model');cek('katalog Budi tidak ikut berubah',c.locator('.model').count()==1)
    h.click('nav >> text=Lainnya');h.wait_for_selector('.tentang');cek('Tentang dan akun tampil','Dibuat oleh musa-cmyk · Ruang Digital' in h.inner_text('main') and 'budi@contoh.id' in h.inner_text('main'));h.wait_for_timeout(300);jepret('lainnya',True);lebar('lainnya')
    h.click('text=Keluar');h.wait_for_selector('.tombol-google');cek('keluar menghapus salinan di HP',h.evaluate("localStorage.getItem('jaitke:ruang')") is None);h.wait_for_timeout(200);cek('keluar menghapus foto di HP',h.evaluate("new Promise(y=>{const r=indexedDB.open('jaitke-foto');r.onsuccess=()=>{const q=r.result.transaction('foto').objectStore('foto').count();q.onsuccess=()=>y(q.result)}})")==0)
    b.close()
finally:p1.kill();p2.terminate()
print('SEMUA LOLOS' if not galat else f'{len(galat)} MASALAH: {galat}');sys.exit(bool(galat))
