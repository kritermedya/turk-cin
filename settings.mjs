import { config, kinds } from './content.mjs';
import { e, safe } from './views.mjs';
import { input } from './panel.mjs';

const main = [
  ['name','Site adı (TR)'],['nameEn','Site adı (EN)'],['nameZh','Site adı (中文)'],['shortName','Kısa ad'],
  ['tagline','Slogan (TR)'],['taglineEn','Slogan (EN)'],['taglineZh','Slogan (中文)'],
  ['logo','Ana logo'],['darkLogo','Koyu tema logosu'],['mobileLogo','Mobil logo'],['favicon','Favicon adresi'],
  ['primaryColor','Ana renk'],['accentColor','Altın vurgu rengi'],['copyright','Telif metni'],['footerNote','Footer açıklaması','area'],
  ['ogImage','Varsayılan paylaşım görseli'],['analyticsId','Analitik kimliği']
];
const schemas = {
  socials: ['instagram','facebook','x','linkedin','youtube'],
  slides:[['title','Başlık (TR)'],['en','Başlık (EN)'],['zh','Başlık (中文)'],['summary','Açıklama (TR)','area'],['summaryEn','Açıklama (EN)','area'],['summaryZh','Açıklama (中文)','area'],['image','Masaüstü görseli'],['mobile','Mobil görsel'],['background','Arka plan görseli'],['alt','Görsel açıklaması'],['href','Buton adresi'],['button','Buton (TR)'],['buttonEn','Buton (EN)'],['buttonZh','Buton (中文)'],['href2','İkinci buton adresi'],['button2','İkinci buton (TR)'],['button2En','İkinci buton (EN)'],['button2Zh','İkinci buton (中文)'],['duration','Geçiş süresi (ms)','number'],['start','İlk gün','date'],['end','Son gün','date'],['active','Etkin','checkbox']],
  offices:[['title','Ofis adı (TR)'],['en','Ofis adı (EN)'],['zh','Ofis adı (中文)'],['address','Adres'],['phone','Telefon'],['email','E-posta','email'],['whatsapp','WhatsApp bağlantısı'],['map','Harita bağlantısı'],['hours','Çalışma saatleri']],
  modules:[['key','Bölüm'],['title','Başlık (TR)'],['en','Başlık (EN)'],['zh','Başlık (中文)'],['summary','Açıklama (TR)'],['summaryEn','Açıklama (EN)'],['summaryZh','Açıklama (中文)'],['image','Görsel'],['limit','İçerik sayısı','number'],['active','Etkin','checkbox'],['desktop','Masaüstü','checkbox'],['mobile','Mobil','checkbox']],
  menu:[['url','Sayfa adresi'],['tr','Menü adı (TR)'],['en','Menü adı (EN)'],['zh','Menü adı (中文)'],['parent','Üst menünün adresi']],
  footer:[['url','Sayfa adresi'],['tr','Menü adı (TR)'],['en','Menü adı (EN)'],['zh','Menü adı (中文)'],['parent','Üst menünün adresi']]
};
const captions={slides:'Slider Yönetimi',offices:'İletişim Bilgileri',modules:'Anasayfa Yönetimi',menu:'Menü Yönetimi',footer:'Footer Yönetimi',socials:'Sosyal Medya Hesapları'};
const moduleNames={'baskanin-mesaji':'Başkanın Mesajı','biz-kimiz':'Dernek Tanıtımı',...Object.fromEntries(Object.entries(kinds).map(([key,[label]])=>[key,label]))};
const moduleKeys=Object.keys(moduleNames).filter(key=>!['sayfa','kategoriler','etiketler'].includes(key));
const check=(key,label,value)=>'<label class="checkbox"><input type="checkbox" name="'+key+'"'+(value?' checked':'')+'> '+e(label)+'</label>';
const navRows=(rows,parent='')=>rows.flatMap(([url,tr,zh,en,children])=>[{url,tr,zh,en:Array.isArray(en)?'':en,parent},...navRows(Array.isArray(en)?en:children||[],url)]);
const moduleRows=settings=>{const active=settings.modules.map(item=>typeof item==='string'?{key:item,active:true,desktop:true,mobile:true}:item);return [...active,...moduleKeys.filter(key=>!active.some(item=>item.key===key)).map(key=>({key,active:false,desktop:true,mobile:true}))];};
const rowMarkup=(section,row={},index='__index__')=>'<fieldset class="panel-card" data-setting-row><legend>'+e(section==='modules'?moduleNames[row.key]||row.key:'Kayıt')+'</legend><div class="form-grid">'+schemas[section].map(([key,label,type])=>{
  const name='row_'+index+'_'+key;
  if(section==='modules'&&key==='key')return '<input type="hidden" name="'+name+'" value="'+e(row.key)+'">';
  return type==='checkbox'?check(name,label,row[key]):input(name,label,row[key],type);
}).join('')+'</div><input type="hidden" name="rows" value="'+index+'"><div class="panel-actions"><button type="button" data-move="-1">↑ Yukarı</button><button type="button" data-move="1">↓ Aşağı</button>'+(section==='modules'?'':'<button type="button" data-remove>Satırı kaldır</button>')+'</div></fieldset>';

export function settingScreen(section,settings) {
  if(section==='socials')return '<h1>'+captions[section]+'</h1><form class="panel-card" method="post">'+schemas.socials.map(key=>input(key,key,settings.socials[key],'url')).join('')+'<button class="cta">Kaydet</button></form>';
  if(Object.hasOwn(schemas,section)){
    const rows=section==='modules'?moduleRows(settings):['menu','footer'].includes(section)?navRows(settings[section]):settings[section];
    return '<h1>'+captions[section]+'</h1><form method="post" data-settings-rows><div data-rows>'+rows.map((row,i)=>rowMarkup(section,row,i)).join('')+'</div>'+
      (section==='modules'?'':'<template data-row-template>'+rowMarkup(section)+'</template><button type="button" data-add-row>Kayıt ekle</button>')+'<button class="cta">Kaydet</button></form>';
  }
  return '<h1>Genel Ayarlar</h1><form method="post" class="panel-card"><div class="form-grid">'+main.map(([key,label,type])=>input(key,label,settings[key],type)).join('')+
    '<label>Eksik çeviri<select name="missing"><option value="hide">İçeriği gösterme</option><option value="notice"'+(settings.missing==='notice'?' selected':'')+'>Çeviri hazırlanıyor bildirimi</option></select></label>'+
    check('opening','Açılış animasyonu',settings.opening)+check('maintenance','Bakım modu',settings.maintenance)+check('sitemap','Site haritası bağlantısı',settings.sitemap)+'</div><button class="cta">Kaydet</button></form>';
}

export function readSettings(section,form,settings,fail){
  const get=key=>String(form.get(key)??'').trim();
  const validate=(row,keys)=>{
    for(const key of keys)if(row[key]&&!safe(row[key]))fail(400,'Geçerli bir bağlantı adresi girin.');
    return row;
  };
  if(section==='socials')return {...settings,socials:validate(Object.fromEntries(schemas.socials.map(key=>[key,get(key)])),schemas.socials)};
  if(!Object.hasOwn(schemas,section)){
    const values=validate(Object.fromEntries(main.map(([key])=>[key,get(key)])),['logo','mobileLogo','darkLogo','favicon','ogImage']);
    for(const [key,fallback] of Object.entries(config))if(key.startsWith('name')&&!values[key])values[key]=fallback;
    return {...settings,...values,missing:get('missing')==='notice'?'notice':'hide',...Object.fromEntries(['opening','maintenance','sitemap'].map(key=>[key,form.has(key)]))};
  }
  const indices=form.getAll('rows');
  if(indices.length>200||indices.some(index=>!/^\d+$/.test(index)))fail(400,'Geçersiz satır bilgisi.');
  const result=indices.map(index=>Object.fromEntries(schemas[section].map(([key,,type])=>{
    const field='row_'+index+'_'+key;
    return [key,type==='checkbox'?form.has(field):type==='number'?(Number(get(field))||0):get(field)];
  })));
  if(section==='menu'||section==='footer'){
    const roots=result.filter(row=>!row.parent);
    if(result.some(row=>!row.tr||!(safe(row.url)||/^[-a-z0-9]+$/.test(row.url))||row.parent&&!roots.some(root=>root.url===row.parent)))fail(400,'Menü adı, bağlantısı veya üst menü adresi geçersiz.');
    const nav=row=>[row.url,row.tr,row.zh,row.en];
    return {...settings,[section]:roots.map(row=>{
      const children=result.filter(child=>child.parent===row.url).map(nav);
      return children.length?[...nav(row),children]:nav(row);
    })};
  }
  if(section==='slides')result.forEach(row=>validate(row,['image','mobile','background','href','href2']));
  if(section==='offices')result.forEach(row=>validate(row,['map','whatsapp']));
  if(section==='modules'&&result.some(row=>!moduleKeys.includes(row.key)))fail(400,'Geçersiz anasayfa bölümü.');
  return {...settings,[section]:result};
}
