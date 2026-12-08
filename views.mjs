import { existsSync, readFileSync } from 'node:fs';
import { activityMedia, kinds } from './content.mjs';

export const camptonFiles=['regular','medium','semibold','bold'].map(weight=>'campton-'+weight+'.woff2')
  .filter(file=>existsSync(new URL(file,import.meta.url)));
export const publicStyles=()=>readFileSync(new URL('./site.css',import.meta.url),'utf8')
  .replace(/^@font-face.*$/gm,rule=>camptonFiles.some(file=>rule.includes(file))?rule:'');

const opening=readFileSync(new URL('./opening.html',import.meta.url),'utf8');
export const e=(value='')=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export function safe(value) {
  if(typeof value!=='string'||/[\u0000-\u0020\\]/.test(value)) return '';
  if(/^\/(?!\/)/.test(value)) return value;
  try {const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password?url.href:'';}catch{return '';}
}
const mark='<svg class="mark" viewBox="0 0 100 64" aria-hidden="true"><circle cx="31" cy="32" r="28"/><circle cx="69" cy="32" r="28"/><ellipse cx="69" cy="32" rx="14" ry="28"/><path d="M69 4v56M41 32h56M48 16q20 13 42 0M48 48q20-13 42 0"/></svg>';
const icons={
  instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  facebook:'<path d="M14 22v-8h3l.5-4H14V8c0-1 .5-2 2-2h2V3h-3c-3 0-5 2-5 5v2H7v4h3v8"/>',
  x:'<path d="M4 3h4l12 18h-4zM20 3 4 21"/>',
  linkedin:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 10v7m0-10h.01M11 17v-7m0 3c0-4 6-4 6 0v4"/>',
  youtube:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>',
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  moon:'<path d="M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11z"/>',
  science:'<path d="m5 13 8-9 4 4-8 9zm8-9 2-2 4 4-2 2m-10 8-2 2m10-9a6 6 0 0 1-4 11H4m-2 2h20"/>',
  economy:'<path d="M3 22v-5h4v5zm7 0v-8h4v8zm7 0V9h4v13zM2 13Q12 10 21 2m-5 0h5v5"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  cooperation:'<path d="m2 12 4-7 5 3 4-2 7 6-4 6-5 2-7-5m2-4 4-3m1 6 4 4m-2-7 4 4"/>',
  culture:'<path d="M2 21h20M4 21v-8m16 8v-8M2 13q5-1 6-4h8q1 3 6 4zm4-5q5-1 6-6 1 5 6 6zm3 13v-5h6v5"/>'
};
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
const flower=opening.match(/<svg class="branch"[\s\S]*?<\/svg>/)[0];
const decoration=(key)=>flower.replace('class="branch"','class="decoration"').replaceAll('flower','flower-'+key);
const pathOf=item=>item.kind==='sayfa'?'/'+item.slug:'/'+item.kind+'/'+item.slug;
const picture=(source,alt='',extra='')=>safe(source)?'<img src="'+e(safe(source))+'" alt="'+e(alt)+'" '+extra+'>':'';
const desc=(value)=>e(value).replaceAll('\n\n','</p><p>').replaceAll('\n','<br>');
const tbl=(a,b,z)=>z?b:a;
const absolute=(value,origin)=>safe(value)?new URL(value,origin).href:'';
const embed=value=>{
  if(!safe(value))return '';
  const url=new URL(value,'https://example.invalid');
  const id=url.hostname==='youtu.be'?url.pathname.slice(1):['youtube.com','www.youtube.com','www.youtube-nocookie.com'].includes(url.hostname)?url.searchParams.get('v')||url.pathname.match(/^\/embed\/([^/]+)$/)?.[1]:'';
  return /^[\w-]{11}$/.test(id||'')?'https://www.youtube-nocookie.com/embed/'+id:'';
};
function shell({name,title,summary,canonical,alt,og='',zh=false,body,noindex=false}) {
  return '<!doctype html><html lang="'+(zh?'zh-Hans':'tr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#9B101B"><title>'+e(title?title+' · '+name:name)+'</title><meta name="description" content="'+e(summary||name)+'"><meta property="og:title" content="'+e(title||name)+'"><meta property="og:description" content="'+e(summary||name)+'"><meta property="og:type" content="website">'+(canonical?'<link rel="canonical" href="'+e(canonical)+'"><meta property="og:url" content="'+e(canonical)+'">':'')+(alt||'')+(og?'<meta property="og:image" content="'+e(og)+'">':'')+(noindex?'<meta name="robots" content="noindex">':'')+'<link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/opening.css"><script src="/site.js" defer></script></head><body>'+body+'</body></html>';
}

export function render({path,zh,items,settings:s,origin,filters=new URLSearchParams(),contact={},preview}) {
  const name='Türkiye Çin Dostluk Vakfı';
  const localized=zh?'土耳其中国友好基金会':name;
  const t=(a,b)=>tbl(a,b,zh);
  const href=url=>safe(url)?.startsWith('/')?(zh?'/zh':'')+safe(url):safe(url);
  const published=items.filter(item=>item.status==='published');
  const all=kind=>published.filter(item=>item.kind===kind).sort((a,b)=>(a.order||0)-(b.order||0)||(b.date||'').localeCompare(a.date||'')||b.id-a.id);
  const pick=(item,field='title')=>zh?(item[field==='title'?'zh':field+'Zh']||item[field]):item[field];
  const fmt=date=>date?new Intl.DateTimeFormat(zh?'zh-CN':'tr-TR',{dateStyle:'long',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z')):'';
  const link=(url,label,cls='')=>safe(url)?'<a'+(cls?' class="'+cls+'"':'')+' href="'+e(href(url))+'">'+e(label)+'</a>':'';
  const item=preview||published.find(record=>path===pathOf(record));
  const socialNames={instagram:'Instagram',facebook:'Facebook',x:'X',linkedin:'LinkedIn',youtube:'YouTube'};
  const socials='<div class="socials">'+Object.entries(socialNames).filter(([key])=>safe(s.socials[key])?.startsWith('https://')).map(([key,label])=>'<a href="'+e(safe(s.socials[key]))+'" aria-label="'+label+'">'+icon(key)+'</a>').join('')+'</div>';
  const officeCards=(maps=false)=>s.offices.map(office=>'<section><h3>'+e(t(office.title,office.zh||office.title))+'</h3><p>'+e(office.address)+'</p>'+(office.phone?'<a href="tel:'+e(String(office.phone).replace(/[^+0-9]/g,''))+'">'+e(office.phone)+'</a>':'')+(office.email?'<p><a href="mailto:'+e(office.email)+'">'+e(office.email)+'</a></p>':'')+(maps?'<p><a href="https://www.google.com/maps/search/?api=1&amp;query='+encodeURIComponent(office.address)+'">'+t('Haritada aç','在地图中打开')+'</a></p>':'')+'</section>').join('');
  const optional=['video','roportaj','biyografi','anket'].filter(kind=>all(kind).length).map(kind=>['/'+kind,...kinds[kind]]);
  const nav=(rows,depth=0)=>rows.map(([url,tr,cn,children])=>{
    if(children&&!depth) return '<details class="nav-dropdown"><summary'+(children.some(([target])=>path===target||path.startsWith(target+'/'))?' class="active"':'')+'>'+e(t(tr,cn||tr))+'</summary><div>'+nav(children,1)+'</div></details>';
    const active=url==='/'?path==='/':path===url||path.startsWith(url+'/');
    return safe(url)?'<a '+(active?'class="active" aria-current="'+(path===url?'page':'location')+'"':'')+' href="'+e(href(url))+'">'+e(t(tr,cn||tr))+'</a>':'';
  }).join('');
  const featureMenu=s.menu.map(row=>row[0]==='/faaliyetler'&&!row[3]&&all('faaliyetler').length&&!s.sitemap
    ? [...row, [['/faaliyetler','Tüm Faaliyetler','全部活动'], ...Array.from(new Set(all('faaliyetler').map(entry=>entry.category).filter(Boolean))).map(category=>['/faaliyetler?kategori='+encodeURIComponent(category),category,category])]]
    : row);
  const langPath=(language)=>((language==='zh'?'/zh':'')+path)+([...filters].length?'?'+filters.toString():'');
  const theme='<div class="theme"><button data-theme-choice="light" type="button" aria-label="'+t('Açık tema','浅色主题')+'">'+icon('sun')+'</button><button data-theme-choice="dark" type="button" aria-label="'+t('Koyu tema','深色主题')+'">'+icon('moon')+'</button></div>';
  const controls='<div class="controls"><details class="language"><summary aria-label="'+t('Dil seçimi','语言选择')+'">'+icon('globe')+t('TR','中文')+'</summary><div><a lang="tr" href="'+e(langPath('tr'))+'">Türkçe</a><a lang="zh-Hans" href="'+e(langPath('zh'))+'">中文</a></div></details><span>'+t('Tema','主题')+'</span>'+theme+'</div>';
  const brand='<a class="brand" href="'+href('/')+'">'+(picture(s.logo||'/vakif-logo.png','')||mark)+'<span>'+e(localized)+'</span></a>';
  const search='<details class="site-search"><summary aria-label="'+t('Sitede ara','站内搜索')+'">'+icon('search')+'</summary><div><label>'+t('Sitede ara','站内搜索')+'<input type="search" data-site-query autocomplete="off"></label><p aria-live="polite" data-search-status data-empty="'+t('Sonuç bulunamadı.','没有搜索结果。')+'"></p><ul data-search-results>'+published.filter(entry=>!['kategoriler'].includes(entry.kind)).map(entry=>'<li hidden>'+link(pathOf(entry),pick(entry))+'</li>').join('')+'</ul></div></details>';
  const header='<a class="skip-link" href="#main">'+t('İçeriğe geç','跳转到正文')+'</a><div class="top"><div class="wrap top-inner"><span class="tagline">'+t('Türkiye – Çin Arasında Kültür, Bilim ve Dostluk Köprüsü','土耳其与中国之间的文化、科学与友谊之桥')+'</span><div class="top-tools">'+controls+socials+link('/iletisim',t('İletişim','联系我们'),'top-contact')+'</div></div></div><header class="public-header"><div class="wrap navigation">'+brand+'<button class="mobile-toggle" type="button" aria-controls="navigation" aria-expanded="false">'+t('Menü','菜单')+'</button><nav id="navigation" aria-label="'+t('Ana menü','主导航')+'">'+nav([...featureMenu,...optional])+search+'</nav></div></header>';
  const policies=s.footer.filter(([url])=>published.some(entry=>pathOf(entry)===url)&&['/gizlilik','/cerez','/kvkk'].includes(url));
  const footer='<footer class="public-footer"><div class="wrap foot-grid">'+brand+officeCards(true)+'<section><h3>'+t('Hızlı Bağlantılar','快速链接')+'</h3><div class="foot-links">'+nav(s.footer.filter(([url])=>!['/gizlilik','/cerez','/kvkk'].includes(url)))+'</div></section>'+(socials.includes('<a ')?'<section><h3>'+t('Bizi Takip Edin','关注我们')+'</h3>'+socials+'</section>':'')+'</div><div class="wrap copyright"><span>© '+e(localized)+'</span><div>'+nav(policies)+(s.sitemap?link(origin+'/sitemap.xml',t('Site Haritası','站点地图')):'')+'</div></div></footer>';
  const card=(entry,horizontal=false)=>{
    const media=entry.kind==='faaliyetler'&&Object.hasOwn(activityMedia,entry.slug)?activityMedia[entry.slug]:null;
    const date=entry.eventDate||entry.date||media?.date;
    const image=picture(entry.image||media?.image,entry.alt||pick(entry),'loading="lazy" class="card-image"')||'<div class="card-placeholder" aria-hidden="true">'+mark+'</div>';
    return '<article class="card '+(horizontal?'activity-card':(['yonetim','yazarlar'].includes(entry.kind)?'person-card':''))+'"><a href="'+e(href(pathOf(entry)))+'"><div class="card-visual">'+image+'</div><div class="card-copy">'+(date?'<time datetime="'+e(date)+'">'+(horizontal?icon('calendar'):'')+fmt(date)+'</time>':'')+'<h3>'+e(pick(entry))+'</h3>'+(horizontal||entry.kind==='yonetim'?'<p>'+e(pick(entry,'summary'))+'</p>':'')+(entry.kind==='galeri'?'<p>'+e(entry.photos?.length||0)+t(' fotoğraf',' 张照片')+'</p>':'')+(horizontal?'<span class="card-arrow" aria-hidden="true">→</span>':'')+'</div></a></article>';
  };
  const empty='<p>'+t('Bu bölümde henüz yayımlanmış içerik yok.','此栏目暂无已发布内容。')+'</p>';
  const section=(label,url,records)=>records.length?'<section class="wrap module"><div class="section-heading"><h2>'+e(label)+'</h2><span></span>'+link(url,t('Tümünü gör →','查看全部 →'))+'</div><div class="cards">'+records.map(entry=>card(entry,url==='/faaliyetler')).join('')+'</div></section>':'';
  let title='',body='',summary='',og='',status=200;
  if(path==='/'&&!preview) {
    const slides=s.slides.filter(slide=>slide.active);
    const copies=slides.map((slide,i)=>{
      const heading=i?'h2':'h1';
      return '<div class="hero-message"'+(i?' inert':' data-current')+'><'+heading+'>'+e(t(slide.title,slide.zh||slide.title))+'</'+heading+'><div class="gold-line"></div><p>'+e(t(slide.summary,slide.summaryZh||slide.summary))+'</p>'+link(slide.href,t(slide.button||'Vakfı Tanıyın  →',slide.buttonZh||'了解基金会  →'),'cta light')+'</div>';
    }).join('');
    const images=slides.map((slide,i)=>{
      const mobile=safe(slide.mobile);
      const image=slide.image?.endsWith('/foto-galeri-6-1.png')?'/vakif-galeri.jpg':slide.image?.endsWith('/whatsapp-image-2026-11-25-at-150327.jpeg')?'/vakif-ziyaret-pekin.jpg':slide.image;
      return '<picture'+(i?' inert':' data-current')+'>'+(mobile?'<source media="(max-width: 700px)" srcset="'+e(mobile)+'">':'')+picture(image,slide.alt||'',i?'decoding="async"':'fetchpriority="high"')+'</picture>';
    }).join('');
    const dots=slides.map((_,index)=>'<button type="button" data-slide-index="'+index+'" aria-label="'+t('Slayt','幻灯片')+' '+(index+1)+'"'+(index===0?' aria-current="true"':'')+'></button>').join('');
    body='<section class="hero" data-slider aria-label="'+t('Vakıf tanıtımı','基金会简介')+'"><div class="wrap hero-slide"><div class="hero-copy"><div class="hero-messages">'+copies+'</div>'+ '</div><div class="hero-media">'+images+'<div class="frame-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>'+(slides.length>1?'<div class="slide-dots">'+dots+'</div>':'')+'</div>'+
      (slides.length>1?'<div class="slider-buttons"><button type="button" data-slide="-1" aria-label="'+t('Önceki slayt','上一张')+'">←</button><button type="button" data-rotation aria-pressed="false" aria-label="'+t('Otomatik geçişi duraklat','暂停自动播放')+'">❚❚</button><button type="button" data-slide="1" aria-label="'+t('Sonraki slayt','下一张')+'">→</button></div>':'')+'</div>'+decoration('hero')+'</section>';
    if(!slides.length)body='<section class="wrap module"><h1>'+e(localized)+'</h1></section>';
    const fields=s.fields.length===3&&s.fields[0][0]==='Bilim'?[...s.fields,s.cooperation]:s.fields;
    body+='<section class="wrap work-fields" aria-label="'+t('Çalışma alanları','工作领域')+'">'+fields.filter(Boolean).map(([a,b,c,d,url],i)=>'<a href="'+e(href(safe(url)||['/faaliyetler','/faaliyetler','/galeri','/biz-kimiz'][i%4]))+'"><span class="field-icon">'+icon(['science','economy','culture','cooperation'][i%4])+'</span><div><h2>'+e(t(a,c||a))+'</h2><p>'+e(t(b,d||b))+'</p></div><span class="field-arrow" aria-hidden="true">→</span></a>').join('')+'</section>';
    const about=published.find(entry=>pathOf(entry)==='/biz-kimiz');
    const stats=(Array.isArray(s.statistics)?s.statistics:[]).filter(stat=>stat?.label&&typeof stat.value==='number'&&Number.isSafeInteger(stat.value)&&stat.value>=0);
    const partners=(Array.isArray(s.partners)?s.partners:[]).filter(partner=>partner?.name);
    const aboutBlock=about?'<section class="about-home"><div class="wrap about-grid"><div class="about-flags" aria-hidden="true">' + decoration('about') + '</div><div><h2>'+t('Vakfımız Hakkında','关于基金会')+'</h2><p>'+e(pick(about,'summary')||pick(about,'body'))+'</p>'+link('/biz-kimiz',t('Daha Fazla Bilgi →','了解更多 →'),'cta')+'</div>'+(stats.length?'<div class="stats">'+stats.map((stat,index)=>'<div>'+icon(['science','culture','cooperation','economy'][index%4])+'<strong data-count="'+e(stat.value)+'">'+e(new Intl.NumberFormat(zh?'zh-CN':'tr-TR').format(stat.value))+'</strong><span>'+e(t(stat.label,stat.zh||stat.label))+'</span></div>').join('')+'</div>':'')+'</div></section>':'';
    const partnerBlock=partners.length?'<section class="wrap partners"><h2>'+t('İş Birliği Yaptığımız Kurum ve Kuruluşlar','合作机构')+'</h2><ul>'+partners.map(partner=>{
      const content=picture(partner.logo,'','loading="lazy"')+'<span>'+e(t(partner.name,partner.zh||partner.name))+'</span>';
      return '<li>'+(safe(partner.href)?'<a href="'+e(safe(partner.href))+'">'+content+'</a>':content)+'</li>';
    }).join('')+'</ul></section>':'';
    let aboutPlaced=false;
    for(const kind of s.modules) {
      if(kind==='baskanin-mesaji') {
        const message=published.find(entry=>entry.slug===kind);
        if(message)body+='<section class="president"><div class="wrap president-inner">'+picture(message.image,message.alt||'', 'loading="lazy"')+'<div><h2>'+e(pick(message))+'</h2><p>'+e(pick(message,'summary')||pick(message,'body'))+'</p>'+link(pathOf(message),t('Mesajı Oku →','阅读致辞 →'),'cta light')+'</div></div>'+decoration('president')+'</section>';
        continue;
      }
      if(!Object.hasOwn(kinds,kind))continue;
      const records=all(kind);
      const selected=records.filter(record=>record.featured);
      body+=section(kind==='faaliyetler'?t('Güncel Faaliyetler','近期活动'):kind==='haberler'?t('Özel Haberler','专题新闻'):kinds[kind][zh?1:0],'/'+kind,(selected.length?selected:records).slice(0,3));
      if(kind==='faaliyetler'&&!aboutPlaced){body+=aboutBlock+partnerBlock;aboutPlaced=true;}
    }
    if(!aboutPlaced)body+=aboutBlock+partnerBlock;
    summary=s.slides[0]?.[zh?'summaryZh':'summary'];og=s.slides[0]?.image;
  } else if(item) {
    title=pick(item);summary=item.seoDescription||pick(item,'summary')||pick(item,'body')?.slice(0,155);og=item.ogImage||item.image;
    const bodyText=pick(item,'body');
    const translated=!!item.zh&&(!item.body||!!item.bodyZh)&&(!item.summary||!!item.summaryZh);
    const related=published.filter(entry=>item.related?.includes(entry.slug));
    const author=all('yazarlar').find(person=>person.slug===item.author);
    const writings=item.kind==='yazarlar'?all('yazilar').filter(writing=>writing.author===item.slug):[];
    const video=item.kind==='video'&&embed(item.link);
    const gallery=item.photos?.filter(photo=>safe(photo.src))||[];
    const cover=item.image||(item.kind==='faaliyetler'&&Object.hasOwn(activityMedia,item.slug)?activityMedia[item.slug].image:'');
    const singlePhoto=!gallery.length&&safe(cover)&&['galeri','faaliyetler'].includes(item.kind);
    if(singlePhoto)gallery.push({src:cover,alt:item.alt||title});
    body='<article class="wrap article">'+(preview?'<p class="notice">Panel önizlemesi</p>':'')+link(item.kind==='sayfa'?'/':'/'+item.kind,t('← Geri','← 返回'),'back')+'<h1>'+e(title)+'</h1>'+(zh&&!translated?'<p class="notice">此内容尚无完整中文译文。'+(preview?'':'<a lang="tr" href="'+e(pathOf(item))+'">Türkçe özgün metin</a>')+'</p>':'')+
      (item.date?'<p><time datetime="'+e(item.date)+'">'+t('Yayın','发布')+' · '+fmt(item.date)+'</time></p>':'')+(item.eventDate?'<p>'+t('Etkinlik tarihi','活动日期')+' · '+fmt(item.eventDate)+'</p>':'')+
      ([item.location,item.participants].filter(Boolean).length?'<p>'+e([item.location,item.participants].filter(Boolean).join(' · '))+'</p>':'')+(author?'<p>'+link(pathOf(author),author.title)+'</p>':'')+
      (singlePhoto?'':picture(cover,item.alt||title,'class="article-image"'))+(pick(item,'summary')&&pick(item,'summary')!==bodyText?'<p class="lead">'+e(pick(item,'summary'))+'</p>':'')+
      (bodyText?'<div class="prose"'+(zh&&!item.bodyZh?' lang="tr"':'')+'><p>'+desc(bodyText)+'</p></div>':'')+
      (video?'<iframe class="video" src="'+e(video)+'" title="'+e(title)+'" allowfullscreen></iframe>':'')+
      (gallery.length?'<div class="gallery'+(singlePhoto?' single-photo':'')+'" data-gallery>'+gallery.map((photo,index)=>'<button type="button" data-photo="'+index+'" aria-label="'+t('Fotoğrafı büyüt','放大照片')+' '+(index+1)+'">'+picture(photo.src,photo.alt,'loading="lazy"')+'</button>').join('')+
       '<dialog><button type="button" data-close aria-label="'+t('Kapat','关闭')+'">×</button><figure><img alt=""><figcaption></figcaption></figure><div><button type="button" data-prev aria-label="'+t('Önceki','上一张')+'">←</button><button type="button" data-next aria-label="'+t('Sonraki','下一张')+'">→</button></div></dialog></div>':'')+
      (item.link&&!video?'<p>'+link(item.link,t('Kaynağı aç ↗','查看来源 ↗'))+'</p>':'')+'</article>'+section(t('İlgili içerikler','相关内容'),'/'+item.kind,related)+section(t('Yazılar','文章'),'/yazilar',writings);
  } else if(path==='/iletisim') {
    title=t('İletişim','联系我们');
    const field=(key,label,type='text',required=true,max=120)=>'<label>'+e(label)+'<input name="'+key+'" type="'+type+'" '+(required?'required':'')+' maxlength="'+max+'" value="'+e(contact.row?.[key])+'"></label>';
    body='<section class="wrap article"><h1>'+title+'</h1><div class="office-cards">'+officeCards(true)+'</div><h2>'+t('İletişim formu','联系表单')+'</h2>'+(contact.sent?'<p class="notice" role="status">'+t('Mesajınız alındı.','您的留言已收到。')+'</p>':'')+(contact.error?'<p class="notice" role="alert">'+t('Zorunlu alanları ve e-posta adresini kontrol edin. Mesaj en az 10 karakter olmalı.','请检查必填项和电子邮件。留言至少需要 10 个字符。')+'</p>':'')+
      '<form method="post" action="'+href(path)+'">'+field('name',t('Ad soyad','姓名'))+field('email',t('E-posta','电子邮件'),'email',true,254)+field('subject',t('Konu','主题'),'text',true,160)+field('phone',t('Telefon (isteğe bağlı)','电话（选填）'),'tel',false,40)+'<label>'+t('Mesaj','留言')+'<textarea name="message" required minlength="10" maxlength="5000" rows="6">'+e(contact.row?.message)+'</textarea></label><label hidden>Website<input name="website" tabindex="-1" autocomplete="off"></label><button class="cta">'+t('Gönder','提交')+'</button></form></section>';
  } else {
    const kind=path.slice(1), valid=Object.hasOwn(kinds,kind)&&!['sayfa','kategoriler'].includes(kind);
    if(valid) {
      title=kinds[kind][zh?1:0];
      const source=all(kind);
      const categories=[...new Set(source.map(entry=>entry.category).filter(Boolean))];
      const years=[...new Set(source.map(entry=>(entry.eventDate||entry.date||'').slice(0,4)).filter(Boolean))].sort().reverse();
      const filtered=source.filter(entry=>(!filters.get('kategori')||entry.category===filters.get('kategori'))&&(!filters.get('yil')||(entry.eventDate||entry.date||'').startsWith(filters.get('yil')+'-'))&&(!filters.get('ozel')||entry.category==='Özel Haber'));
      const select=(key,label,values)=>'<label>'+label+'<select name="'+key+'"><option value="">'+t('Tümü','全部')+'</option>'+values.map(value=>'<option'+(filters.get(key)===value?' selected':'')+'>'+e(value)+'</option>').join('')+'</select></label>';
      body='<section class="wrap article archive"><h1>'+e(title)+'</h1>'+(kind==='haberler'?'<div class="filters">'+link(path,t('Tüm haberler','所有新闻'))+link(path+'?ozel=1',t('Özel haber','专题新闻'))+'</div>':'')+(['faaliyetler','haberler','galeri'].includes(kind)?'<form class="filters" action="'+href(path)+'">'+select('kategori',t('Kategori','分类'),categories)+select('yil',t('Yıl','年份'),years)+(filters.get('ozel')?'<input type="hidden" name="ozel" value="1">':'')+'<button class="cta">'+t('Filtrele','筛选')+'</button></form>':'')+(filtered.length?'<div class="cards">'+filtered.map(entry=>card(entry,kind==='faaliyetler')).join('')+'</div>':empty)+'</section>';
    } else {
      status=404;title=t('Sayfa bulunamadı','页面未找到');
      body='<section class="wrap article"><h1>'+title+'</h1>'+link('/',t('Ana sayfaya dön','返回首页'))+'</section>';
    }
  }
  const translated=!item||!!item.zh&&(!item.body||!!item.bodyZh)&&(!item.summary||!!item.summaryZh);
  const canonical=origin+(zh&&translated?'/zh':'')+path;
  const alt=status!==200||preview?'':'<link rel="alternate" hreflang="tr" href="'+e(origin+path)+'">'+(translated?'<link rel="alternate" hreflang="zh-Hans" href="'+e(origin+'/zh'+path)+'">':'');
  const intro=path==='/'&&!preview?'<template id="opening">'+((safe(s.logo||'/vakif-logo.png')?opening.replace(/<svg class="emblem"[\s\S]*?<\/svg>/,()=>picture(s.logo||'/vakif-logo.png','','class="emblem"')):opening)).replace('Vakfın açılış animasyonu',t('Vakfın açılış animasyonu','基金会开场动画')).replace('Türkiye Çin<br>Dostluk Vakfı',t('Türkiye Çin<br>Dostluk Vakfı','土耳其中国友好基金会')).replace('Türkiye ve Çin arasında kalıcı dostluk',t('Türkiye ve Çin arasında kalıcı dostluk','携手共建土中持久友谊'))+'</template>':'';
  if(path!=='/'&&title){
    const parent=item&&item.kind!=='sayfa'?link('/'+item.kind,kinds[item.kind][zh?1:0]):'';
    const breadcrumb='<nav class="breadcrumb" aria-label="'+t('Sayfa konumu','当前位置')+'">'+link('/',t('Ana Sayfa','首页'))+' <span aria-hidden="true">/</span> '+(parent?parent+' <span aria-hidden="true">/</span> ':'')+'<span aria-current="page">'+e(title)+'</span></nav>';
    body=body.replace(/<h1>[\s\S]*?<\/h1>/,'').replace(/<a class="back"[^>]*>[^<]*<\/a>/,'');
    body='<div class="page-banner"><div class="wrap">'+breadcrumb+'<h1>'+e(title)+'</h1></div></div>'+body;
  }
  const html=shell({name:localized,title:item?.seoTitle||title,summary,canonical,alt,og:absolute(og,origin),zh,noindex:!!preview||status!==200,body:'<div id="page">'+header+'<main id="main" tabindex="-1">'+body+'</main>'+footer+'</div>'+intro});
  return {html,status};
}
export function admin(body,user) {
  return shell({name:'Türkiye Çin Dostluk Vakfı',title:'Yönetim paneli',noindex:true,body:'<header class="admin-header"><div class="wrap"><a href="/panel">Vakıf Yönetim Paneli</a><nav><a href="/">Siteye git</a>'+(user?'<a href="/panel">İçerikler</a>'+(user.role==='admin'?'<a href="/panel/ayarlar">Ayarlar</a><a href="/panel/mesajlar">Mesajlar</a>':'')+'<form method="post" action="/panel/cikis"><button>Çıkış yap</button></form>':'')+'</nav></div></header><main class="wrap admin-main">'+body+'</main>'});
}
export function editor(item,items,saved) {
  const field=(key,label,type='text',required=false)=>'<label>'+label+'<input type="'+type+'" name="'+key+'" value="'+e(item[key])+'"'+(required?' required':'')+'></label>';
  const area=(key,label,rows=4,value=item[key])=>'<label>'+label+'<textarea name="'+key+'" rows="'+rows+'">'+e(value)+'</textarea></label>';
  const selected=(a,b)=>a===b?' selected':'';
  return '<h1>'+e(item.title||'Yeni içerik')+'</h1>'+(saved?'<p class="notice" role="status">Kaydedildi.</p>':'')+
    (item.id?'<p class="filters"><a href="/panel/onizleme?id='+item.id+'">Türkçe önizleme</a><a href="/panel/onizleme?id='+item.id+'&amp;lang=zh">Çince önizleme</a></p>':'')+
    '<form method="post" enctype="multipart/form-data"><div class="form-grid"><label>İçerik türü<select name="kind">'+Object.entries(kinds).filter(([kind])=>!item.id||kind===item.kind).map(([kind,[label]])=>'<option value="'+kind+'"'+selected(item.kind,kind)+'>'+e(label)+'</option>').join('')+'</select></label>'+
    field('slug','Kalıcı adres','text',true)+field('title','Türkçe başlık','text',true)+field('zh','Çince başlık')+area('summary','Türkçe özet',3)+area('summaryZh','Çince özet',3)+area('body','Türkçe metin',9)+area('bodyZh','Çince metin',9)+
    field('date','Yayın tarihi','date')+field('eventDate','Etkinlik tarihi','date')+field('category','Kategori')+field('location','Yer')+field('participants','Katılımcılar')+field('order','Sıra','number')+
    '<label>Yazar<select name="author"><option value="">Seçiniz</option>'+items.filter(entry=>entry.kind==='yazarlar').map(entry=>'<option value="'+e(entry.slug)+'"'+selected(item.author,entry.slug)+'>'+e(entry.title)+'</option>').join('')+'</select></label>'+
    field('image','Kapak / portre adresi')+field('alt','Görsel alternatif metni')+'<label>Kapak yükle<input name="cover" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></label>'+field('link','Dış bağlantı / YouTube')+
    '<label>Albüm fotoğrafları yükle<input name="photosUpload" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif"></label>'+
    area('photos','Fotoğraf sırası (satır başına adres | alternatif metin)',5,item.photos?.map(photo=>photo.src+' | '+photo.alt).join('\n'))+
    area('related','İlgili içeriklerin kalıcı adresleri',3,item.related?.join('\n'))+field('seoTitle','SEO başlığı')+field('seoDescription','SEO açıklaması')+field('ogImage','Paylaşım görseli')+
    '<label>Durum<select name="status"><option value="draft">Taslak / Yayından kaldır</option><option value="published"'+selected(item.status,'published')+'>Yayımla</option></select></label><label class="checkbox"><input name="featured" type="checkbox"'+(item.featured?' checked':'')+'> Ana sayfada öne çıkar</label></div><button class="cta">Kaydet</button></form>';
}
