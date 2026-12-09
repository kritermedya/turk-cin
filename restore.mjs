import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { gunzipSync } from 'node:zlib';

const [, , archive, directory]=process.argv;
if(!archive||!directory)throw Error('Kullanım: node restore.mjs YEDEK.json.gz YENİ_VERİ_DİZİNİ');
const target=resolve(directory);
if(existsSync(target))throw Error('Geri yükleme için henüz oluşturulmamış bir dizin seçin.');
const snapshot=JSON.parse(gunzipSync(readFileSync(archive),{maxOutputLength:512*1024*1024}));
if(snapshot.version!==1||!snapshot.settings||!['records','aliases','messages','audit','media','files'].every(key=>Array.isArray(snapshot[key])))throw Error('Yedek biçimi geçersiz.');
const files=snapshot.files.map(file=>{
  if(typeof file.name!=='string'||!/^[a-f0-9]{64}\.(png|jpg|webp|gif|pdf)$/.test(file.name))throw Error('Geçersiz medya adı.');
  const bytes=Buffer.from(file.data,'base64');
  if(createHash('sha256').update(bytes).digest('hex')!==file.name.split('.')[0])throw Error('Medya doğrulaması başarısız.');
  return {name:file.name,bytes};
});
mkdirSync(target,{mode:0o700});
mkdirSync(join(target,'media'),{mode:0o700});
const db=new DatabaseSync(join(target,'association.sqlite'));
db.exec('PRAGMA foreign_keys=ON; BEGIN IMMEDIATE;');
const restore={
  records:['id','kind','slug','json'],
  aliases:['slug','record'],
  messages:['id','created','json'],
  audit:['id','created','actor','action','record','snapshot'],
  media:['name','label','alt','folder','created','size']
};
try{
  for(const file of ['001-initial.sql','002-editing-drafts.sql'])db.exec(readFileSync(new URL('./'+file,import.meta.url),'utf8'));
  db.prepare('INSERT INTO settings VALUES(1,?)').run(JSON.stringify(snapshot.settings));
  for(const [table,columns] of Object.entries(restore)){
    const statement=db.prepare('INSERT INTO '+table+' ('+columns.join(',')+') VALUES ('+columns.map(()=>'?').join(',')+')');
    for(const row of snapshot[table])statement.run(...columns.map(column=>row[column]??null));
  }
  for(const {name,bytes} of files)writeFileSync(join(target,'media',name),bytes,{mode:0o600,flag:'wx'});
  db.exec('PRAGMA user_version=2; COMMIT;');
}catch(error){
  db.exec('ROLLBACK');
  throw new Error('Geri yükleme tamamlanamadı. Oluşan dizini kullanmayın.',{cause:error});
}finally{
  db.close();
}
console.log('Yedek yeni dizine geri yüklendi. Bu dizin için yeni yönetici parolası oluşturun.');
