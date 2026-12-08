import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stdin, stderr } from 'node:process';
import { config, kinds, seed } from './content.mjs';
import { camptonFiles, publicStyles, render, admin, editor, e, safe } from './views.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const data = resolve(process.env.DATA_DIR || join(root,'data'));
const port = Number(process.env.PORT || 3000);
const origin = new URL(process.env.SITE_URL || 'http://localhost:'+port).origin;
const secure = origin.startsWith('https:');
mkdirSync(join(data,'media'),{recursive:true,mode:0o700});
const db = new DatabaseSync(join(data,'vakif.sqlite'));
db.exec(`
  PRAGMA journal_mode=WAL;
  PRAGMA busy_timeout=5000;
  CREATE TABLE IF NOT EXISTS settings (id INTEGER PRIMARY KEY CHECK (id=1), json TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS records (id INTEGER PRIMARY KEY, kind TEXT NOT NULL, slug TEXT NOT NULL UNIQUE, json TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS aliases (slug TEXT PRIMARY KEY, record INTEGER NOT NULL REFERENCES records(id));
  CREATE TABLE IF NOT EXISTS users (name TEXT PRIMARY KEY, password TEXT NOT NULL, role TEXT NOT NULL CHECK (role IN ('admin','editor')));
  CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, name TEXT NOT NULL REFERENCES users(name), expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, created TEXT NOT NULL, json TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, until INTEGER NOT NULL, count INTEGER NOT NULL);
`);
const get = (sql,...args)=>db.prepare(sql).get(...args);
const all = (sql,...args)=>db.prepare(sql).all(...args);
const run = (sql,...args)=>db.prepare(sql).run(...args);
if (!get('SELECT id FROM settings')) {
  db.exec('BEGIN IMMEDIATE');
  try {
    if (!get('SELECT id FROM settings')) {
      run('INSERT INTO settings VALUES(1,?)',JSON.stringify(config));
      for(const item of seed) run('INSERT INTO records(kind,slug,json) VALUES(?,?,?)',item.kind,item.slug,JSON.stringify({status:'published',...item}));
    }
    db.exec('COMMIT');
  } catch(error) { db.exec('ROLLBACK'); throw error; }
}
const digest = token=>createHash('sha256').update(token).digest('hex');
const hash = (password,salt=randomBytes(16).toString('hex'))=>salt+':'+scryptSync(password,salt,64).toString('hex');
if(process.argv[2]==='user') {
  const [, , ,name,role='admin']=process.argv;
  if(!/^[\w.@-]{3,80}$/.test(name||'') || !['admin','editor'].includes(role)) throw Error('Kullanım: npm run admin -- kullanici admin|editor');
  stderr.write('Parola (en az 14 karakter, standart girdiden): ');
  let password='';
  for await(const chunk of stdin) password+=chunk;
  password=password.trimEnd();
  if(password.length<14 || password.length>200) throw Error('Parola uzunluğu 14–200 karakter olmalı.');
  run('INSERT INTO users VALUES(?,?,?) ON CONFLICT(name) DO UPDATE SET password=excluded.password,role=excluded.role',name,hash(password),role);
  run('DELETE FROM sessions WHERE name=?',name);
  console.log('Hesap kaydedildi.');
  process.exit(0);
}
const cookie=(value,age)=>'session='+value+'; Path=/panel; HttpOnly; SameSite=Strict; Max-Age='+age+(secure?'; Secure':'');
const files = new Map(Object.entries({'site.css':'text/css','opening.css':'text/css','site.js':'text/javascript','dostluk.webp':'image/webp','vakif-ornaments.svg':'image/svg+xml','vakif-flags.svg':'image/svg+xml','vakif-logo.png':'image/png','vakif-galeri.jpg':'image/jpeg','vakif-ziyaret-cin.jpg':'image/jpeg','vakif-ziyaret-pekin.jpg':'image/jpeg','vakif-pekin-temaslari.jpg':'image/jpeg'}));
for(const file of camptonFiles) files.set(file,'font/woff2');
const mime={png:'image/png',jpg:'image/jpeg',webp:'image/webp',gif:'image/gif'};
const content = ()=>all('SELECT * FROM records').map(row=>({...JSON.parse(row.json),id:row.id}));
const currentConfig=()=>({...config,...JSON.parse(get('SELECT json FROM settings WHERE id=1').json)});
const recordPath = record => record.kind==='sayfa' ? '/'+record.slug : '/'+record.kind+'/'+record.slug;
const contactFields=['name','email','subject','phone','message'];
const reserved = new Set(['panel','iletisim','medya','zh',...Object.keys(kinds)]);
function limits(key,max,ms) {
  const now=Date.now();
  run('DELETE FROM limits WHERE until<=?',now);
  run('INSERT INTO limits VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET count=count+1',key,now+ms);
  return get('SELECT count FROM limits WHERE key=?',key).count<=max;
}
function fail(code,message){throw Object.assign(new Error(message),{status:code});}
async function form(req,max=128_000) {
  if(req.headers.origin!==origin) fail(403,'Geçersiz istek kaynağı.');
  let length=0;
  const chunks=[];
  for await(const chunk of req) {
    length+=chunk.length;
    if(length>max) fail(413,'Dosya veya içerik çok büyük.');
    chunks.push(chunk);
  }
  const type=req.headers['content-type']||'';
  if(!/^(multipart\/form-data|application\/x-www-form-urlencoded)(;|$)/.test(type)) fail(415,'Desteklenmeyen form biçimi.');
  try {return await new Response(Buffer.concat(chunks),{headers:{'content-type':type}}).formData();}
  catch {fail(400,'Form okunamadı.');}
}
const text = (form,key)=>String(form.get(key)||'').trim();
const validSlug = value=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)&&value.length<=120;
const dateOk = value=>!value || (/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().startsWith(value));
function mediaFile(bytes) {
  if(bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))) return 'png';
  if(bytes.subarray(0,3).equals(Buffer.from('ffd8ff','hex'))) return 'jpg';
  if(bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP') return 'webp';
  if(/^GIF8[79]a$/.test(bytes.toString('ascii',0,6))) return 'gif';
  fail(400,'PNG, JPEG, WebP veya GIF yükleyin.');
}
async function upload(files) {
  const prepared=[];
  for(const file of files) {
    if(typeof file==='string'||!file.size) continue;
    if(file.size>5_000_000) fail(413,'Görsel başına üst sınır 5 MB.');
    const bytes=Buffer.from(await file.arrayBuffer());
    const name=digest(bytes)+'.'+mediaFile(bytes);
    prepared.push({name,bytes});
  }
  return prepared.map(({name,bytes})=>{
    writeFileSync(join(data,'media',name),bytes,{mode:0o600});
    return '/medya/'+name;
  });
}
function send(res,body,status=200,type='text/html; charset=utf-8') {
  res.writeHead(status,{'Content-Type':type});res.end(body);
}
const redirect=(res,to,status=303)=>{res.writeHead(status,{Location:to});res.end();};
const params=(url,key)=>url.searchParams.get(key)||'';
async function panel(req,res,url,path,items,settings) {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Robots-Tag','noindex');
  const token=(req.headers.cookie||'').match(/(?:^|;\s*)session=([a-f0-9]{64})(?:;|$)/)?.[1];
  const user=token&&get('SELECT users.name,role FROM sessions JOIN users USING(name) WHERE token=? AND expires>?',digest(token),Date.now());
  const page=(body,status=200)=>send(res,admin(body,user),status);
  if(req.method==='POST'&&path==='/panel/giris') {
    const fields=await form(req);
    if(!limits('login:'+req.socket.remoteAddress,10,900_000)) fail(429,'Bir süre sonra tekrar deneyin.');
    const candidate=get('SELECT * FROM users WHERE name=?',text(fields,'username').slice(0,80));
    const saved=candidate?.password||'00000000000000000000000000000000:'+ '0'.repeat(128);
    const password=String(fields.get('password')||'').slice(0,200);
    const check=hash(password,saved.split(':')[0]);
    if(!timingSafeEqual(Buffer.from(saved),Buffer.from(check))||!candidate) return page('<p role="alert">Kullanıcı adı veya parola hatalı.</p><a href="/panel">Tekrar deneyin</a>',401);
    run('DELETE FROM sessions WHERE expires<=?',Date.now());
    if(user) run('DELETE FROM sessions WHERE token=?',digest(token));
    const fresh=randomBytes(32).toString('hex');
    run('INSERT INTO sessions VALUES(?,?,?)',digest(fresh),candidate.name,Date.now()+28_800_000);
    res.setHeader('Set-Cookie',cookie(fresh,28800));return redirect(res,'/panel');
  }
  if(!user) {
    if(req.method!=='GET') fail(401,'Oturum açın.');
    return page('<h1>Yönetim paneli</h1><form method="post" action="/panel/giris"><label>Kullanıcı adı<input name="username" autocomplete="username" required></label><label>Parola<input name="password" type="password" autocomplete="current-password" required></label><button>Giriş yap</button></form>');
  }
  if(req.method==='POST'&&path==='/panel/cikis') {
    await form(req);run('DELETE FROM sessions WHERE token=?',digest(token));
    res.setHeader('Set-Cookie',cookie('',0));return redirect(res,'/panel');
  }
  if(path==='/panel/ayarlar') {
    if(user.role!=='admin') fail(403,'Bu alan yönetici yetkisi gerektirir.');
    if(req.method==='POST') {
      const fields=await form(req);
      let edited;
      try {edited=JSON.parse(text(fields,'settings'));} catch {fail(400,'Ayarlar geçerli JSON olmalı.');}
      if(!edited||typeof edited!=='object'||!['offices','slides','fields','modules','menu','footer'].every(key=>Array.isArray(edited[key]))||!edited.socials||typeof edited.socials!=='object'||
        !edited.fields.every(row=>Array.isArray(row))||!edited.offices.every(row=>row&&typeof row.title==='string')||!edited.slides.every(row=>row&&typeof row.title==='string')||
        !['menu','footer'].every(key=>edited[key].every(row=>Array.isArray(row)&&(!row[3]||Array.isArray(row[3])&&row[3].every(Array.isArray))))) fail(400,'Ayarların alan yapısı geçersiz.');
      run('UPDATE settings SET json=? WHERE id=1',JSON.stringify(edited));return redirect(res,path);
    }
    return page('<h1>Site ayarları</h1><p>Menüler, sosyal profiller, iletişim, slaytlar ve modüller. Modülleri sıralamak için modules dizisini düzenleyin. Doğrulanmış sayaçları statistics alanına {label, zh, value}, iş birliklerini partners alanına {name, zh, logo, href} nesneleri olarak ekleyin.</p><form method="post"><label>Ayarlar<textarea name="settings" rows="26" required>'+e(JSON.stringify(settings,null,2))+'</textarea></label><button>Kaydet</button></form><form action="/panel/medya" method="post" enctype="multipart/form-data"><label>Logo ve slayt görselleri<input type="file" name="files" accept="image/png,image/jpeg,image/webp,image/gif" multiple required></label><button>Adresleri oluştur</button></form>');
  }
  if(path==='/panel/medya'&&req.method==='POST') {
    const fields=await form(req,25_000_000);const urls=await upload(fields.getAll('files'));
    return page('<h1>Görsel adresleri</h1><ul>'+urls.map(url=>'<li><code>'+e(url)+'</code></li>').join('')+'</ul><a href="/panel/ayarlar">Site ayarlarına dön</a>');
  }
  if(path==='/panel/mesajlar') {
    if(user.role!=='admin') fail(403,'Bu alan yönetici yetkisi gerektirir.');
    const rows=all('SELECT * FROM messages ORDER BY id DESC LIMIT 200');
    return page('<h1>İletişim mesajları</h1>'+rows.map(row=>{const message=JSON.parse(row.json);return '<article class="panel-card"><h2>'+e(message.subject)+'</h2><p>'+e(row.created)+'</p><p>'+e([message.name,message.email,message.phone].filter(Boolean).join(' · '))+'</p><p class="preserve">'+e(message.message)+'</p></article>';}).join('')+(rows.length?'':'<p>Henüz mesaj yok.</p>'));
  }
  const match=path.match(/^\/panel\/icerik(?:\/(\d+))?$/);
  if(match) {
    const existing=match[1]&&items.find(row=>row.id===Number(match[1]));
    if(match[1]&&!existing) fail(404,'İçerik bulunamadı.');
    if(req.method==='POST') {
      const fields=await form(req,25_000_000);
      const item=Object.fromEntries(['kind','slug','title','zh','summary','summaryZh','body','bodyZh','date','eventDate','category','location','participants','author','image','alt','link','seoTitle','seoDescription','ogImage','status'].map(key=>[key,text(fields,key)]));
      item.order=Number(text(fields,'order'))||0; item.featured=fields.has('featured');
      item.related=text(fields,'related').split(/[\s,]+/).filter(Boolean);
      if(!Object.hasOwn(kinds,item.kind)||!validSlug(item.slug)||reserved.has(item.slug)||!item.title||!['draft','published'].includes(item.status)||![item.date,item.eventDate].every(dateOk)) fail(400,'Tür, adres, başlık, yayın durumu veya tarih geçersiz.');
      if(existing&&existing.kind!==item.kind) fail(400,'Kayıt türü oluşturulduktan sonra değiştirilemez.');
      if(items.some(row=>row.slug===item.slug&&row.id!==existing?.id)||get('SELECT slug FROM aliases WHERE slug=?',item.slug)) fail(409,'Bu kalıcı adres kullanılıyor.');
      const checked = ['image','link','ogImage'].every(key=>!item[key]||safe(item[key]));
      if(!checked) fail(400,'Geçerli bir görsel veya bağlantı adresi girin.');
      item.photos=text(fields,'photos').split('\n').filter(line=>line.trim()).map(line=>{
        const [src,alt='']=line.split('|',2);return {src:safe(src.trim()),alt:alt.trim()};
      }).filter(photo=>photo.src);
      const [cover]=await upload(fields.getAll('cover'));
      if(cover) item.image=cover;
      for(const src of await upload(fields.getAll('photosUpload'))) item.photos.push({src,alt:''});
      if(!item.date&&item.status==='published'&&!['sayfa','yonetim','kategoriler','yazarlar'].includes(item.kind)) item.date=new Date().toISOString().slice(0,10);
      db.exec('BEGIN IMMEDIATE');
      let id;
      try {
        if(existing) {
          if(existing.slug!==item.slug) run('INSERT INTO aliases VALUES(?,?)',existing.slug,existing.id);
          run('UPDATE records SET slug=?,json=? WHERE id=?',item.slug,JSON.stringify(item),existing.id);id=existing.id;
        } else id=run('INSERT INTO records(kind,slug,json) VALUES(?,?,?)',item.kind,item.slug,JSON.stringify(item)).lastInsertRowid;
        db.exec('COMMIT');
      } catch(error) {db.exec('ROLLBACK');throw error;}
      return redirect(res,'/panel/icerik/'+id+'?saved=1');
    }
    return page(editor(existing||{},items,params(url,'saved')==='1'));
  }
  if(path==='/panel/onizleme'&&req.method==='GET') {
    const item=items.find(row=>row.id===Number(params(url,'id')));
    if(!item) fail(404,'İçerik bulunamadı.');
    return send(res,render({path:recordPath(item),zh:params(url,'lang')==='zh',items,settings,origin,preview:item}).html);
  }
  if(path!=='/panel'||req.method!=='GET') fail(404,'Panel sayfası bulunamadı.');
  const filter=params(url,'tur');
  return page('<h1>İçerikler</h1><p><a class="cta" href="/panel/icerik">Yeni içerik</a></p><nav class="filters"><a href="/panel">Tümü</a>'+Object.entries(kinds).map(([key,[label]])=>'<a href="?tur='+key+'">'+e(label)+'</a>').join('')+'</nav><ul class="records">'+items.filter(item=>!filter||item.kind===filter).map(item=>'<li><a href="/panel/icerik/'+item.id+'">'+e(item.title)+'</a><span>'+e(kinds[item.kind][0])+' · '+(item.status==='published'?'Yayında':'Taslak')+'</span></li>').join('')+'</ul>');
}
const server=createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' https:; style-src 'self'; frame-src https://www.youtube-nocookie.com; frame-ancestors 'none'; form-action 'self'; base-uri 'none'");
  try {
    const url=new URL(req.url,origin);
    if(url.origin!==origin) fail(400,'Geçersiz adres.');
    const zh=url.pathname==='/zh'||url.pathname.startsWith('/zh/');
    const path=(zh?url.pathname.slice(3):url.pathname).replace(/\/+$/,'')||'/';
    const asset=path.slice(1);
    const media=path.match(/^\/medya\/([a-f0-9]{64})\.(png|jpg|webp|gif)$/);
    if(req.method==='GET'&&(files.has(asset)||media)) {
      let bytes;try {bytes=asset==='site.css'?publicStyles():readFileSync(media?join(data,'media',media[1]+'.'+media[2]):join(root,asset));} catch {fail(404,'Dosya bulunamadı.');}
      res.setHeader('Cache-Control',media?'public, max-age=31536000, immutable':'public, max-age=3600');
      return send(res,bytes,200,media?mime[media[2]]:files.get(asset));
    }
    const items=content(), settings=currentConfig();
    if(!zh&&/^\/panel(?:\/|$)/.test(path)) return await panel(req,res,url,path,items,settings);
    const publicItems=items.filter(item=>item.status==='published'&&item.kind!=='kategoriler');
    if(req.method==='POST'&&path==='/iletisim') {
      const fields=await form(req,32_000);
      if(!limits('contact:'+req.socket.remoteAddress,8,600_000)) fail(429,'Bir süre sonra tekrar deneyin.');
      const row=Object.fromEntries(contactFields.map(key=>[key,text(fields,key)]));
      const valid=row.name.length>=2&&row.name.length<=120&&row.email.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)&&row.subject.length>=2&&row.subject.length<=160&&row.phone.length<=40&&row.message.length>=10&&row.message.length<=5000;
      if(valid&&!text(fields,'website')) run('INSERT INTO messages(created,json) VALUES(?,?)',new Date().toISOString(),JSON.stringify(row));
      if(valid) return redirect(res,(zh?'/zh':'')+'/iletisim?gonderildi=1');
      return send(res,render({path,zh,items:publicItems,settings,origin,contact:{error:true,row}}).html,422);
    }
    if(req.method!=='GET') fail(405,'İstek yöntemi desteklenmiyor.');
    if(path==='/robots.txt') return send(res,'User-agent: *\nDisallow: /panel\nSitemap: '+origin+'/sitemap.xml\n',200,'text/plain');
    if(path==='/sitemap.xml') {
      const urls=['/','/iletisim',...Object.keys(kinds).filter(key=>!['sayfa','kategoriler'].includes(key)&&(['faaliyetler','haberler','galeri','yonetim','yazarlar'].includes(key)||publicItems.some(item=>item.kind===key))),...publicItems.map(recordPath)];
      const localized=['/zh/','/zh/iletisim',...publicItems.filter(item=>item.zh).map(item=>'/zh'+recordPath(item)),...urls.filter(path=>!path.startsWith('/')).map(path=>'/zh/'+path)];
      return send(res,'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...new Set([...urls.map(path=>path.startsWith('/')?path:'/'+path),...localized])].map(path=>'<url><loc>'+e(origin+path)+'</loc></url>').join('')+'</urlset>',200,'application/xml');
    }
    const old=path==='/etkinlikler'?'/faaliyetler':path==='/ozel-haber'?'/haberler?ozel=1':path==='/foto-galeri'?'/galeri':'';
    if(old) return redirect(res,(zh?'/zh':'')+old,301);
    const slug=path.split('/').at(-1);
    const alias=get('SELECT record FROM aliases WHERE slug=?',slug);
    const moved=publicItems.find(item=>item.id===alias?.record||(item.slug===slug&&path==='/'+slug&&item.kind!=='sayfa'));
    if(moved) return redirect(res,(zh?'/zh':'')+recordPath(moved),301);
    const result=render({path,zh,items:publicItems,settings,origin,filters:url.searchParams,contact:{sent:params(url,'gonderildi')==='1'}});
    return send(res,result.html,result.status);
  } catch(error) {
    if(!error.status) console.error(error);
    if(!res.headersSent) send(res,'<!doctype html><meta charset="utf-8"><h1>'+e(error.status||500)+'</h1><p>'+e(error.status?error.message:'İstek işlenemedi.')+'</p><a href="/">Ana sayfa</a>',error.status||500);
    else res.end();
  }
});
server.requestTimeout=30_000;
server.listen(port,process.env.HOST||'127.0.0.1',()=>console.log('Vakıf sitesi: '+origin));
