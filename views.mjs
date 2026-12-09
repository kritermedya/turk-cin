import { existsSync, readFileSync } from 'node:fs';
import { panelLayout } from './panel.mjs';
import { activityMedia, kinds, names } from './content.mjs';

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
const pathOf=item=>item.kind==='sayfa'?'/'+item.slug:'/'+item.kind+'/'+item.slug;
const picture=(source,alt='',extra='')=>safe(source)?'<img src="'+e(safe(source))+'" alt="'+e(alt)+'" '+extra+'>':'';
const prose=value=>{
  const inline=text=>e(text).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/_([^_]+)_/g,'<em>$1</em>').replaceAll('\n','<br>');
  return String(value).split(/\n\n+/).map(block=>{
    if(block.startsWith('### '))return '<h2>'+inline(block.slice(4))+'</h2>';
    if(block.startsWith('> '))return '<blockquote>'+inline(block.slice(2))+'</blockquote>';
    const lines=block.split('\n');
    if(lines.every(line=>line.startsWith('- ')))return '<ul>'+lines.map(line=>'<li>'+inline(line.slice(2))+'</li>').join('')+'</ul>';
    if(lines.every(line=>/^\d+\. /.test(line)))return '<ol>'+lines.map(line=>'<li>'+inline(line.replace(/^\d+\. /,''))+'</li>').join('')+'</ol>';
    return '<p>'+inline(block)+'</p>';
  }).join('');
};
const absolute=(value,origin)=>safe(value)?new URL(value,origin).href:'';
const embed=value=>{
  if(!safe(value))return '';
  const url=new URL(value,'https://example.invalid');
  const id=url.hostname==='youtu.be'?url.pathname.slice(1):['youtube.com','www.youtube.com','www.youtube-nocookie.com'].includes(url.hostname)?url.searchParams.get('v')||url.pathname.match(/^\/embed\/([^/]+)$/)?.[1]:'';
  return /^[\w-]{11}$/.test(id||'')?'https://www.youtube-nocookie.com/embed/'+id:'';
};
function shell({name,title,summary,canonical,alt,og='',lang='tr',body,noindex=false,structured,favicon}) {
  return '<!doctype html><html lang="'+(lang==='zh'?'zh-Hans':lang)+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#9B101B"><title>'+e(title?title+' · '+name:name)+'</title><meta name="description" content="'+e(summary||name)+'"><meta property="og:title" content="'+e(title||name)+'"><meta property="og:description" content="'+e(summary||name)+'"><meta property="og:type" content="website">'+(canonical?'<link rel="canonical" href="'+e(canonical)+'"><meta property="og:url" content="'+e(canonical)+'">':'')+(alt||'')+(favicon?'<link rel="icon" href="'+e(favicon)+'">':'')+(structured?'<script type="application/ld+json">'+JSON.stringify(structured).replace(/</g,'\\u003c')+'</script>':'')+(og?'<meta property="og:image" content="'+e(og)+'">':'')+(noindex?'<meta name="robots" content="noindex">':'')+'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&amp;family=Noto+Sans+SC:wght@400;600;700&amp;family=Noto+Serif+SC:wght@700&amp;family=Playfair+Display:wght@600;700;800&amp;display=swap"><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/opening.css"><script src="/site.js" defer></script></head><body>'+body+'</body></html>';
}

export function render({path,zh=false,lang=zh?'zh':'tr',staticSite=false,items,settings:s,origin,filters=new URLSearchParams(),contact={},preview}) {
  zh=lang==='zh';
  const english=lang==='en';
  const prefix=lang==='tr'?'':'/'+lang;
  const localized=(lang==='tr'?s.name:lang==='en'?s.nameEn:s.nameZh)||names[lang];
  const t=(tr,cn,en)=>english?(en||tr):zh?cn:tr;
  const href=url=>safe(url)?.startsWith('/')?prefix+safe(url):safe(url);
  const pick=(item,field='title',language=lang)=>language==='tr'?item[field]:item[field==='title'?language:field+(language==='en'?'En':'Zh')];
  const complete=(item,language)=>language==='tr'||!!pick(item,'title',language)&&(!item.body||!!pick(item,'body',language)||item.translationPending)&&(!item.summary||!!pick(item,'summary',language)||item.translationPending);
  const isPublic=item=>item.status==='published'||item.status==='scheduled'&&Date.parse(item.publishAt)<=Date.now();
  const published=items.filter(item=>isPublic(item)&&complete(item,lang));
  const label=kind=>kinds[kind]?.[english?2:zh?1:0]||kind;
  const all=kind=>published.filter(item=>item.kind===kind).sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)||(a.order||0)-(b.order||0)||(b.date||'').localeCompare(a.date||'')||b.id-a.id);
  const fmt=date=>date&&Number.isFinite(Date.parse(date))?new Intl.DateTimeFormat(t('tr-TR','zh-CN','en-GB'),{dateStyle:'long',timeZone:'UTC'}).format(new Date(date)):'';
  const link=(url,label,cls='')=>safe(url)?'<a'+(cls?' class="'+cls+'"':'')+' href="'+e(href(url))+'">'+e(label)+'</a>':'';
  const item=preview||published.find(record=>path===pathOf(record));
  const original=items.find(record=>isPublic(record)&&path===pathOf(record));
  const socialNames={instagram:'Instagram',facebook:'Facebook',x:'X',linkedin:'LinkedIn',youtube:'YouTube'};
  const socials='<div class="socials">'+Object.entries(socialNames).filter(([key])=>safe(s.socials[key])?.startsWith('https://')).map(([key,label])=>'<a href="'+e(safe(s.socials[key]))+'" aria-label="'+label+'">'+icon(key)+'</a>').join('')+'</div>';
  const officeCards=(maps=false)=>s.offices.map(office=>'<section><h3>'+e(t(office.title,office.zh||office.title,office.en))+'</h3><p>'+e(office.address)+'</p>'+(office.phone?'<a href="tel:'+e(String(office.phone).replace(/[^+0-9]/g,''))+'">'+e(office.phone)+'</a>':'')+(office.email?'<p><a href="mailto:'+e(office.email)+'">'+e(office.email)+'</a></p>':'')+(office.hours?'<p>'+e(office.hours)+'</p>':'')+(safe(office.whatsapp)?'<p><a href="'+e(safe(office.whatsapp))+'">WhatsApp</a></p>':'')+(maps&&(office.address||safe(office.map))?'<p><a href="'+(e(safe(office.map))||'https://www.google.com/maps/search/?api=1&amp;query='+encodeURIComponent(office.address))+'">'+t('Haritada aç','在地图中打开','Open map')+'</a></p>':'')+'</section>').join('');

  const nav=(rows,depth=0)=>rows.map(([url,tr,cn,en,nested])=>{
    const children=Array.isArray(en)?en:nested;
    if(children&&!depth) return '<details class="nav-dropdown"><summary'+(children.some(([target])=>path===target||path.startsWith(target+'/'))?' class="active"':'')+'>'+e(t(tr,cn||tr,Array.isArray(en)?undefined:en))+'</summary><div>'+nav(children,1)+'</div></details>';
    const active=url==='/'?path==='/':path===url||path.startsWith(url+'/');
    return safe(url)?'<a '+(active?'class="active" aria-current="'+(path===url?'page':'location')+'"':'')+' href="'+e(href(url))+'">'+e(t(tr,cn||tr,Array.isArray(en)?undefined:en))+'</a>':'';
  }).join('');
  const langPath=language=>{
    const target=original&&!complete(original,language)&&s.missing==='hide'?'/':path;
    return (language==='tr'?'':'/'+language)+target;
  };
  const theme='<div class="theme"><button data-theme-choice="light" type="button" aria-label="'+t('Açık tema','浅色主题','Light theme')+'">'+icon('sun')+'</button><button data-theme-choice="dark" type="button" aria-label="'+t('Koyu tema','深色主题','Dark theme')+'">'+icon('moon')+'</button></div>';
  const controls='<div class="controls"><details class="language"><summary aria-label="'+t('Dil seçimi','语言选择','Language')+'">'+icon('globe')+t('TR','中文','EN')+'</summary><div><a lang="tr" href="'+e(langPath('tr'))+'">Türkçe</a><a lang="zh-Hans" href="'+e(langPath('zh'))+'">中文</a><a lang="en" href="'+e(langPath('en'))+'">English</a></div></details><span>'+t('Tema','主题','Theme')+'</span>'+theme+'</div>';
  const brandText=lang==='tr'?'TÜRKİYE–ÇİN İPEKYOLU<br>DOSTLUK DERNEĞİ':e(localized);
  const brand='<a class="brand" href="'+href('/')+'">'+(picture(s.logo||'/dernek-logo.png','','class="brand-default"')||mark)+picture(s.darkLogo,'','class="brand-dark"')+picture(s.mobileLogo,'','class="brand-mobile"')+'<span>'+brandText+'</span></a>';
  const search='<details class="site-search"><summary aria-label="'+t('Sitede ara','站内搜索','Search')+'">'+icon('search')+'</summary><div><label>'+t('Sitede ara','站内搜索','Search')+'<input type="search" data-site-query autocomplete="off"></label><p aria-live="polite" data-search-status data-empty="'+t('Sonuç bulunamadı.','没有搜索结果。','No results found.')+'"></p><ul data-search-results>'+published.filter(entry=>!['kategoriler'].includes(entry.kind)).map(entry=>'<li hidden>'+link(pathOf(entry),pick(entry))+'</li>').join('')+'</ul></div></details>';
  const header='<a class="skip-link" href="#main">'+t('İçeriğe geç','跳转到正文','Skip to content')+'</a><div class="top"><div class="wrap top-inner">'+socials+'<div class="top-tools">'+controls+link('/iletisim',t('İletişim','联系我们','Contact'),'top-contact')+'</div></div></div><header class="public-header"><div class="wrap navigation">'+brand+'<button class="mobile-toggle" type="button" aria-controls="navigation" aria-expanded="false">'+t('Menü','菜单','Menu')+'</button><nav id="navigation" aria-label="'+t('Ana menü','主导航','Main menu')+'">'+nav(s.menu)+search+'</nav></div></header>';
  const policies=s.footer.filter(([url])=>published.some(entry=>pathOf(entry)===url)&&['/gizlilik','/cerez','/kvkk'].includes(url));
  const footerLanguages='<nav class="footer-languages" aria-label="'+t('Dil','语言','Language')+'">'+[['tr','Türkçe'],['en','English'],['zh','中文']].map(([language,text])=>'<a href="'+e(langPath(language))+'"'+(lang===language?' aria-current="true"':'')+'>'+text+'</a>').join('')+'</nav>';
  const footer='<footer class="public-footer"><div class="wrap foot-grid">'+ '<div class="footer-identity">'+brand+'<p>'+t('Türkiye ile Çin arasında kültür, eğitim ve bilim alanlarında iş birliği.','促进土耳其与中国在文化、教育和科学领域的合作。','Cooperation between Türkiye and China in culture, education and science.')+'</p>'+footerLanguages+'</div>'+officeCards(true)+'<section><h3>'+t('Hızlı Bağlantılar','快速链接','Quick Links')+'</h3><div class="foot-links">'+nav(s.footer.filter(([url])=>!['/gizlilik','/cerez','/kvkk'].includes(url)))+'</div></section>'+(socials.includes('<a ')?'<section><h3>'+t('Bizi Takip Edin','关注我们','Follow Us')+'</h3>'+socials+'</section>':'')+'</div><div class="wrap copyright"><span>© '+e(localized)+'</span><div>'+nav(policies)+(s.sitemap?link(origin+'/sitemap.xml',t('Site Haritası','站点地图','Sitemap')):'')+'</div></div></footer>';
  const card=(entry,horizontal=false)=>{
    const media=entry.kind==='faaliyetler'&&Object.hasOwn(activityMedia,entry.slug)?activityMedia[entry.slug]:null;
    const date=entry.eventDate||entry.date||media?.date;
    const image=picture(entry.image||media?.image,entry.alt||pick(entry),'loading="lazy" class="card-image" data-focus="'+e(entry.focus||'center')+'"')||'<div class="card-placeholder" aria-hidden="true">'+mark+'</div>';
    return '<article data-category="'+e(entry.category||'')+'" data-year="'+e((date||'').slice(0,4))+'" class="card '+(horizontal?'activity-card':(['yonetim','onursal-uyelik'].includes(entry.kind)?'person-card':''))+'"><a href="'+e(href(pathOf(entry)))+'"><div class="card-visual">'+image+'</div><div class="card-copy">'+(date?'<time datetime="'+e(date)+'">'+(horizontal?icon('calendar'):'')+fmt(date)+'</time>':'')+'<h3>'+e(pick(entry))+'</h3>'+(entry.category?'<span class="card-category">'+e(entry.category)+'</span>':'')+(pick(entry,'summary')?'<p>'+e(pick(entry,'summary'))+'</p>':'')+(entry.kind==='galeri'?'<p>'+e(entry.photos?.length||0)+t(' fotoğraf',' 张照片',' photos')+'</p>':'')+(horizontal?'<span class="card-arrow" aria-hidden="true">→</span>':'')+'</div></a></article>';
  };
  const empty='<p>'+t('Bu bölümde henüz yayımlanmış içerik yok.','此栏目暂无已发布内容。','No published content in this section.')+'</p>';
  const section=(label,url,records,options={})=>{
    if(!records.length&&!options.showEmpty)return '';
    const news=url==='/haberler', events=url==='/faaliyetler';
    const action=news?t('Tüm Haberler','全部新闻','All News'):events?t('Tüm Faaliyetler','全部活动','All Activities'):t('Tümünü gör','查看全部','View all');
    return '<section class="wrap module '+(news?'news-module':events?'activities-module':'')+'"><div class="section-heading"><h2>'+e(label)+'</h2><span></span>'+link(url,action)+'</div>'+
      (records.length?'<div class="cards">'+records.map(entry=>card(entry)).join('')+'</div>':'<div class="editorial-empty">'+empty+'</div>')+'</section>';
  };
  let title='',body='',summary='',og='',status=200;
  if(path==='/'&&!preview) {
    const slides=s.slides.filter(slide=>slide.active&&complete(slide,lang)&&(!slide.start||Date.parse(slide.start)<=Date.now())&&(!slide.end||Date.parse(slide.end)>Date.now()));
    const copies=slides.map((slide,i)=>{
      const heading=i?'h2':'h1';
      return '<div class="hero-message" data-duration="'+Math.min(30000,Math.max(2000,Number(slide.duration)||6000))+'"'+(i?' inert':' data-current')+'><'+heading+'>'+e(pick(slide))+'</'+heading+'><div class="gold-line"></div><p>'+e(pick(slide,'summary'))+'</p>'+link(slide.href,pick(slide,'button')||t('Bilgi Al →','了解更多 →','Learn more →'),'cta light')+link(slide.href2,pick(slide,'button2'),'cta light')+'</div>';
    }).join('');
    const images=slides.map((slide,i)=>{
      const mobile=safe(slide.mobile);
      const image=slide.image;
      return '<picture'+(i?' inert':' data-current')+'>'+(mobile?'<source media="(max-width: 700px)" srcset="'+e(mobile)+'">':'')+picture(image,slide.alt||'',i?'decoding="async"':'fetchpriority="high"')+'</picture>';
    }).join('');
    const dots=slides.map((_,index)=>'<button type="button" data-slide-index="'+index+'" aria-label="'+t('Slayt','幻灯片','Slide')+' '+(index+1)+'"'+(index===0?' aria-current="true"':'')+'></button>').join('');
    body='<section class="hero" data-slider aria-label="'+t('Dernek tanıtımı','协会简介','About the Association')+'"><div class="wrap hero-slide"><div class="hero-copy"><div class="hero-messages">'+copies+'</div>'+ '</div><div class="hero-media">'+images+'<div class="frame-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>'+(slides.length>1?'<div class="slide-dots">'+dots+'</div>':'')+'</div>'+
      (slides.length>1?'<div class="slider-buttons"><button type="button" data-slide="-1" aria-label="'+t('Önceki slayt','上一张','Previous slide')+'">←</button><button type="button" data-rotation aria-pressed="false" aria-label="'+t('Otomatik geçişi duraklat','暂停自动播放','Pause autoplay')+'">❚❚</button><button type="button" data-slide="1" aria-label="'+t('Sonraki slayt','下一张','Next slide')+'">→</button></div>':'')+'</div>'+''+'</section>';
    if(!slides.length)body='<section class="wrap module"><h1>'+e(localized)+'</h1></section>';
    const fields=s.fields.length===3&&s.fields[0][0]==='Bilim'?[...s.fields,s.cooperation]:s.fields;
    if(fields.length) body+='<section class="wrap work-fields" aria-label="'+t('Çalışma alanları','工作领域','Focus areas')+'">'+fields.filter(Boolean).map(([a,b,c,d,url,enTitle,enBody],i)=>'<a href="'+e(href(safe(url)||['/faaliyetler','/faaliyetler','/galeri','/biz-kimiz'][i%4]))+'"><span class="field-icon">'+icon(['cooperation','culture','economy','science'][i%4])+'</span><div><h2>'+e(t(a,c||a,enTitle))+'</h2><p>'+e(t(b,d||b,enBody))+'</p></div><span class="field-arrow" aria-hidden="true">→</span></a>').join('')+'</section>';
    const about=published.find(entry=>pathOf(entry)==='/biz-kimiz');
    const stats=(Array.isArray(s.statistics)?s.statistics:[]).filter(stat=>stat?.label&&typeof stat.value==='number'&&Number.isSafeInteger(stat.value)&&stat.value>=0);
    const partners=(Array.isArray(s.partners)?s.partners:[]).filter(partner=>partner?.name);
    const aboutBlock=about&&(pick(about,'summary')||pick(about,'body'))?'<section class="about-home"><div class="wrap about-grid"><div class="about-flags" aria-hidden="true"></div><div><h2>'+t('Derneğimiz Hakkında','关于协会','About Us')+'</h2><p>'+e(pick(about,'summary')||pick(about,'body'))+'</p>'+link('/biz-kimiz',t('Daha Fazla Bilgi →','了解更多 →','Learn more →'),'cta')+'</div>'+(stats.length?'<div class="stats">'+stats.map((stat,index)=>'<div>'+icon(['science','culture','cooperation','economy'][index%4])+'<strong data-count="'+e(stat.value)+'">'+e(new Intl.NumberFormat(zh?'zh-CN':'tr-TR').format(stat.value))+'</strong><span>'+e(t(stat.label,stat.zh||stat.label))+'</span></div>').join('')+'</div>':'')+'</div></section>':'';
    const partnerBlock=partners.length?'<section class="wrap partners"><h2>'+t('İş Birliği Yaptığımız Kurum ve Kuruluşlar','合作机构','Partner Institutions')+'</h2><ul>'+partners.map(partner=>{
      const content=picture(partner.logo,'','loading="lazy"')+'<span>'+e(t(partner.name,partner.zh||partner.name))+'</span>';
      return '<li>'+(safe(partner.href)?'<a href="'+e(safe(partner.href))+'">'+content+'</a>':content)+'</li>';
    }).join('')+'</ul></section>':'';
    for(const raw of s.modules){
      const module=typeof raw==='string'?{key:raw,active:true}:raw;
      if(!module.active||module.desktop===false&&module.mobile===false)continue;
      const {key:kind}=module;
      const options={summary:pick(module,'summary'),image:module.image,showEmpty:false};
      const visibility=module.desktop===false?'panel-mobile-only':module.mobile===false?'panel-desktop-only':'';
      let block='';
      if(kind==='baskanin-mesaji'){
        const message=published.find(entry=>entry.slug===kind&&!entry.hiddenHome);
        if(message)block='<section class="president"><div class="wrap president-inner">'+picture(module.image||message.image,message.alt||'', 'loading="lazy"')+'<div><h2>'+e(pick(module)||pick(message))+'</h2><p>'+e(options.summary||pick(message,'summary'))+'</p>'+link(pathOf(message),t('Mesajı Oku →','阅读致辞 →','Read the message →'),'cta light')+'</div></div>'+''+'</section>';
      }else if(kind==='biz-kimiz'){
        block=aboutBlock;
      }else if(Object.hasOwn(kinds,kind)){
        const limit=Math.min(24,Math.max(1,Number(module.limit)||(kind==='faaliyetler'?6:3)));
        const records=all(kind).filter(entry=>!entry.hiddenHome);
        const selected=records.filter(record=>record.featured||record.headline);
        block=section(pick(module)||(kind==='faaliyetler'?t('Faaliyetlerimiz','我们的活动','Our Activities'):label(kind)),'/'+kind,(selected.length?selected:records).slice(0,limit),options);
        if(kind==='ortaklar'&&!block)block=partnerBlock;
      }
      if(block)body+=visibility?'<div class="'+visibility+'">'+block+'</div>':block;
    }
    summary=pick(s.slides[0]||{},'summary');og=s.slides[0]?.image;
  } else if(item) {
    title=pick(item);summary=pick(item,'seoDescription')||pick(item,'summary')||pick(item,'body')?.slice(0,155);og=item.ogImage||item.image;
    const originalLanguage=item.translationPending&&lang!=='tr'&&!pick(item,'body');
    const bodyText=pick(item,'body')||(originalLanguage?item.body:'');
    const translationNote=originalLanguage?'<p class="notice">'+t('','译文准备中。以下为土耳其语原文。','Translation pending. The Turkish original is shown below.')+'</p>':'';

    const facts=[pick(item,'position'),item.organization,item.country,item.city,item.location,item.organizer,item.participants,item.speakers].filter(Boolean);
    const related=published.filter(entry=>item.related?.includes(entry.slug));
    const author=all('yazarlar').find(person=>person.slug===item.author);
    const writings=item.kind==='yazarlar'?all('yazilar').filter(writing=>writing.author===item.slug):[];
    const video=embed(item.video||'');
    const gallery=item.photos?.filter(photo=>safe(photo.src))||[];
    const cover=item.image||(item.kind==='faaliyetler'&&Object.hasOwn(activityMedia,item.slug)?activityMedia[item.slug].image:'');
    const singlePhoto=!gallery.length&&safe(cover)&&['galeri','faaliyetler'].includes(item.kind);
    if(singlePhoto)gallery.push({src:cover,alt:item.alt||title});
    body='<article class="wrap article">'+(preview?'<p class="notice">Panel önizlemesi</p>':'')+link(item.kind==='sayfa'?'/':'/'+item.kind,t('← Geri','← 返回','← Back'),'back')+'<h1>'+e(title)+'</h1>'+
      (item.date?'<p><time datetime="'+e(item.date)+'">'+t('Yayın','发布','Published')+' · '+fmt(item.date)+'</time></p>':'')+(item.eventDate?'<p>'+t('Etkinlik tarihi','活动日期','Event date')+' · '+fmt(item.eventDate)+'</p>':'')+
      (facts.length?'<p>'+e(facts.join(' · '))+'</p>':'')+(author?'<p>'+link(pathOf(author),author.title)+'</p>':'')+
      (singlePhoto?'':picture(cover,item.alt||title,'class="article-image"'))+(pick(item,'summary')&&pick(item,'summary')!==bodyText?'<p class="lead">'+e(pick(item,'summary'))+'</p>':'')+
      (pick(item,'spot')?'<p class="lead">'+e(pick(item,'spot'))+'</p>':'')+(bodyText?translationNote+'<div class="prose"'+(originalLanguage?' lang="tr"':'')+'>'+prose(bodyText)+'</div>':'')+
      (video?'<iframe class="video" src="'+e(video)+'" title="'+e(title)+'" allowfullscreen></iframe>':'')+
      (gallery.length?'<div class="gallery'+(singlePhoto?' single-photo':'')+'" data-gallery>'+gallery.map((photo,index)=>'<button type="button" data-photo="'+index+'" aria-label="'+t('Fotoğrafı büyüt','放大照片','Enlarge photo')+' '+(index+1)+'">'+picture(photo.src,photo.alt,'loading="lazy"')+'</button>').join('')+
       '<dialog><button type="button" data-close aria-label="'+t('Kapat','关闭','Close')+'">×</button><figure><img alt=""><figcaption></figcaption></figure><div><button type="button" data-prev aria-label="'+t('Önceki','上一张','Previous')+'">←</button><button type="button" data-next aria-label="'+t('Sonraki','下一张','Next')+'">→</button></div></dialog></div>':'')+
      (item.showEmail&&item.email?'<p><a href="mailto:'+e(item.email)+'">'+e(item.email)+'</a></p>':'')+(item.attachment?'<p>'+link(item.attachment,t('Belgeyi indir','下载文件','Download document'))+'</p>':'')+(item.registration?'<p>'+link(item.registration,t('Başvuru','报名','Register'))+'</p>':'')+(item.map?'<p>'+link(item.map,t('Haritada aç','在地图上查看','Open map'))+'</p>':'')+(item.link?'<p>'+link(item.link,t('Kaynağı aç ↗','查看来源 ↗','Open source ↗'))+'</p>':'')+'</article>'+section(t('İlgili içerikler','相关内容','Related content'),'/'+item.kind,related)+section(t('Yazılar','文章','Articles'),'/yazilar',writings);
    if(item.slug==='biz-kimiz'&&bodyText){
      const [intro,...sections]=bodyText.split(/\n\n(?=## )/);
      const [purpose,fields,method]=sections;
      const topics=(fields||'').split(/\n\n(?=### )/);
      const heading=part=>part?.split('\n')[0].replace(/^#+ /,'')||'';
      const contents=part=>part?.split('\n').slice(1).join('\n').trim()||'';
      const principleLabels=t(['Karşılıklı saygı','Şeffaflık','Kapsayıcılık','Güvenilir bilgi paylaşımı'],['相互尊重','透明','包容','可靠的信息共享'],['Mutual respect','Transparency','Inclusion','Reliable information sharing']);
      body='<article class="wrap article about-detail"><h1>'+e(title)+'</h1>'+translationNote+'<section class="about-intro"><div class="prose">'+prose(intro)+'</div>'+picture(item.image,'','class="about-portrait"')+'</section>'+
        (purpose?'<section><h2>'+e(heading(purpose))+'</h2><div class="prose">'+prose(contents(purpose))+'</div></section>':'')+
        (fields?'<section><h2>'+e(heading(topics[0]))+'</h2><div class="about-topics">'+topics.slice(1).map(topic=>'<section><h3>'+e(heading(topic))+'</h3><div class="prose">'+prose(contents(topic))+'</div></section>').join('')+'</div></section>':'')+
        (method?'<section><h2>'+e(heading(method))+'</h2><ul class="about-principles">'+principleLabels.map(label=>'<li>'+e(label)+'</li>').join('')+'</ul><div class="prose">'+prose(contents(method))+'</div></section>':'')+'</article>';
    }
    if(item.slug==='baskanin-mesaji'){
      const role=t('Dernek Başkanı','协会主席','Association President');
      body='<article class="wrap article president-detail"><h1>'+e(title)+'</h1><figure>'+picture(item.image,item.alt||item.name||'','fetchpriority="high"')+'<figcaption><strong>'+e(item.name||item.alt)+'</strong><span>'+e(pick(item,'position')||role)+'</span></figcaption></figure><div class="president-letter"><h2>'+e(title)+'</h2><div class="prose">'+prose(bodyText||'')+'</div></div></article>';
    }
    if(['haberler','faaliyetler'].includes(item.kind))body=body.replace('</article>','<div class="article-share"><button class="cta" type="button" data-share>'+t('Bağlantıyı paylaş','分享链接','Share link')+'</button><span role="status" data-share-status data-copied="'+t('Bağlantı kopyalandı','链接已复制','Link copied')+'"></span></div></article>');
    if(!bodyText&&!pick(item,'summary')&&item.slug==='biz-kimiz')body=body.replace('</article>',empty+'</article>');
  } else if(path==='/iletisim') {
    title=t('İletişim','联系我们','Contact');
    const field=(key,label,type='text',required=true,max=120)=>'<label>'+e(label)+'<input name="'+key+'" type="'+type+'" '+(required?'required':'')+' maxlength="'+max+'" value="'+e(contact.row?.[key])+'"></label>';
    const address=s.offices.find(office=>office.address)?.address;
    const map=address?'<iframe class="contact-map" title="'+t('Dernek adresi','协会地址','Association address')+'" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" src="https://www.google.com/maps?q='+encodeURIComponent(address)+'&amp;output=embed"></iframe>':'';
    body='<section class="wrap article"><h1>'+title+'</h1><div class="contact-layout"><aside class="office-cards">'+(officeCards(true)||'<p>'+t('Kurumsal iletişim bilgileri henüz yayımlanmadı.','联系信息尚未公布。','Contact details have not been published yet.')+'</p>')+socials+'</aside><div class="contact-panel">'+(staticSite?'<p>'+t('Çevrimiçi iletişim formu şu anda kullanımda değil.','在线联系表单暂不可用。','The online contact form is currently unavailable.')+'</p>':'<h2>'+t('İletişim formu','联系表单','Contact Form')+'</h2>'+(contact.sent?'<p class="notice" role="status">'+t('Mesajınız alındı.','您的留言已收到。','Message received.')+'</p>':'')+(contact.error?'<p class="notice" role="alert">'+t('Zorunlu alanları ve e-posta adresini kontrol edin. Mesaj en az 10 karakter olmalı.','请检查必填项和电子邮件。留言至少需要 10 个字符。','Check the required fields and your email. The message must be at least 10 characters.')+'</p>':'')+
      '<form method="post" action="'+href(path)+'">'+field('name',t('Ad soyad','姓名','Full name'))+field('organization',t('Kurum (isteğe bağlı)','机构（选填）','Organisation (optional)'),'text',false,160)+field('email',t('E-posta','电子邮件','Email'),'email',true,254)+field('subject',t('Konu','主题','Subject'),'text',true,160)+field('phone',t('Telefon (isteğe bağlı)','电话（选填）','Phone (optional)'),'tel',false,40)+'<label>'+t('Mesaj','留言','Message')+'<textarea name="message" required minlength="10" maxlength="5000" rows="6">'+e(contact.row?.message)+'</textarea></label>'+(published.some(item=>item.slug==='kvkk')?'<label class="checkbox"><input type="checkbox" name="consent" required> '+link('/kvkk',t('Aydınlatma metnini okudum','我已阅读个人数据说明','I have read the privacy notice'))+'</label>':'')+'<label hidden>Website<input name="website" tabindex="-1" autocomplete="off"></label><button class="cta">'+t('Gönder','提交','Send')+'</button></form>')+'</div></div>'+map+'</section>';
  } else {
    const kind=path.slice(1), valid=Object.hasOwn(kinds,kind)&&!['sayfa','kategoriler'].includes(kind);
    if(valid) {
      title=label(kind);
      const source=all(kind);
      const categories=[...new Set(source.map(entry=>entry.category).filter(Boolean))];
      const years=[...new Set(source.map(entry=>(entry.eventDate||entry.date||'').slice(0,4)).filter(Boolean))].sort().reverse();
      const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
      const timing=filters.get('zaman');
      const hasTiming=entry=>!timing||(timing==='upcoming'?entry.eventDate>=today&&!['İptal edildi','Ertelendi','Tamamlandı'].includes(entry.eventStatus):(entry.endDate||entry.eventDate)<today||entry.eventStatus==='Tamamlandı');
      const filtered=source.filter(entry=>(!filters.get('kategori')||entry.category===filters.get('kategori'))&&(!filters.get('yil')||(entry.eventDate||entry.date||'').startsWith(filters.get('yil')+'-'))&&(!filters.get('ozel')||entry.category==='Özel Haber')&&hasTiming(entry));
      const select=(key,label,values)=>'<label>'+label+'<select name="'+key+'"><option value="">'+t('Tümü','全部','All')+'</option>'+values.map(value=>'<option'+(filters.get(key)===value?' selected':'')+'>'+e(value)+'</option>').join('')+'</select></label>';
      const archiveTools=filtered.length&&['haberler','faaliyetler'].includes(kind)?'<div class="archive-tools" data-archive-tools hidden><label>'+t('İçerik ara','搜索内容','Search content')+'<input type="search" data-archive-query></label><div data-archive-filters>'+select('kategori',t('Kategori','分类','Category'),categories)+select('yil',t('Yıl','年份','Year'),years)+'</div><label>'+t('Tarihe göre sırala','按日期排序','Sort by date')+'<select data-archive-sort><option value="default">'+t('Varsayılan','默认','Default')+'</option><option value="newest">'+t('En yeni','最新','Newest')+'</option><option value="oldest">'+t('En eski','最早','Oldest')+'</option></select></label></div>':'';
      body='<section class="wrap article archive"><h1>'+e(title)+'</h1>'+(kind==='haberler'?'<div class="filters">'+link(path,t('Tüm haberler','所有新闻','All news'))+link(path+'?ozel=1',t('Özel haber','专题新闻','Featured news'))+'</div>':'')+(['faaliyetler','haberler','galeri'].includes(kind)?'<form class="filters" action="'+href(path)+'">'+select('kategori',t('Kategori','分类','Category'),categories)+select('yil',t('Yıl','年份','Year'),years)+(kind==='faaliyetler'?'<label>'+t('Zaman','时间','Time')+'<select name="zaman"><option value="">'+t('Tümü','全部','All')+'</option><option value="upcoming"'+(timing==='upcoming'?' selected':'')+'>'+t('Yaklaşan','即将举行','Upcoming')+'</option><option value="past"'+(timing==='past'?' selected':'')+'>'+t('Geçmiş','已结束','Past')+'</option></select></label>':'')+(filters.get('ozel')?'<input type="hidden" name="ozel" value="1">':'')+'<button class="cta">'+t('Filtrele','筛选','Filter')+'</button></form>':'') +archiveTools+(filtered.length?'<div class="cards" data-archive-cards>'+filtered.map(entry=>card(entry)).join('')+'</div><p hidden data-archive-none>'+t('Sonuç bulunamadı.','未找到结果。','No results found.')+'</p><button class="cta" type="button" data-archive-more hidden>'+t('Daha fazla göster','显示更多','Show more')+'</button>':empty)+'</section>';
    } else {
      status=404;title=t('Sayfa bulunamadı','页面未找到','Page not found');
      body='<section class="wrap article"><h1>'+title+'</h1>'+link('/',t('Ana sayfaya dön','返回首页','Return home'))+'</section>';
    }
  }
  if(original&&!item&&s.missing==='notice'){
    status=200;title=t('Çeviri hazırlanıyor','译文准备中','Translation pending');
    body='<section class="wrap article"><h1>'+title+'</h1><a lang="tr" href="'+e(path)+'">Türkçe</a></section>';
  }
  const canonical=absolute(pick(item||{},'canonical'),origin)||origin+prefix+path;
  const alt=status!==200||preview?'':['tr','en','zh'].filter(language=>!original||complete(original,language)).map(language=>'<link rel="alternate" hreflang="'+(language==='zh'?'zh-Hans':language)+'" href="'+e(origin+(language==='tr'?'':'/'+language)+path)+'">').join('');
  const intro=path==='/'&&!preview&&s.opening!==false?'<template id="opening">'+opening.replace(/<svg class="branch"[\s\S]*?<\/svg>/g,'').replace(/<svg class="emblem"[\s\S]*?<\/svg>/,()=>picture(s.logo||'/dernek-logo.png','','class="emblem"')).replace('Vakfın açılış animasyonu',t('Derneğin açılış animasyonu','协会开场动画','Association opening animation')).replace('Türkiye Çin<br>Dostluk Vakfı',e(localized)).replace('Türkiye ve Çin arasında kalıcı dostluk',t('Türkiye ve Çin arasında kalıcı dostluk','携手共建土中持久友谊','Lasting friendship between Türkiye and China'))+'</template>':'';
  if(path!=='/'&&title){
    const parent=item&&item.kind!=='sayfa'?link('/'+item.kind,label(item.kind)):item?link('/biz-kimiz',t('Kurumsal','机构介绍','About')):'';
    const breadcrumb='<nav class="breadcrumb" aria-label="'+t('Sayfa konumu','当前位置','Breadcrumb')+'">'+link('/',t('Ana Sayfa','首页','Home'))+' <span aria-hidden="true">/</span> '+(parent?parent+' <span aria-hidden="true">/</span> ':'')+'<span aria-current="page">'+e(title)+'</span></nav>';
    body=body.replace(/<h1>[\s\S]*?<\/h1>/,'').replace(/<a class="back"[^>]*>[^<]*<\/a>/,'');
    body='<div class="page-banner"><div class="wrap">'+breadcrumb+'<h1>'+e(title)+'</h1></div></div>'+body;
  }
  const graphic=absolute(og||s.ogImage,origin);
  const structured=status!==200||preview?null:
    item?.kind==='haberler'?{'@context':'https://schema.org','@type':'NewsArticle',headline:title,description:summary,image:graphic||undefined,datePublished:item.publishAt||item.date||undefined,mainEntityOfPage:canonical}:
    path==='/'?{'@context':'https://schema.org','@type':'Organization',name:localized,url:canonical,logo:absolute(s.logo,origin)||undefined}:null;
  const html=shell({name:localized,title:pick(item||{},'seoTitle')||title,summary,canonical,alt,og:graphic,structured,favicon:safe(s.favicon),lang,noindex:!!preview||status!==200||!!item?.noindex||!!original&&!item,body:'<div id="page">'+header+'<main id="main" tabindex="-1">'+body+'</main>'+footer+'</div>'+intro});
  return {html,status};
}
export function admin(body,user) {
  return shell({name:names.tr,title:'Yönetim paneli',noindex:true,body:panelLayout(body,user)+'<script src="/panel.js" defer></script>'});
}
