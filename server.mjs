import { importedMedia, importedRecords } from './aktarim-icerik.mjs';
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stdin, stderr } from 'node:process';
import { gzipSync } from 'node:zlib';
import { fields as entryFields, translations, localizedKey, statusLabels, entryEditor, recordsTable, boardOrder, input } from './panel.mjs';
import { settingScreen, readSettings } from './settings.mjs';
import { config, kinds, seed } from './content.mjs';
import { camptonFiles, publicStyles, render, admin, e, safe } from './views.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const data = resolve(process.env.DATA_DIR || join(root,'association-data'));
const port = Number(process.env.PORT || 3000);
const origin = new URL(process.env.SITE_URL || 'http://localhost:'+port).origin;
const secure = origin.startsWith('https:');
mkdirSync(join(data,'media'),{recursive:true,mode:0o700});
const db = new DatabaseSync(join(data,'association.sqlite'));
db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON;');
for (const [index,file] of ['001-initial.sql','002-editing-drafts.sql'].entries()){
  const version=index+1;
  db.exec('BEGIN IMMEDIATE');
  try{
    if(db.prepare('PRAGMA user_version').get().user_version<version){
      db.exec(readFileSync(join(root,file),'utf8'));
      db.exec('PRAGMA user_version='+version);
    }
    db.exec('COMMIT');
  }catch(error){db.exec('ROLLBACK');throw error;}
}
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
const log=(actor,action,record=null,snapshot=null)=>run('INSERT INTO audit(created,actor,action,record,snapshot) VALUES(?,?,?,?,?)',new Date().toISOString(),actor,action,record,snapshot?JSON.stringify(snapshot):null);
const transaction=work=>{
  db.exec('BEGIN IMMEDIATE');
  try{const result=work();db.exec('COMMIT');return result;}
  catch(error){db.exec('ROLLBACK');throw error;}
};
const visible=item=>item.status==='published'||item.status==='scheduled'&&Date.parse(item.publishAt)<=Date.now();
const languageComplete=(item,lang)=>lang==='tr'||item[lang]&&(!item.summary||item[localizedKey('summary',lang)])&&(!item.body||item[localizedKey('body',lang)]);
// Import new editorial records once without overwriting administrator changes.
transaction(()=>{
  db.exec('CREATE TABLE IF NOT EXISTS editorial_imports (id TEXT PRIMARY KEY)');
  if(get('SELECT id FROM editorial_imports WHERE id=?','association-content-20261209'))return;
  for(const entry of importedRecords){
    const existing=get('SELECT id,json FROM records WHERE slug=?',entry.slug);
    if(!existing)run('INSERT INTO records(kind,slug,json) VALUES(?,?,?)',entry.kind,entry.slug,JSON.stringify({status:'published',...entry}));
    else if(entry.slug==='biz-kimiz'&&!JSON.parse(existing.json).body)
      run('UPDATE records SET json=? WHERE id=?',JSON.stringify({...JSON.parse(existing.json),...entry}),existing.id);
  }
  run('INSERT INTO editorial_imports VALUES(?)','association-content-20261209');
});
const digest = token=>createHash('sha256').update(token).digest('hex');
const hash = (password,salt=randomBytes(16).toString('hex'))=>salt+':'+scryptSync(password,salt,64).toString('hex');
if(process.argv[2]==='user') {
  const [, , ,name,role='admin']=process.argv;
  if(!/^[\w.@-]{3,80}$/.test(name||'') || role!=='admin') throw Error('Kullanım: npm run admin -- kullanici admin');
  stderr.write('Parola (en az 14 karakter, standart girdiden): ');
  let password='';
  for await(const chunk of stdin) password+=chunk;
  password=password.trimEnd();
  if(password.length<14 || password.length>200) throw Error('Parola uzunluğu 14–200 karakter olmalı.');
  if(get('SELECT name FROM users WHERE name<>?',name)) throw Error('Bir yönetici zaten var. Parolayı değiştirmek için mevcut kullanıcı adını kullanın.');
  run('INSERT INTO users VALUES(?,?,?) ON CONFLICT(name) DO UPDATE SET password=excluded.password,role=excluded.role',name,hash(password),role);
  run('DELETE FROM sessions WHERE name=?',name);
  console.log('Hesap kaydedildi.');
  process.exit(0);
}
const cookie=(value,age)=>'session='+value+'; Path=/panel; HttpOnly; SameSite=Strict; Max-Age='+age+(secure?'; Secure':'');
const files=new Map(Object.entries({'site.css':'text/css','opening.css':'text/css','site.js':'text/javascript','panel.js':'text/javascript','dostluk.webp':'image/webp','ipekyolu-slider.webp':'image/webp','ipekyolu-slider-mobil.webp':'image/webp','bordo-desen.webp':'image/webp','vakif-ornaments.svg':'image/svg+xml','vakif-flags.svg':'image/svg+xml','dernek-logo.png':'image/png','gamze-durmez.webp':'image/webp'}));
for(const path of importedMedia)files.set(path.slice(1),path.endsWith('.png')?'image/png':'image/webp');
for(const file of camptonFiles) files.set(file,'font/woff2');
const mime={png:'image/png',jpg:'image/jpeg',webp:'image/webp',gif:'image/gif',pdf:'application/pdf'};
const content = ()=>all('SELECT * FROM records').map(row=>({...JSON.parse(row.json),id:row.id}));
const currentConfig=()=>({...config,...JSON.parse(get('SELECT json FROM settings WHERE id=1').json)});
const recordPath = record => record.kind==='sayfa' ? '/'+record.slug : '/'+record.kind+'/'+record.slug;
const contactFields=['name','organization','email','subject','phone','message'];
const reserved = new Set(['panel','iletisim','medya','zh','en',...Object.keys(kinds)]);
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

const makeSlug = title => String(title||'').toLocaleLowerCase('tr')
  .replace(/ı/g,'i').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ş/g,'s').replace(/ö/g,'o').replace(/ç/g,'c')
  .normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
  .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,100).replace(/-+$/,'') || 'icerik';
const freeSlug = (base,existingId,items) => {
  const taken=slug=>reserved.has(slug)||items.some(row=>row.slug===slug&&row.id!==existingId)||Boolean(get('SELECT slug FROM aliases WHERE slug=?',slug));
  const prefix=base.slice(0,100).replace(/-+$/,'');
  if(!taken(prefix))return prefix;
  for(let n=2;n<100000;n++){
    const suffix='-'+n,candidate=prefix.slice(0,120-suffix.length).replace(/-+$/,'')+suffix;
    if(!taken(candidate))return candidate;
  }
  fail(409,'Kullanılabilir bir kalıcı adres oluşturulamadı.');
};
const dateOk = value=>!value || (/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().startsWith(value));
function mediaFile(bytes) {
  if(bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))) return 'png';
  if(bytes.subarray(0,3).equals(Buffer.from('ffd8ff','hex'))) return 'jpg';
  if(bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP') return 'webp';
  if(/^GIF8[79]a$/.test(bytes.toString('ascii',0,6))) return 'gif';
  if(bytes.toString('ascii',0,5)==='%PDF-')return 'pdf';
  fail(400,'PNG, JPEG, WebP, GIF veya PDF yükleyin.');
}
async function upload(files) {
  const prepared=[];
  for(const file of files) {
    if(typeof file==='string'||!file.size) continue;
    if(file.size>5_000_000) fail(413,'Görsel başına üst sınır 5 MB.');
    const bytes=Buffer.from(await file.arrayBuffer());
    const name=digest(bytes)+'.'+mediaFile(bytes);
    prepared.push({name,bytes,label:file.name.slice(0,180)});
  }
  return prepared.map(({name,bytes,label})=>{
    writeFileSync(join(data,'media',name),bytes,{mode:0o600});
    run('INSERT OR IGNORE INTO media(name,label,created,size) VALUES(?,?,?,?)',name,label,new Date().toISOString(),bytes.length);
    return '/medya/'+name;
  });
}
function send(res,body,status=200,type='text/html; charset=utf-8') {
  res.writeHead(status,{'Content-Type':type});res.end(body);
}
const redirect=(res,to,status=303)=>{res.writeHead(status,{Location:to});res.end();};
const params=(url,key)=>url.searchParams.get(key)||'';
async function settingsPage(req,res,url,settings,user,page){
  const section=params(url,'bolum');
  if(req.method==='POST'){
    const formData=await form(req,500_000);
    const edited=readSettings(section,formData,settings,fail);
    transaction(()=>{
      run('UPDATE settings SET json=? WHERE id=1',JSON.stringify(edited));
      log(user.name,'Site ayarları değiştirildi',null,settings);
    });
    return redirect(res,'/panel/ayarlar?bolum='+encodeURIComponent(section)+'&saved=1');
  }
  if(req.method!=='GET')fail(405,'Geçersiz istek yöntemi.');
  return page((params(url,'saved')?'<p class="notice" role="status">Ayarlar kaydedildi.</p>':'')+settingScreen(section,settings));
}
async function panel(req,res,url,path,items,settings) {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Robots-Tag','noindex');
  const token=(req.headers.cookie||'').match(/(?:^|;\s*)session=([a-f0-9]{64})(?:;|$)/)?.[1];
  const user=token&&get('SELECT users.name,role FROM sessions JOIN users USING(name) WHERE token=? AND expires>? AND role=\'admin\'',digest(token),Date.now());
  const page=(body,status=200)=>send(res,admin(body,user),status);
  if(req.method==='POST'&&path==='/panel/giris') {
    const fields=await form(req);
    if(!limits('login:'+req.socket.remoteAddress,10,900_000)) fail(429,'Bir süre sonra tekrar deneyin.');
    const candidate=get('SELECT * FROM users WHERE name=? AND role=\'admin\'',text(fields,'username').slice(0,80));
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
  if(path==='/panel/ayarlar') return await settingsPage(req,res,url,settings,user,page);
  if(path==='/panel/sabit'&&req.method==='GET'){
    const item=items.find(row=>row.slug===params(url,'slug')&&row.kind==='sayfa');
    return redirect(res,item?'/panel/icerik/'+item.id:'/panel/icerik?tur=sayfa');
  }
  if(path==='/panel/medya'){
    if(req.method==='POST'){
      const fields=await form(req,25_000_000);
      if(fields.has('name')){
        run('UPDATE media SET label=?,alt=?,folder=? WHERE name=?',text(fields,'label'),text(fields,'alt'),text(fields,'folder'),text(fields,'name'));
        log(user.name,'Medya düzenlendi');
      }else{
        await upload(fields.getAll('files'));log(user.name,'Medya yüklendi');
      }
      return redirect(res,path);
    }
    const q='%'+params(url,'q')+'%';
    const rows=all("SELECT * FROM media WHERE label LIKE ? OR folder LIKE ? ORDER BY created DESC LIMIT 100",q,q);
    const supplied=importedMedia.filter(path=>path.toLocaleLowerCase('tr').includes(params(url,'q').toLocaleLowerCase('tr')))
      .map(path=>'<article class="panel-card"><img width="100" loading="lazy" src="'+e(path)+'" alt=""><p><a href="'+e(path)+'">'+e(path.slice(1))+'</a></p><code>'+e(path)+'</code></article>').join('');
    return page('<h1>Medya Kütüphanesi</h1><form method="post" enctype="multipart/form-data"><label>Dosya yükle<input type="file" name="files" multiple accept="image/*,application/pdf" required></label><button class="cta">Yükle</button></form><form><input type="search" name="q" aria-label="Medya ara"><button>Ara</button></form>'+supplied+rows.map(row=>'<article class="panel-card">'+(row.name.endsWith('.pdf')?'':'<img width="100" loading="lazy" src="/medya/'+e(row.name)+'" alt="'+e(row.alt)+'">')+'<p><a href="/medya/'+e(row.name)+'">'+e(row.label)+'</a> · '+Math.ceil(row.size/1024)+' KB</p><code>/medya/'+e(row.name)+'</code><form method="post" class="form-grid"><input type="hidden" name="name" value="'+e(row.name)+'">'+input('label','Ad',row.label)+input('alt','Alternatif metin',row.alt)+input('folder','Klasör',row.folder)+'<button>Kaydet</button></form></article>').join(''));
  }
  if(path==='/panel/mesajlar'){
    if(req.method==='POST'){
      const f=await form(req),id=Number(text(f,'id')),row=get('SELECT json FROM messages WHERE id=?',id);
      const state=text(f,'state');
      if(!row||!['unread','read','answered','archived','spam','starred'].includes(state))fail(400,'Geçersiz mesaj işlemi.');
      run('UPDATE messages SET json=? WHERE id=?',JSON.stringify({...JSON.parse(row.json),state}),id);
      log(user.name,'Mesaj durumu değişti');return redirect(res,path);
    }
    const q='%'+params(url,'q')+'%',state=params(url,'durum');
    const rows=all("SELECT * FROM messages WHERE json LIKE ? AND (?='' OR coalesce(json_extract(json,'$.state'),'unread')=?) ORDER BY id DESC LIMIT 200",q,state,state);
    if(params(url,'indir')==='1'){
      res.setHeader('Content-Disposition','attachment; filename="iletisim-mesajlari.json"');
      return send(res,JSON.stringify(rows.map(row=>({created:row.created,...JSON.parse(row.json)})),null,2),200,'application/json');
    }
    const stateLabels={unread:'Okunmadı',read:'Okundu',answered:'Yanıtlandı',starred:'Yıldızlı',archived:'Arşiv',spam:'Spam'};
    return page('<h1>Gelen Mesajlar</h1><form class="filters"><input name="q" type="search" aria-label="Mesaj ara" value="'+e(params(url,'q'))+'"><select aria-label="Durum" name="durum"><option value="">Tümü</option>'+Object.entries(stateLabels).map(([key,label])=>'<option value="'+key+'"'+(key===state?' selected':'')+'>'+label+'</option>').join('')+'</select><button>Filtrele</button></form><p><a href="?indir=1">Mesajları dışa aktar</a></p>'+rows.map(row=>{
      const message=JSON.parse(row.json);
      return '<article class="panel-card"><h2>'+e(message.subject)+'</h2><p>'+e([row.created,message.name,message.organization,message.email,message.phone].filter(Boolean).join(' · '))+'</p><p class="preserve">'+e(message.message)+'</p><form method="post"><input type="hidden" name="id" value="'+row.id+'"><label>Durum<select name="state">'+Object.entries(stateLabels).map(([key,label])=>'<option value="'+key+'"'+(key===(message.state||'unread')?' selected':'')+'>'+label+'</option>').join('')+'</select></label><button>Kaydet</button></form></article>';
    }).join('')+(rows.length?'':'<p>Mesaj bulunamadı.</p>'));
  }
  if(path==='/panel/gecmis'&&req.method==='GET'){
    const id=Number(params(url,'id'))||0;
    const rows=all('SELECT * FROM audit WHERE ?=0 OR record=? ORDER BY id DESC LIMIT 150',id,id);
    return page('<h1>İşlem Geçmişi</h1>'+rows.map(row=>'<article class="panel-card"><strong>'+e(row.action)+'</strong><p>'+e(row.actor)+' · '+e(row.created)+'</p>'+(row.snapshot?'<details><summary>Önceki kayıt</summary><pre>'+e(JSON.stringify(JSON.parse(row.snapshot),null,2))+'</pre></details>':'')+'</article>').join(''));
  }
  if(path==='/panel/bildirimler'&&req.method==='GET'){
    const incomplete=items.filter(item=>visible(item)&&(!languageComplete(item,'en')||!languageComplete(item,'zh')));
    const pending=items.filter(item=>item.status==='scheduled'&&!visible(item));
    const count=get("SELECT count(*) n FROM messages WHERE coalesce(json_extract(json,'$.state'),'unread')='unread'").n;
    return page('<h1>Bildirimler</h1><p><a href="/panel/mesajlar?durum=unread">'+count+' okunmamış mesaj</a></p><h2>Eksik çeviriler</h2>'+recordsTable(incomplete.slice(0,20))+'<h2>Planlanan yayınlar</h2>'+recordsTable(pending.slice(0,20)));
  }
  if(path==='/panel/yedek'){
    if(req.method==='POST'){
      await form(req);
      const snapshot=transaction(()=>({version:1,created:new Date().toISOString(),settings,records:all('SELECT * FROM records'),aliases:all('SELECT * FROM aliases'),messages:all('SELECT * FROM messages'),audit:all('SELECT * FROM audit'),media:all('SELECT * FROM media')}));
      snapshot.files=readdirSync(join(data,'media')).filter(name=>/^[a-f0-9]{64}\.(png|jpg|webp|gif|pdf)$/.test(name)).map(name=>({name,data:readFileSync(join(data,'media',name)).toString('base64')}));
      log(user.name,'Yedek dışa aktarıldı');
      res.setHeader('Content-Disposition','attachment; filename="dernek-yedek.json.gz"');
      return send(res,gzipSync(JSON.stringify(snapshot)),200,'application/gzip');
    }
    const last=get("SELECT created FROM audit WHERE action='Yedek dışa aktarıldı' ORDER BY id DESC LIMIT 1");
    return page('<h1>Yedekleme</h1><p>Son dışa aktarma: '+e(last?.created||'Henüz yok')+'</p><form method="post"><button class="cta">İçerik ve medya yedeğini indir</button></form>');
  }
  if(path==='/panel/toplu'&&req.method==='POST'){
    const fields=await form(req);
    const ids=[...new Set(fields.getAll('id').map(Number))];
    const status=text(fields,'action');
    if(!ids.length||ids.length>20||!['draft','archived','trash'].includes(status))fail(400,'İçerik ve işlem seçin.');
    transaction(()=>{
      for(const id of ids){
        const row=get('SELECT json FROM records WHERE id=?',id);
        if(!row)fail(404,'İçerik bulunamadı.');
        const existing=JSON.parse(row.json);
        if(existing.status==='trash'&&status!=='draft')fail(400,'Çöp kutusundaki içerik önce geri yüklenmelidir.');
        run('UPDATE records SET json=? WHERE id=?',JSON.stringify({...existing,status}),id);
        log(user.name,'Toplu durum değişikliği: '+statusLabels[status],id,existing);
      }
    });
    return redirect(res,'/panel/liste');
  }
  if(path==='/panel/sirala'&&req.method==='POST'){
    const fields=await form(req);
    const ids=fields.getAll('id').map(Number);
    transaction(()=>{
      const rows=all("SELECT * FROM records WHERE kind='yonetim' AND json_extract(json,'$.status')<>'trash'");
      if(ids.length!==rows.length||new Set(ids).size!==ids.length||ids.some(id=>!rows.some(row=>row.id===id)))fail(409,'Üye listesi değişti. Sayfayı yenileyip tekrar deneyin.');
      const records=new Map(rows.map(row=>[row.id,JSON.parse(row.json)]));
      ids.forEach((id,order)=>run('UPDATE records SET json=? WHERE id=?',JSON.stringify({...records.get(id),order}),id));
      log(user.name,'Yönetim kurulu sıralaması değişti',null,rows);
    });
    return redirect(res,'/panel/liste?tur=yonetim');
  }
  const action=path.match(/^\/panel\/islem\/(\d+)$/);
  if(action&&req.method==='POST'){
    const fields=await form(req),operation=text(fields,'action');
    transaction(()=>{
      const row=get('SELECT * FROM records WHERE id=?',Number(action[1]));
      if(!row)fail(404,'İçerik bulunamadı.');
      const item=JSON.parse(row.json);
      if(operation==='delete'&&item.status==='trash'){
        run('DELETE FROM aliases WHERE record=?',row.id);run('DELETE FROM records WHERE id=?',row.id);
      }else if(operation==='duplicate'){
        const slug=item.slug.slice(0,100)+'-kopya-'+randomBytes(4).toString('hex');
        run('INSERT INTO records(kind,slug,json) VALUES(?,?,?)',row.kind,slug,JSON.stringify({...item,slug,title:item.title+' (kopya)',status:'draft'}));
      }else if(operation==='trash'||operation==='restore'&&item.status==='trash'){
        run('UPDATE records SET json=? WHERE id=?',JSON.stringify({...item,status:operation==='trash'?'trash':'draft'}),row.id);
      }else fail(400,'Geçersiz içerik işlemi.');
      log(user.name,{delete:'Kalıcı silindi',duplicate:'Çoğaltıldı',trash:'Çöp kutusuna taşındı',restore:'Geri yüklendi'}[operation],row.id,item);
    });
    return redirect(res,'/panel/liste');
  }
  const draftRoute=path.match(/^\/panel\/taslak\/([a-z0-9-]{1,120})$/);
  if(draftRoute){
    const key=draftRoute[1];
    if(req.method==='GET'){
      const draft=get('SELECT json FROM editing_drafts WHERE key=?',key);
      return send(res,draft?.json||'null',200,'application/json');
    }
    if(req.method==='POST'){
      const fields=await form(req,250_000);
      let draft;
      try{draft=JSON.parse(text(fields,'draft'));}catch{fail(400,'Taslak okunamadı.');}
      if(!draft||Array.isArray(draft)||typeof draft!=='object'||Object.keys(draft).length>110||Object.entries(draft).some(([name,value])=>!/^[a-zA-Z]+$/.test(name)||typeof value!=='string'))fail(400,'Taslak geçersiz.');
      run('INSERT INTO editing_drafts VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET updated=excluded.updated,json=excluded.json',key,new Date().toISOString(),JSON.stringify(draft));
      return send(res,'{"saved":true}',200,'application/json');
    }
    fail(405,'Geçersiz istek yöntemi.');
  }
  const match=path.match(/^\/panel\/icerik(?:\/(\d+))?$/);
  if(match) {
    const existing=match[1]&&items.find(row=>row.id===Number(match[1]));
    if(match[1]&&!existing) fail(404,'İçerik bulunamadı.');
    if(req.method==='POST') {
      const fields=await form(req,25_000_000);
      const initial=Object.fromEntries(entryFields.map(([key])=>[key,text(fields,key)]));
      const item={...existing,...initial,kind:text(fields,'kind'),status:text(fields,'status')};
      delete item.id;
      for(const lang of ['tr','en','zh'])for(const field of translations){
        const key=localizedKey(field,lang);
        item[key]=text(fields,key);
      }
      item.order=Number(item.order)||0;
      for(const key of ['featured','hiddenHome','pinned','headline','noindex','showEmail'])item[key]=fields.has(key);
      item.related=item.related.split(/[\s,]+/).filter(Boolean);
      if(item.publishAt){
        const timestamp=Date.parse(item.publishAt+'+03:00');
        if(!Number.isFinite(timestamp))fail(400,'Planlanan yayın zamanı geçersiz.');
        item.publishAt=new Date(timestamp).toISOString();
      }
      if(!existing && ['haberler','faaliyetler'].includes(item.kind) && item.title) {
        item.slug=freeSlug(validSlug(item.slug)?item.slug:makeSlug(item.title),null,items);
      }
      if(!Object.hasOwn(kinds,item.kind)||!validSlug(item.slug)||reserved.has(item.slug)||!item.title||!Object.hasOwn(statusLabels,item.status)||![item.date,item.eventDate,item.endDate].every(dateOk)||item.status==='scheduled'&&!item.publishAt)fail(400,'Tür, adres, başlık, yayın durumu veya tarih geçersiz.');
      if(existing&&existing.kind!==item.kind) fail(400,'Kayıt türü oluşturulduktan sonra değiştirilemez.');
      if(items.some(row=>row.slug===item.slug&&row.id!==existing?.id)||get('SELECT slug FROM aliases WHERE slug=?',item.slug)) fail(409,'Bu kalıcı adres kullanılıyor. Farklı bir adres girin.');
      const checked = ['image','link','ogImage','video','fullImage','map','attachment','registration','social','signedImage','canonical','canonicalZh','canonicalEn'].every(key=>!item[key]||safe(item[key]));
      if(!checked) fail(400,'Geçerli bir görsel veya bağlantı adresi girin.');
      item.photos=text(fields,'photos').split('\n').filter(line=>line.trim()).map(line=>{
        const [src,alt='']=line.split('|',2);return {src:safe(src.trim()),alt:alt.trim()};
      }).filter(photo=>photo.src);
      const [cover]=await upload(fields.getAll('cover'));
      if(cover) item.image=cover;
      if(!['left','center','right','top','bottom'].includes(item.focus))item.focus='center';
      for(const src of await upload(fields.getAll('photosUpload'))) item.photos.push({src,alt:''});
      if(!item.date&&item.status==='published'&&!['sayfa','yonetim','kategoriler','yazarlar'].includes(item.kind)) item.date=new Date().toISOString().slice(0,10);
      db.exec('BEGIN IMMEDIATE');
      let id;
      try {
        if(existing) {
          if(existing.slug!==item.slug) run('INSERT INTO aliases VALUES(?,?)',existing.slug,existing.id);
          run('UPDATE records SET slug=?,json=? WHERE id=?',item.slug,JSON.stringify(item),existing.id);id=existing.id;
        } else id=run('INSERT INTO records(kind,slug,json) VALUES(?,?,?)',item.kind,item.slug,JSON.stringify(item)).lastInsertRowid;
        run('DELETE FROM editing_drafts WHERE key=?',String(existing?.id||item.kind));
        log(user.name,existing?'İçerik düzenlendi':'İçerik eklendi',Number(id),existing);
        db.exec('COMMIT');
      } catch(error) {db.exec('ROLLBACK');throw error;}
      return redirect(res,'/panel/icerik/'+id+'?saved=1');
    }
    return page(entryEditor(existing||{kind:Object.hasOwn(kinds,params(url,'tur'))?params(url,'tur'):'haberler'},items,params(url,'saved')==='1'));
  }
  if(path==='/panel/onizleme'&&req.method==='GET') {
    const item=items.find(row=>row.id===Number(params(url,'id')));
    if(!item) fail(404,'İçerik bulunamadı.');
    return send(res,render({path:recordPath(item),lang:['en','zh'].includes(params(url,'lang'))?params(url,'lang'):'tr',zh:params(url,'lang')==='zh',items,settings,origin,preview:item}).html);
  }
  if(req.method==='GET'&&path==='/panel/liste'){
    const kind=params(url,'tur'),state=params(url,'durum'),q=params(url,'q').trim();
    const category=params(url,'kategori'),from=params(url,'baslangic'),until=params(url,'bitis');
    const missing=params(url,'eksik')==='1',sort=params(url,'sirala');
    const number=Math.max(1,Math.min(100000,Number.parseInt(params(url,'sayfa'),10)||1));
    const condition=`WHERE (?='' OR kind=?) AND (?='' OR json_extract(json,'$.status')=?) AND (?='trash' OR coalesce(json_extract(json,'$.status'),'draft')<>'trash')
      AND (?='' OR instr(lower(json_extract(json,'$.title')),lower(?))>0)
      AND (?='' OR json_extract(json,'$.category')=?)
      AND (?='' OR json_extract(json,'$.date')>=?) AND (?='' OR json_extract(json,'$.date')<=?)
      AND (?=0 OR coalesce(json_extract(json,'$.en'),'')='' OR coalesce(json_extract(json,'$.zh'),'')='' OR
      (coalesce(json_extract(json,'$.body'),'')<>'' AND (coalesce(json_extract(json,'$.bodyEn'),'')='' OR coalesce(json_extract(json,'$.bodyZh'),'')='')))`;
    const filters=[kind,kind,state,state,state,q,q,category,category,from,from,until,until,Number(missing)];
    const ordering={baslik:"json_extract(json,'$.title') COLLATE NOCASE",sira:"coalesce(json_extract(json,'$.order'),0)",tarih:"json_extract(json,'$.date') DESC"}[sort]||'id DESC';
    const count=get('SELECT count(*) AS total FROM records '+condition,...filters).total;
    const rows=all('SELECT id,json FROM records '+condition+' ORDER BY '+ordering+', id DESC LIMIT 20 OFFSET ?',...filters,(number-1)*20).map(row=>({...JSON.parse(row.json),id:row.id}));
    const go=n=>{const p=new URLSearchParams(url.search);p.set('sayfa',n);return '?'+e(p.toString());};
    return page('<h1>'+e(kinds[kind]?.[0]||'İçerikler')+'</h1>'+(kind==='yonetim'?boardOrder(items.filter(item=>item.kind==='yonetim'&&item.status!=='trash').sort((a,b)=>(a.order||0)-(b.order||0)||a.id-b.id)):'')+'<p><a class="cta" href="/panel/icerik?tur='+e(kind)+'">Yeni içerik ekle</a></p><form class="filters">'+(kind?'<input type="hidden" name="tur" value="'+e(kind)+'">':'')+(missing?'<input type="hidden" name="eksik" value="1">':'')+input('q','Başlık',q,'search')+input('kategori','Kategori',category)+input('baslangic','Başlangıç',from,'date')+input('bitis','Bitiş',until,'date')+
      '<label>Durum<select name="durum"><option value="">Tümü</option>'+Object.entries(statusLabels).map(([key,label])=>'<option value="'+key+'"'+(key===state?' selected':'')+'>'+label+'</option>').join('')+'</select></label><label>Sırala<select name="sirala"><option value="">Son eklenen</option>'+[['baslik','Başlık'],['tarih','Tarih'],['sira','Sıra']].map(([key,label])=>'<option value="'+key+'"'+(key===sort?' selected':'')+'>'+label+'</option>').join('')+'</select></label><button>Filtrele</button></form>'+recordsTable(rows,true)+'<nav class="filters">'+(number>1?'<a href="'+go(number-1)+'">Önceki</a>':'')+'<span>'+count+' kayıt</span>'+(number*20<count?'<a href="'+go(number+1)+'">Sonraki</a>':'')+'</nav>');
  }
  if(path!=='/panel'||req.method!=='GET')fail(404,'Panel sayfası bulunamadı.');
  const news=items.filter(item=>item.kind==='haberler'&&item.status!=='trash');
  const metrics=[['Toplam haber',news.length],['Yayındaki haber',news.filter(visible).length],['Taslak',items.filter(item=>item.status==='draft').length],['Faaliyet',items.filter(item=>item.kind==='faaliyetler'&&item.status!=='trash').length],['Yönetim kurulu',items.filter(item=>item.kind==='yonetim'&&visible(item)).length],['Okunmamış mesaj',get("SELECT count(*) n FROM messages WHERE coalesce(json_extract(json,'$.state'),'unread')='unread'").n],['Eksik çeviri',items.filter(item=>visible(item)&&(!languageComplete(item,'en')||!languageComplete(item,'zh'))).length],['Planlanan yayın',items.filter(item=>item.status==='scheduled'&&!visible(item)).length]];
  return page('<h1>Kontrol Paneli</h1><p>Hoş geldiniz, '+e(user.name)+' · '+e(new Intl.DateTimeFormat('tr-TR',{dateStyle:'long',timeZone:'Europe/Istanbul'}).format(new Date()))+'</p><div class="panel-stats">'+metrics.map(([label,value])=>'<div class="panel-card"><strong>'+value+'</strong>'+label+'</div>').join('')+'</div><div class="filters">'+[['haberler','Yeni Haber'],['faaliyetler','Yeni Faaliyet'],['yonetim','Üye Ekle'],['duyurular','Yeni Duyuru']].map(([key,label])=>'<a class="cta" href="/panel/icerik?tur='+key+'">'+label+'</a>').join('')+'<a href="/panel/medya">Görsel Yükle</a></div><h2>Son haberler</h2>'+recordsTable(news.slice(-5).reverse())+'<h2>Yayın takvimi</h2>'+recordsTable(items.filter(item=>item.status==='scheduled'&&!visible(item)).sort((a,b)=>a.publishAt.localeCompare(b.publishAt)).slice(0,8)));
}
const server=createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' https:; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; frame-src https://www.youtube-nocookie.com https://www.google.com; frame-ancestors 'none'; form-action 'self'; base-uri 'none'");
  try {
    const url=new URL(req.url,origin);
    if(url.origin!==origin) fail(400,'Geçersiz adres.');
    const lang=url.pathname.match(/^\/(zh|en)(?:\/|$)/)?.[1]||'tr';
    const zh=lang==='zh',prefix=lang==='tr'?'':'/'+lang;
    const path=(prefix?url.pathname.slice(3):url.pathname).replace(/\/+$/,'')||'/';
    const asset=path.slice(1);
    const media=path.match(/^\/medya\/([a-f0-9]{64})\.(png|jpg|webp|gif|pdf)$/);
    if(req.method==='GET'&&(files.has(asset)||media)) {
      let bytes;try {bytes=asset==='site.css'?publicStyles():readFileSync(media?join(data,'media',media[1]+'.'+media[2]):join(root,asset));} catch {fail(404,'Dosya bulunamadı.');}
      if(media?.[2]==='pdf')res.setHeader('Content-Disposition','attachment');
      res.setHeader('Cache-Control',media?'public, max-age=31536000, immutable':'public, max-age=3600');
      return send(res,bytes,200,media?mime[media[2]]:files.get(asset));
    }
    const items=content(), settings=currentConfig();
    if(!prefix&&/^\/panel(?:\/|$)/.test(path)) return await panel(req,res,url,path,items,settings);
    const publicItems=items.filter(item=>visible(item)&&!['kategoriler','etiketler'].includes(item.kind));
    if(req.method==='POST'&&path==='/iletisim') {
      const fields=await form(req,32_000);
      if(!limits('contact:'+req.socket.remoteAddress,8,600_000)) fail(429,'Bir süre sonra tekrar deneyin.');
      const row=Object.fromEntries(contactFields.map(key=>[key,text(fields,key)]));
      const policy=publicItems.find(item=>item.slug==='kvkk');
      const valid=(!policy||fields.has('consent'))&&row.organization.length<=160&&row.name.length>=2&&row.name.length<=120&&row.email.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)&&row.subject.length>=2&&row.subject.length<=160&&row.phone.length<=40&&row.message.length>=10&&row.message.length<=5000;
      if(valid&&!text(fields,'website')) run('INSERT INTO messages(created,json) VALUES(?,?)',new Date().toISOString(),JSON.stringify(row));
      if(valid) return redirect(res,prefix+'/iletisim?gonderildi=1');
      return send(res,render({path,zh,lang,items:publicItems,settings,origin,contact:{error:true,row}}).html,422);
    }
    if(req.method!=='GET') fail(405,'İstek yöntemi desteklenmiyor.');
    if(settings.maintenance)return send(res,'<!doctype html><meta charset=utf-8><h1>Site bakımda / Site under maintenance / 网站维护中</h1>',503);
    if(path==='/robots.txt') return send(res,'User-agent: *\nDisallow: /panel\nSitemap: '+origin+'/sitemap.xml\n',200,'text/plain');
    if(path==='/sitemap.xml') {
      const archives=['/','/iletisim',...Object.keys(kinds).filter(key=>!['sayfa','kategoriler','etiketler'].includes(key)).map(key=>'/'+key)];
      const urls=['tr','en','zh'].flatMap(language=>{
        const base=language==='tr'?'':'/'+language;
        return [...archives,...publicItems.filter(item=>!item.noindex&&languageComplete(item,language)).map(recordPath)].map(url=>base+url);
      });
      return send(res,'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...new Set(urls)].map(path=>'<url><loc>'+e(origin+path)+'</loc></url>').join('')+'</urlset>',200,'application/xml');
    }
    const old=path==='/etkinlikler'?'/faaliyetler':path==='/ozel-haber'?'/haberler?ozel=1':path==='/foto-galeri'?'/galeri':'';
    if(old) return redirect(res,prefix+old,301);
    const slug=path.split('/').at(-1);
    const alias=get('SELECT record FROM aliases WHERE slug=?',slug);
    const moved=publicItems.find(item=>item.id===alias?.record||(item.slug===slug&&path==='/'+slug&&item.kind!=='sayfa'));
    if(moved&&languageComplete(moved,lang)) return redirect(res,prefix+recordPath(moved),301);
    const result=render({path,zh,lang,items:publicItems,settings,origin,filters:url.searchParams,contact:{sent:params(url,'gonderildi')==='1'}});
    return send(res,result.html,result.status);
  } catch(error) {
    if(!error.status) console.error(error);
    if(!res.headersSent) send(res,'<!doctype html><meta charset="utf-8"><h1>'+e(error.status||500)+'</h1><p>'+e(error.status?error.message:'İstek işlenemedi.')+'</p><a href="/">Ana sayfa</a>',error.status||500);
    else res.end();
  }
});
server.requestTimeout=30_000;
server.listen(port,process.env.HOST||'127.0.0.1',()=>console.log('Dernek sitesi: '+origin));
