const official = 'https://turkcindostlukvakfi.org.tr';
const cdn = 'https://turkcindostlukvakfiorgtr.teimg.com/turkcindostlukvakfi-org-tr/uploads/';
export const kinds = {
  sayfa:['Kurumsal sayfalar','机构页面'], faaliyetler:['Faaliyetler','活动'], haberler:['Haberler','新闻'],
  galeri:['Foto Galeri','相册'], yazarlar:['Yazarlar','作者'], yazilar:['Yazılar','文章'],
  yonetim:['Yönetim','理事会'], video:['Video','视频'], roportaj:['Röportaj','访谈'],
  biyografi:['Biyografi','人物传记'], anket:['Anket','问卷'], kategoriler:['Kategoriler','分类']
};
export const config = {
  logo:'/vakif-logo.png', socials:{}, statistics:[], partners:[],
  cooperation:['İş Birliği','Türkiye ve Çin arasında kalıcı iş birliğini destekliyoruz.','合作','促进土耳其与中国之间的长期合作。','/biz-kimiz'], offices:[
    {title:'Ankara Merkez',zh:'安卡拉总部',address:"Uğur Mumcu’nun Sokağı No:52/1, Gaziosmanpaşa, Ankara",phone:'+90 312 446 58 15'},
    {title:'İstanbul Şube',zh:'伊斯坦布尔分部',address:'Bestekar Şevki Bey Sokak No:10, Beşiktaş, İstanbul',phone:'+90 212 347 42 29'}
  ], slides:[{
    title:'Kültürle yakınlaşan iki ülke',zh:'以文化增进两国友谊',
    summary:'Türkiye ve Çin’in kültürel mirasını tanıtan etkinliklerle karşılıklı anlayışı güçlendiriyoruz.',
    summaryZh:'我们通过介绍土耳其和中国文化遗产的活动增进相互了解。',
    image:'/vakif-galeri.jpg',alt:'Shandong’dan dostlarla buluşma',href:'/galeri',button:'Fotoğraf Galerisi →',buttonZh:'浏览相册 →',active:true
  },{
    title:'Türkiye ve Çin arasında kalıcı dostluk',zh:'携手共建土中持久友谊',
    summary:'Türkiye ile Çin arasında kültür, bilim ve ekonomi alanlarında karşılıklı anlayışı, iş birliğini ve sürdürülebilir dostluğu geliştirmeyi amaçlıyoruz.',
    summaryZh:'我们致力于促进土耳其和中国在文化、科学及经济领域的相互理解、合作与长久友谊。',
    image:'/dostluk.webp', mobile:'', alt:'Türk ve Çin bayraklarının yer aldığı temsili salon', href:'/biz-kimiz', active:true
  },{
    title:'Diyalogdan iş birliğine',zh:'从对话走向合作',
    summary:'Kurumlar ve iş dünyası arasında yeni iş birliği fırsatları için diyalog kuruyoruz.',
    summaryZh:'我们促进机构与商界之间的对话，拓展新的合作机会。',
    image:'/vakif-ziyaret-pekin.jpg',alt:'Pekin Hizmet Ticareti Derneği ziyareti',href:'/faaliyetler',button:'Faaliyetleri Gör →',buttonZh:'查看活动 →',active:true
  }], fields:[
    ['Bilim','Akademik iş birliği ve ortak araştırmalarla bilgi paylaşımını destekliyoruz.','科学','推动学术合作、联合研究与知识交流。'],
    ['Ekonomi','İş dünyası arasında diyalog ve yeni iş birliği fırsatları geliştiriyoruz.','经济','促进商界对话，拓展合作机会。'],
    ['Kültür ve Sanat','İki ülkenin kültürel mirasını tanıtan etkinliklerle karşılıklı anlayışı güçlendiriyoruz.','文化与艺术','通过展示两国文化遗产的活动增进相互了解。']
  ], modules:['faaliyetler','baskanin-mesaji','haberler','galeri','yazarlar'],
  menu:[['/','Ana Sayfa','首页'],['kurumsal','Kurumsal','基金会',[['/biz-kimiz','Biz Kimiz','关于我们'],['/yonetim','Yönetim','理事会'],['/baskanin-mesaji','Başkanın Mesajı','主席致辞']]],['/faaliyetler','Faaliyetler','活动'],['/haberler','Haberler','新闻'],['/galeri','Galeri','相册'],['/ydam','YDAM','YDAM'],['/iletisim','İletişim','联系我们']],
  footer:[['/biz-kimiz','Biz Kimiz','关于我们'],['/yonetim','Yönetim','理事会'],['/galeri','Foto Galeri','相册'],['/kunye','Künye','机构信息'],['/gizlilik','Gizlilik','隐私政策'],['/cerez','Çerez Politikası','Cookie 政策']]
};
export const activityMedia = {
  'cin-halkinin-yabanci-ulkelerle-dostluk-dernegine-ziyaret':{date:'2026-12-01',image:'/vakif-ziyaret-cin.jpg'},
  'pekin-hizmet-ticareti-dernegine-ziyaret':{date:'2026-11-25',image:'/vakif-ziyaret-pekin.jpg'},
  'cin-insaat-muhendisligi-ve-yapim-sirketine-ziyaret':{date:'2026-11-24',image:'/vakif-pekin-temaslari.jpg'}
};
const page = (slug,title,zh,body,bodyZh,extra={}) => ({kind:'sayfa',slug,title,zh,body,bodyZh,...extra});
export const seed = [
  page('biz-kimiz','Biz Kimiz','关于我们','Hasan Çapan öncülüğünde 24 Aralık 2009’da Ankara’da kurulan vakıf, Türkiye ve Çin arasındaki dostluğu ve iş birliğini geliştirmek için çalışır. Akademik, ekonomik ve kültürel alanlarda karşılıklı bilgi ve deneyim paylaşımını destekler.','基金会于2009年12月24日在安卡拉成立，由哈桑·恰潘发起，致力于发展土耳其与中国的友谊与合作，促进学术、经济和文化交流。',{link:official+'/biz-kimiz'}),
  page('baskanin-mesaji','Başkanın Mesajı','主席致辞','Hasan Çapan, küreselleşen dünyada Türkiye ve Çin arasındaki siyasi, ekonomik ve stratejik iş birliğinin önemini ele alıyor.','哈桑·恰潘探讨全球化背景下土中政治、经济与战略合作的重要性。',{image:cdn+'2026/02/baskan-1.jpg',alt:'Hasan Çapan',link:official+'/baskanin-mesaji'}),
  page('ydam','YDAM','YDAM','Yakın Doğu Araştırmaları Merkezi','近东研究中心',{link:'https://ydam.org.tr/'}),
  page('kunye','Künye','机构信息','Türkiye Çin Dostluk Vakfı','土耳其中国友好基金会'),
  page('gizlilik','Gizlilik','隐私政策','İletişim formu üzerinden ilettiğiniz bilgiler, mesajınızın değerlendirilmesi ve yanıtlanması amacıyla saklanır.','通过联系表提交的信息用于处理并回复您的留言。',{status:'draft'}),
  page('cerez','Çerez Politikası','Cookie 政策','Tema seçiminiz tarayıcıda saklanır. Yönetim paneli oturum çerezi kullanır.','主题设置保存在浏览器中。管理后台使用会话 Cookie。',{status:'draft'}),
  ...[['hasan-capan','Hasan Çapan','Başkan','主席'],['ersin-ercin','Ersin Erçin','Başkan Yardımcısı','副主席'],['ozgur-kahraman','Özgür Kahraman','Başkan Yardımcısı','副主席']].map(([slug,title,summary,summaryZh],order)=>({kind:'yonetim',slug,title,zh:title,summary,summaryZh,order,image:order===0?cdn+'2026/02/baskan-1.jpg':''})),
  ...[
    ['faaliyetler','cin-halkinin-yabanci-ulkelerle-dostluk-dernegine-ziyaret','Çin Halkının Yabancı Ülkelerle Dostluk Derneği ziyareti','Vakıf heyetinin Çin’de gerçekleştirdiği kurumsal ziyaret.'],
    ['faaliyetler','pekin-hizmet-ticareti-dernegine-ziyaret','Pekin Hizmet Ticareti Derneği ziyareti','Vakıf heyetinin Pekin’de gerçekleştirdiği kurumsal ziyaret.'],
    ['faaliyetler','cin-insaat-muhendisligi-ve-yapim-sirketine-ziyaret','Hasan Çapan’ın Pekin temasları','Vakıf başkanının Pekin’de Çin Komünist Partisi yetkilileriyle görüşmesi.'],
    ['haberler','turkiye-cin-dostluk-vakfi-baskani-hasan-capana-cinden-dostluk-elcisi-odulu','Hasan Çapan’a Dostluk Elçisi Ödülü','Vakıf başkanına Çin’den Dostluk Elçisi Ödülü verildi.']
  ].map(([kind,slug,title,summary],order)=>({kind,slug,title,summary,body:summary,...activityMedia[slug],link:official+'/'+slug,category:kind==='haberler'?'Özel Haber':'Ziyaretler',order}))
];

config.logo=cdn+'2026/02/turkcindostluk.png';
const details=[
  ['2026-12-01',cdn+'2026/12/whatsapp-image-2026-12-01-at-101551.jpeg','访问中国人民对外友好协会','基金会主席哈桑·恰潘会见中国人民对外友好协会副会长孙学庆。'],
  ['2026-11-25','/vakif-ziyaret-pekin.jpg','访问北京服务贸易协会','基金会主席哈桑·恰潘访问北京服务贸易协会。'],
  ['2026-11-24','https://turkcindostlukvakfiorgtr.teimg.com/crop/1280x720/turkcindostlukvakfi-org-tr/uploads/2026/11/a47c0eb3af3fdf4952f9dbaed1e17387.jpg','哈桑·恰潘在北京开展交流','基金会主席哈桑·恰潘在北京与中国共产党有关官员会面。'],
  ['2026-11-20','','哈桑·恰潘获友好使者奖','基金会主席获颁友好使者奖。']
];
seed.filter(item=>['faaliyetler','haberler'].includes(item.kind)).forEach((item,index)=>{
  const [date,image,zh,bodyZh]=details[index];
  Object.assign(item,{date,image,zh,bodyZh,summaryZh:bodyZh,alt:item.title});
});
seed.find(item=>item.slug==='ersin-ercin').image='https://ydamorgtr.teimg.com/ydam-org-tr/uploads/2026/03/adsiz-tasarim.png';
seed.find(item=>item.slug==='ozgur-kahraman').image=cdn+'2026/03/adsiz-tasarim-3.png';
const album=['2026/03/foto-galeri-6-1.png','2026/03/foto-galeri-6-2.png'].map((path,i)=>({src:cdn+path,alt:'Shandong fotoğraf albümü – '+(i+1)}));
seed.push({kind:'galeri',slug:'guzel-shandong-konfucyus-memleketinden-dostlarla-bir-araya-geldik-1',title:'Shandong’dan dostlarla buluşma',zh:'与山东友人相聚',category:'Ziyaretler',date:'2026-03-02',image:album[0].src,photos:album,link:official+'/foto-galeri/guzel-shandong-konfucyus-memleketinden-dostlarla-bir-araya-geldik-1'});
