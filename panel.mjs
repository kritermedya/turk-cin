import { kinds } from './content.mjs';
import { e, safe } from './views.mjs';

export const translations = ['title','summary','body','spot','seoTitle','seoDescription','canonical','alt','position','bio','agenda'];
export const localizedKey = (key, lang) => lang==='tr'?key:key==='title'?lang:key+(lang==='en'?'En':'Zh');
export const fields = [
  ['slug','Kalıcı adres'],['image','Kapak veya portre adresi'],['focus','Kapak odak noktası (left, center, right, top, bottom)'],['ogImage','Paylaşım görseli'],['order','Sıra','number'],
  ['date','Yayın tarihi','date'],['publishAt','Planlanan yayın (TSİ)','datetime-local'],
  ['category','Kategori'],['tags','Etiketler'],['author','Yazar'],['source','Kaynak'],['link','Kaynak bağlantısı'],['video','YouTube bağlantısı'],
  ['eventDate','Başlangıç tarihi','date'],['startTime','Başlangıç saati','time'],['endDate','Bitiş tarihi','date'],['endTime','Bitiş saati','time'],
  ['country','Ülke'],['city','Şehir'],['location','Adres'],['map','Harita bağlantısı'],['organizer','Organizatör'],['partners','İş birliği yapılan kurumlar'],
  ['participants','Katılımcılar'],['speakers','Konuşmacılar'],['attachment','Belge bağlantısı'],['registration','Başvuru bağlantısı'],
  ['eventStatus','Faaliyet durumu','event'],['name','Ad ve soyad'],['fullImage','Boydan fotoğraf'],['signedImage','İmza görseli'],
  ['bio','Öz geçmiş','area'],['email','E-posta','email'],['social','Sosyal medya bağlantısı'],['organization','Kurum'],['related','İlgili içerik adresleri','area']
];
const common=['slug','image','focus','ogImage','order'];
const publication=['date','publishAt'];
const selected={
  haberler:[...publication,'category','tags','author','source','link','video','related'],
  faaliyetler:[...publication,'category','eventDate','startTime','endDate','endTime','country','city','location','map','organizer','partners','participants','speakers','agenda','attachment','registration','eventStatus','video','related'],
  duyurular:[...publication,'link','attachment'], yonetim:['position','fullImage','email','social','eventDate','endDate','bio'],
  'onursal-uyelik':['position','organization','country','eventDate','bio'], ortaklar:['link','country'],
  galeri:['date','related'], sayfa:['name','position','signedImage','fullImage','bio','social','attachment'], kategoriler:[], etiketler:[]
};
export const statusLabels={draft:'Taslak',published:'Yayında',scheduled:'Planlandı',archived:'Arşiv',trash:'Çöp kutusu'};
const groups=[
  ['Genel',[['/panel/bildirimler','Bildirimler']]],
  ['İçerik yönetimi',[['/panel/liste?tur=haberler','Haberler'],['/panel/liste?tur=faaliyetler','Faaliyetler'],['/panel/liste?tur=duyurular','Duyurular'],['/panel/liste?tur=kategoriler','Kategoriler'],['/panel/liste?tur=etiketler','Etiketler']]],
  ['Kurumsal yönetim',[['/panel/sabit?slug=biz-kimiz','Biz Kimiz?'],['/panel/sabit?slug=baskanin-mesaji','Başkanın Mesajı'],['/panel/liste?tur=sayfa','Kurumsal Sayfalar'],['/panel/liste?tur=yonetim','Yönetim Kurulu'],['/panel/liste?tur=onursal-uyelik','Onursal Üyeler'],['/panel/liste?tur=ortaklar','İş Birliği Yapılan Kurumlar']]],
  ['Görünüm ve medya',[['/panel/ayarlar?bolum=modules','Anasayfa'],['/panel/ayarlar?bolum=slides','Slider'],['/panel/ayarlar?bolum=menu','Menü'],['/panel/medya','Medya Kütüphanesi'],['/panel/liste?tur=galeri','Fotoğraf Galerisi'],['/panel/ayarlar?bolum=footer','Footer']]],
  ['İletişim',[['/panel/mesajlar','Gelen Mesajlar'],['/panel/ayarlar?bolum=offices','İletişim Bilgileri'],['/panel/ayarlar?bolum=socials','Sosyal Medya Hesapları']]],
  ['Sistem',[['/panel/ayarlar','Genel Ayarlar'],['/panel/liste?eksik=1','Eksik Çeviriler'],['/panel/gecmis','İşlem Geçmişi'],['/panel/yedek','Yedekleme'],['/panel/liste?durum=trash','Çöp Kutusu']]]
];
const href=(url,label)=>'<a href="'+e(url)+'">'+e(label)+'</a>';
export function panelLayout(body,user) {
  if(!user)return '<main class="panel-login"><img src="/dernek-logo.png" width="84" height="84" alt="">'+body+'</main>';
  return '<div class="panel-shell"><aside class="panel-sidebar" id="panel-sidebar"><a class="panel-brand" href="/panel"><img src="/dernek-logo.png" alt="" width="38" height="38"> Dernek Yönetimi</a><a href="/panel">Kontrol Paneli</a>'+
    groups.map(([label,links])=>'<details open><summary>'+e(label)+'</summary>'+links.map(([url,text])=>href(url,text)).join('')+'</details>').join('')+
    href('/','Siteyi Görüntüle')+'<form method="post" action="/panel/cikis"><button>Güvenli Çıkış</button></form></aside><div class="panel-page"><header class="panel-bar"><button type="button" aria-controls="panel-sidebar" aria-expanded="true" data-sidebar>☰ <span>Menü</span></button><form action="/panel/liste"><input aria-label="İçerik ara" name="q" type="search" placeholder="İçerik ara…"></form><button type="button" data-theme-choice="dark">Koyu</button><button type="button" data-theme-choice="light">Açık</button><span>'+e(user.name)+'</span></header><main class="panel-main">'+body+'</main></div></div>';
}
const checkbox=(name,label,value)=>'<label class="checkbox"><input name="'+name+'" type="checkbox"'+(value?' checked':'')+'> '+e(label)+'</label>';
export function input(key,label,value,type='text',required=false) {
  const control=type==='area'?'<textarea name="'+key+'" rows="'+(key.startsWith('body')?13:4)+'">'+e(value)+'</textarea>':
    type==='event'?'<select name="'+key+'"><option value="">Otomatik</option>'+['Yaklaşan','Devam ediyor','Tamamlandı','Ertelendi','İptal edildi'].map(option=>'<option'+(option===value?' selected':'')+'>'+option+'</option>').join('')+'</select>':
    '<input name="'+key+'" type="'+type+'" value="'+e(value)+'"'+(required?' required':'')+'>';
  return '<label>'+e(label)+(required?' *':'')+control+'</label>';
}
export function entryEditor(item,items,saved) {
  const display=key=>key==='publishAt'&&item[key]?new Date(Date.parse(item[key])+10800000).toISOString().slice(0,16):Array.isArray(item[key])?item[key].join('\n'):item[key];
  const tab=(lang,label)=>'<details class="panel-card"'+(lang==='tr'?' open':'')+'><summary>'+label+' · '+(item[localizedKey('title',lang)]&&(!item.body||item[localizedKey('body',lang)])?'Hazır':'Eksik')+'</summary><div class="form-grid">'+
    [['title','Başlık'],['spot','Spot'],['summary','Kısa özet','area'],['body','İçerik','area'],['seoTitle','SEO başlığı'],['seoDescription','SEO açıklaması'],['canonical','Canonical URL'],['alt','Alternatif metin'],...(['sayfa','yonetim','onursal-uyelik'].includes(item.kind)?[['position','Görev / unvan'],['bio','Öz geçmiş','area']]:[]),...(item.kind==='faaliyetler'?[['agenda','Program akışı','area']]:[])].map(([key,label,type])=>{
      const localeKey=localizedKey(key,lang);
      return (key==='body'?'<div class="panel-body-field"><div class="editor-tools" data-editor="'+localeKey+'"><button type="button" data-format="bold"><b>B</b></button><button type="button" data-format="italic"><i>İ</i></button><button type="button" data-format="heading">Başlık</button><button type="button" data-format="list">Liste</button></div>':'')+input(localeKey,label,item[localeKey],type,lang==='tr'&&key==='title')+(key==='body'?'</div>':'');
    }).join('')+(lang==='tr'?'':'<button type="button" data-copy-language="'+lang+'">Türkçe alanlardan kopyala</button>')+'</div></details>';
  return '<nav class="panel-path">'+href('/panel','Kontrol Paneli')+' / '+href('/panel/liste?tur='+item.kind,kinds[item.kind]?.[0]||'İçerikler')+'</nav><h1>'+e(item.title||'Yeni içerik')+'</h1>'+
    (saved?'<p class="notice" role="status">İçerik kaydedildi.</p>':'')+
    (item.id?'<div class="filters">'+[['tr','Türkçe'],['en','İngilizce'],['zh','Çince']].map(([lang,text])=>href('/panel/onizleme?id='+item.id+'&lang='+lang,text+' önizleme')).join('')+href('/panel/gecmis?id='+item.id,'Düzenleme geçmişi')+'</div>':'')+
    '<form class="panel-entry" data-entry="'+e(item.id||item.kind||'new')+'" method="post" enctype="multipart/form-data"><label>İçerik türü<select name="kind">'+Object.entries(kinds).filter(([key])=>!item.id||key===item.kind).map(([key,[label]])=>'<option value="'+key+'"'+(key===item.kind?' selected':'')+'>'+e(label)+'</option>').join('')+'</select></label>'+
    tab('tr','Türkçe')+tab('en','English')+tab('zh','简体中文')+
    '<section class="panel-card"><h2>Ayrıntılar</h2><div class="form-grid">'+fields.filter(([key])=>[...common,...(selected[item.kind]||[])].includes(key)).map(([key,label,type])=>input(key,label,display(key),type,key==='slug'&&Boolean(item.id))).join('')+
    '<label>Kapak yükle<input name="cover" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></label><label>Albüm fotoğrafları<input name="photosUpload" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif"></label>'+
    input('photos','Fotoğraflar (satır başına adres | açıklama)',item.photos?.map(photo=>photo.src+' | '+photo.alt).join('\n'),'area')+
    '<label>Durum<select name="status">'+Object.entries(statusLabels).map(([key,label])=>'<option value="'+key+'"'+(key===item.status?' selected':'')+'>'+label+'</option>').join('')+'</select></label>'+
    checkbox('featured','Anasayfada öne çıkar',item.featured)+checkbox('hiddenHome','Anasayfada gizle',item.hiddenHome)+checkbox('pinned','Sabitle',item.pinned)+checkbox('headline','Manşete ekle',item.headline)+checkbox('noindex','Arama motorlarından gizle',item.noindex)+checkbox('showEmail','E-posta adresini herkese göster',item.showEmail)+'</div></section>'+
    '<details class="panel-card"><summary>Google ve sosyal medya önizlemesi</summary><section data-seo-preview><p data-seo-url>'+e(item.canonical||item.slug)+'</p><h2 data-seo-title>'+e(item.seoTitle||item.title)+'</h2><p data-seo-summary>'+e(item.seoDescription||item.summary)+'</p>'+ (safe(item.ogImage||item.image)?'<img width="240" src="'+e(safe(item.ogImage||item.image))+'" alt="">':'')+'</section></details>'+
    '<div class="panel-actions"><button class="cta">Kaydet</button><span aria-live="polite" data-draft-status></span></div></form>'+
    (item.id?'<form method="post" action="/panel/islem/'+item.id+'" class="panel-actions"><button name="action" value="duplicate">Çoğalt</button>'+(item.status==='trash'?'<button name="action" value="restore">Geri yükle</button><button name="action" value="delete" data-confirm="İçerik kalıcı olarak silinsin mi?">Kalıcı sil</button>':'<button name="action" value="trash" data-confirm="İçerik çöp kutusuna taşınsın mı?">Çöp kutusuna taşı</button>')+'</form>':'');
}
export function recordsTable(rows,bulk=false) {
  if(!rows.length)return '<p class="panel-card">İçerik bulunamadı.</p>';
  return (bulk?'<form method="post" action="/panel/toplu">':'')+'<div class="panel-table"><table><thead><tr>'+(bulk?'<th scope="col">Seç</th>':'')+'<th>Başlık</th><th>Kategori</th><th>Yazar</th><th>Tarih</th><th>Yayın durumu</th><th>Diller</th><th>Sıra</th></tr></thead><tbody>'+
    rows.map(row=>'<tr>'+(bulk?'<td><input type="checkbox" name="id" value="'+row.id+'" aria-label="'+e(row.title)+' kaydını seç"></td>':'')+'<td>'+(safe(row.image)?'<img loading="lazy" width="38" height="38" src="'+e(safe(row.image))+'" alt="">':'')+href('/panel/icerik/'+row.id,row.title)+'</td><td>'+e(row.category)+'</td><td>'+e(row.author)+'</td><td>'+e(row.date||row.eventDate)+'</td><td>'+e(statusLabels[row.status==='scheduled'&&Date.parse(row.publishAt)<=Date.now()?'published':row.status])+'</td><td>TR'+(row.en&&(!row.body||row.bodyEn)?' · EN':'')+(row.zh&&(!row.body||row.bodyZh)?' · 中文':'')+'</td><td>'+e(row.order||0)+'</td></tr>') .join('')+'</tbody></table></div>'+(bulk?'<div class="panel-actions"><label>Seçilen kayıtlar<select name="action"><option value="archived">Arşivle</option><option value="trash">Çöp kutusuna taşı</option><option value="draft">Taslağa al / geri yükle</option></select></label><button data-confirm="Seçilen kayıtlara bu işlem uygulansın mı?">Uygula</button></div></form>':'');
}

export function boardOrder(rows){
  return '<details class="panel-card"><summary>Üyeleri sırala</summary><form method="post" action="/panel/sirala" data-settings-rows><div data-rows>'+
    rows.map(row=>'<fieldset class="panel-card" data-setting-row><legend>'+e(row.title)+'</legend><input type="hidden" name="id" value="'+row.id+'"><div class="panel-actions"><button type="button" data-move="-1">↑ Yukarı</button><button type="button" data-move="1">↓ Aşağı</button></div></fieldset>').join('')+
    '</div><button class="cta">Sırayı kaydet</button></form></details>';
}
