import { bodyEn, bodyZh } from './president-translations.mjs';

export const kinds = {
  sayfa: ['Kurumsal sayfalar', '机构页面', 'Institutional pages'],
  haberler: ['Güncel Haberler', '最新新闻', 'Latest News'],
  faaliyetler: ['Faaliyetler', '活动', 'Activities'],
  duyurular: ['Duyurular', '公告', 'Announcements'],
  yonetim: ['Yönetim Kurulu', '理事会', 'Board of Directors'],
  'onursal-uyelik': ['Onursal Üyelik', '荣誉会员', 'Honorary Membership'],
  ortaklar: ['İş Birliği Yapılan Kurumlar', '合作机构', 'Partner Institutions'],
  galeri: ['Fotoğraf Galerisi', '相册', 'Photo Gallery'],
  kategoriler: ['Kategoriler', '分类', 'Categories'],
  etiketler: ['Etiketler', '标签', 'Tags']
};
export const names = {
  tr: 'Türkiye–Çin İpekyolu Dostluk Derneği',
  en: 'Türkiye–China Silk Road Friendship Association',
  zh: '土中丝路友好协会'
};
const institutional = [
  ['/biz-kimiz','Biz Kimiz?','关于我们','About Us'],
  ['/baskanin-mesaji','Başkanın Mesajı','主席致辞','Message from the President'],
  ['/yonetim',...kinds.yonetim],
  ['/onursal-uyelik',...kinds['onursal-uyelik']]
];
export const config = {
  name:names.tr, nameEn:names.en, nameZh:names.zh, logo:'/dernek-logo.png', socials:{}, statistics:[], partners:[],
  offices:[], fields:[
    ['Kültürel İş Birliği','İki ülke halkları arasında kalıcı dostluk.','文化合作','促进两国人民长久友谊。','/faaliyetler','Cultural Cooperation','Lasting friendship between our communities.'],
    ['Eğitim ve Akademi','Öğrenci değişimi ve ortak projeler.','教育与学术','学生交流与联合项目。','/faaliyetler','Education and Academia','Student exchanges and joint projects.'],
    ['Ekonomik İş Birliği','Ticaret ve yatırım fırsatları.','经济合作','贸易与投资机遇。','/faaliyetler','Economic Cooperation','Trade and investment opportunities.'],
    ['Bilim ve Teknoloji','Ortak araştırma ve inovasyon çalışmaları.','科学与技术','联合研究与创新。','/faaliyetler','Science and Technology','Joint research and innovation.']
  ], cooperation:null, opening:true, missing:'hide',
  slides:[{
    title:'Türkiye ve Çin Arasında Kalıcı Dostluk', zh:'携手共建土中持久友谊', en:'Lasting friendship between Türkiye and China',
    summary:'Kültür, eğitim, ekonomi, bilim ve teknoloji alanlarında iş birliğini güçlendiriyoruz.',
    summaryZh:'促进文化、教育、经济、科学与技术领域的合作。',
    summaryEn:'Cooperation in culture, education, economics, science and technology.',
    image:'/ipekyolu-slider.webp', mobile:'/ipekyolu-slider-mobil.webp', href:'/biz-kimiz', href2:'/baskanin-mesaji', active:true,
    button:'Derneğimiz Hakkında', buttonZh:'关于协会', buttonEn:'About the Association', button2:'Başkanın Mesajı', button2Zh:'主席致辞', button2En:'President’s Message'
  }],
  modules:['baskanin-mesaji','haberler','faaliyetler','biz-kimiz','galeri','ortaklar','duyurular'],
  menu:[['/','Anasayfa','首页','Home'],['kurumsal','Kurumsal','机构介绍','About',institutional],['/faaliyetler',...kinds.faaliyetler],['/haberler',...kinds.haberler],['/iletisim','İletişim','联系我们','Contact']],
  footer:[...institutional,['/iletisim','İletişim','联系我们','Contact'],['/kvkk','KVKK','个人数据保护','Personal data protection']],
  sitemap:true
};
export const activityMedia = {};
export const seed = [
  {
    kind:'sayfa', slug:'baskanin-mesaji', title:'Başkanın Mesajı', zh:'主席致辞', en:'Message from the President',
    name:'Gamze Dürmez', image:'/gamze-durmez.webp', alt:'Gamze Dürmez', summary:'Gamze Dürmez · Dernek Başkanı',
    summaryEn:'Gamze Dürmez · Association President', summaryZh:'Gamze Dürmez · 协会主席',
    bodyEn, bodyZh,
    body:`Değerli ziyaretçilerimiz, kıymetli üyelerimiz ve Türkiye ile Çin arasındaki dostluğa gönül veren tüm dostlarımız,

Türkiye–Çin İpekyolu Dostluk Derneği adına sizleri saygı ve muhabbetle selamlıyorum.

Tarihî İpek Yolu, yüzyıllar boyunca ticaretin yanı sıra bilginin, sanatın, inançların ve yaşam biçimlerinin de dolaştığı bir güzergâh oldu. Anadolu ile Çin’i birbirine bağlayan bu tarihsel mirasa bugün sahip çıkmanın yolu, birbirimizi daha yakından tanımak, farklı deneyimlerden öğrenmek ve ortak çalışmalar için kalıcı ilişkiler kurmaktır. Derneğimizi bu anlayışla kurduk.

**Amacımız, Türkiye ile Çin arasındaki dostluğu toplumun farklı kesimlerine taşıyarak eğitimden kültüre, ekonomiden bilim ve teknolojiye uzanan alanlarda somut iş birliğine dönüştürmektir.** Üniversitelerin, araştırma merkezlerinin, yerel yönetimlerin, meslek kuruluşlarının, iş dünyasının ve sivil toplumun bu ilişkiye farklı deneyim ve imkânlar kattığına inanıyoruz. Dernek olarak bu kurumların birbirini tanımasına, ortak önceliklerini belirlemesine ve birlikte çalışabileceği alanları geliştirmesine katkı sunmayı hedefliyoruz.

### Kültür, eğitim ve gençlik

Bir toplumu yakından tanımak, o toplumun diline, tarihine ve gündelik yaşamına ilgi duymakla başlar. Türkiye’nin kültürel birikimini Çin’de, Çin’in kültürel birikimini Türkiye’de daha geniş kitlelerle buluşturmak istiyoruz. Sergiler, söyleşiler, çeviri çalışmaları ve sanat buluşmaları yoluyla Türk ve Çinli sanatçıların, yazarların ve kültür kurumlarının doğrudan temas kurabileceği ortamlar oluşturmayı amaçlıyoruz.

Üniversiteler ve araştırma merkezleri arasındaki iş birliğini de bu yakınlaşmanın önemli bir parçası olarak görüyoruz. Akademik heyet ziyaretleri, ortak seminerler, öğrenci değişimleri ve genç araştırmacıları buluşturan programlar önceliklerimiz arasında yer alıyor. Özellikle gençlerin birbirlerinin ülkelerini doğrudan deneyimleyebilmelerini ve kendi ortak projelerini geliştirebilmelerini önemsiyoruz. Bugün öğrenciler ve genç araştırmacılar arasında kurulan ilişkiler, gelecekte bilimsel, kültürel ve mesleki iş birliklerinin temelini oluşturabilir.

### Ekonomik iş birliği, teknoloji ve sürdürülebilir kalkınma

Türkiye ve Çin’in üretim, girişimcilik ve teknoloji alanlarındaki deneyimleri, birlikte çalışmak için geniş bir zemin sunuyor. İş dünyası buluşmaları, sektörel toplantılar ve karşılıklı heyet ziyaretleri aracılığıyla şirketlerin, meslek kuruluşlarının ve yatırımcıların güvenilir bilgiye ve ilgili muhataplara ulaşmasını kolaylaştırmayı hedefliyoruz. Küçük ve orta ölçekli işletmelerin de bu temaslara katılabilmesini önemsiyoruz.

Ulaştırma ve lojistik, demiryolu sistemleri, yenilenebilir enerji, çevre teknolojileri, elektrikli ulaşım ve sürdürülebilir şehircilik, iki ülkenin bilgi ve deneyim paylaşabileceği başlıca alanlar arasında yer alıyor. Bu konularda üniversiteleri, uzmanları, yerel yönetimleri ve sektör temsilcilerini bir araya getirerek ortak araştırma, teknik bilgi paylaşımı ve proje geliştirme imkânlarını değerlendirmek istiyoruz. Yatırım ve teknoloji görüşmelerinde çevresel etkilerin, yerel ihtiyaçların ve uzun vadeli toplumsal faydanın da ele alınmasını önemsiyoruz.

### Şehirler ve toplumlar arasında kalıcı ilişkiler

Türkiye ile Çin arasındaki ilişkilerin gelişmesinde şehirlerin özel bir yeri var. Bir belediyenin ulaşım veya çevre yönetimi deneyimi, bir üniversitenin araştırma birikimi ya da bir şehrin kültür ve turizm alanındaki çalışmaları, başka bir şehir için değerli bir öğrenme fırsatı olabilir. Yerel yönetimler, üniversiteler ve sivil toplum kuruluşları arasında doğrudan temasları destekleyerek bu deneyimlerin paylaşılmasına katkı sağlamayı amaçlıyoruz.

Çalışmalarımızda **karşılıklı saygıyı, güvenilir bilgi paylaşımını ve düzenli takibi** esas alıyoruz. Bir görüşmenin kalıcı değer kazanması, tarafların ortak bir hedef belirlemesine ve üzerinde mutabık kaldıkları adımları takip etmesine bağlıdır. Derneğimiz, kurulan temasların zaman içinde ortak programlara, araştırmalara ve sürdürülebilir iş birliklerine dönüşmesi için çalışacaktır.

Türkiye ile Çin arasındaki dostluğa katkı sunan tüm kişi ve kurumlara teşekkür ediyor, sizleri saygıyla selamlıyorum.

**Gamze Dürmez**
Türkiye–Çin İpekyolu Dostluk Derneği Başkanı`
  },
  {"kind":"sayfa","slug":"biz-kimiz","title":"Biz Kimiz?","en":"About Us","zh":"关于我们","body":"**Türkiye–Çin İpekyolu Dostluk Derneği**, Türkiye ile Çin halklarının birbirini daha yakından tanıması ve iki ülke arasında kalıcı iş birlikleri kurulması amacıyla Ankara’da kurulmuş bir sivil toplum kuruluşudur. Eğitimden kültür ve sanata, spordan ticarete, bilim ve teknolojiden çevreye kadar geniş bir alanda çalışan kişi ve kurumları bir araya getirmeyi hedefliyoruz.\n\nAdımızı, Anadolu ile Çin’i birbirine bağlayan tarihî İpek Yolu’ndan alıyoruz. Bu güzergâh, yüzyıllar boyunca tüccarların, gezginlerin, zanaatkârların ve bilginlerin karşılaştığı, bilginin ve kültürün paylaşıldığı bir yol oldu. Bugün bu mirası, iki ülkenin insanları arasında doğrudan temas kurarak ve ortak fikirlerin uygulanabilir projelere dönüşmesine katkı sağlayarak yaşatmak istiyoruz.\n\n### Amacımız\n\nTürkiye ile Çin arasındaki dostluğun toplumun farklı kesimleri tarafından sahiplenilmesini önemsiyoruz. Bir öğrencinin dil ve kültür programına katılabilmesi, bir sanatçının eserini diğer ülkedeki izleyicilerle buluşturabilmesi ya da bir girişimcinin güvenilir bir iş ortağına ulaşabilmesi, bu dostluğun günlük hayattaki karşılıklarıdır.\n\nDernek olarak üniversiteler, okullar, araştırma merkezleri, belediyeler, kültür kurumları, spor kulüpleri, meslek kuruluşları, şirketler ve sivil toplum kuruluşları arasında iletişim kurulmasını kolaylaştırmayı amaçlıyoruz. Bu temasların karşılıklı ziyaretlere, ortak programlara ve uzun vadeli iş birliklerine dönüşmesini destekliyoruz.\n\n### Çalışma Alanlarımız\n\n### Eğitim, dil ve akademik iş birliği\n\nTürkçe ve Çince öğrenimine yönelik çalışmaları, üniversiteler arası iş birliklerini, öğrenci ve akademisyen değişimlerini, ortak seminerleri ve araştırma projelerini desteklemeyi hedefliyoruz. Öğrencilerin ve genç araştırmacıların karşılıklı eğitim olanakları hakkında bilgiye erişmesini, farklı akademik çevrelerle tanışmasını ve ortak çalışmalar geliştirmesini önemsiyoruz. Mesleki eğitim ve staj konularında da eğitim kurumlarıyla iş dünyasını bir araya getirebilecek girişimlere açığız.\n\n### Kültür, sanat ve kültürel miras\n\nTürkiye’nin kültürel birikimini Çin’de, Çin’in kültürel birikimini Türkiye’de daha geniş kitlelerle buluşturmayı amaçlıyoruz. Sergiler, konserler, film gösterimleri, edebiyat söyleşileri ve çeviri çalışmaları yoluyla sanatçıların, yazarların, çevirmenlerin ve kültür kurumlarının doğrudan ilişki kurmasını destekliyoruz. Geleneksel el sanatları, gastronomi, müzeler ve kültürel mirasın korunması da birlikte çalışmak istediğimiz alanlar arasında yer alıyor.\n\n### Gençlik ve spor\n\nGençlerin kendi fikirlerini geliştirebildiği ve ortak projelerde sorumluluk alabildiği programlara önem veriyoruz. Gençlik kampları, gönüllülük çalışmaları ve öğrenci kulüpleri arasındaki buluşmaların bu amaca katkı sağlayacağına inanıyoruz. Spor alanında ise okul ve kulüpler arasında dostluk karşılaşmaları, sporcu ve antrenör buluşmaları, geleneksel sporların tanıtımı ve erişilebilir spor etkinlikleri için ortaklıklar geliştirmeyi hedefliyoruz.\n\n### Ticaret, yatırım ve girişimcilik\n\nTürk ve Çinli şirketlerin, girişimcilerin ve meslek kuruluşlarının birbirlerinin pazarlarını ve çalışma kültürlerini daha iyi tanımasına katkı sunmayı amaçlıyoruz. İş heyetleri, sektörel toplantılar, fuarlar ve iş görüşmeleri aracılığıyla firmaların doğru muhataplara ulaşmasını ve karşılıklı iş birliği olanaklarını değerlendirmesini destekliyoruz. KOBİ’lerin, kadın girişimcilerin ve genç girişimcilerin de bu temaslara katılmasını önemsiyoruz. Üretim, tarım ve gıda, lojistik, turizm ve teknoloji alanlarında ortaklık, yatırım ve deneyim paylaşımı fırsatlarına açığız.\n\n### Bilim, teknoloji, çevre ve sürdürülebilir kalkınma\n\nÜniversiteler, araştırma merkezleri, yerel yönetimler ve sanayi kuruluşları arasında bilimsel ve teknik bilgi paylaşımını teşvik ediyoruz. Ulaştırma ve demiryolu sistemleri, elektrikli ulaşım, yenilenebilir enerji, atık yönetimi, döngüsel ekonomi ve sürdürülebilir şehircilik, ortak çalışmalar geliştirmeyi hedeflediğimiz konular arasında bulunuyor. Bu alanlardaki iş birliklerinde yerel ihtiyaçları, çevresel etkileri ve toplumun uzun vadeli yararını gözetiyoruz.\n\n### Turizm, şehirler arası ilişkiler ve yerel iş birliği\n\nTürkiye ve Çin’in tarihî, kültürel ve doğal zenginliklerinin karşılıklı tanıtılmasına katkı sunmak istiyoruz. Kültür rotaları, gastronomi etkinlikleri ve tematik ziyaretler, iki ülkeyi yerinde tanımak için somut fırsatlar sunuyor. Belediyeler, yerel kurumlar ve turizm kuruluşları arasında kurulacak temasları, kardeş şehir girişimlerini ve şehirlerin ulaşım, çevre, kültür ve turizm alanlarındaki deneyimlerini paylaşmalarını desteklemeyi amaçlıyoruz.\n\n### Sivil toplum, gönüllülük ve toplumsal katılım\n\nDostluk ilişkilerinin geniş bir katılımla gelişeceğine inanıyoruz. Gönüllülerin, gençlerin, kadınların ve engelli bireylerin kültürel, eğitsel ve sosyal çalışmalara eşit ve erişilebilir biçimde katılabilmesini önemsiyoruz. Türkiye ve Çin’deki sivil toplum kuruluşlarıyla gönüllülük, fırsat eşitliği ve toplumsal dayanışma alanlarında deneyim paylaşımına ve ortak projelere açığız.\n\n### Nasıl Çalışıyoruz?\n\nÇalışmalarımızı **karşılıklı saygı, şeffaflık, kapsayıcılık ve güvenilir bilgi paylaşımı** ilkeleriyle yürütüyoruz. İki ülkedeki paydaşların ihtiyaçlarını dinlemeyi, ortak hedefleri birlikte belirlemeyi ve görüşmelerde kararlaştırılan adımları düzenli biçimde takip etmeyi önemsiyoruz. Bir iş birliğinin değerini, zaman içinde ürettiği sonuçlarda görüyoruz. Bir öğrenciye açılan eğitim olanağı, bir sanatçıya sunulan sergileme imkânı veya iki kurumun birlikte geliştirdiği bir proje bu sonuçlardan bazılarıdır.","summary":"Türkiye–Çin İpekyolu Dostluk Derneği, Türkiye ile Çin halklarının birbirini daha yakından tanıması ve iki ülke arasında kalıcı iş birlikleri kurulması amacıyla Ankara’da kurulmuş bir sivil toplum kuruluşudur. Eğitimden kültür ve sanata, spordan ticarete, bilim ve teknolojiden çevreye kadar geniş bir alanda çalışan kişi ve kurumları bir araya getirmeyi hedefliyoruz."},
  {kind:'yonetim',slug:'gamze-durmez',title:'Gamze Dürmez',en:'Gamze Dürmez',zh:'Gamze Dürmez',summary:'Dernek Başkanı',summaryEn:'Association President',summaryZh:'协会主席',image:'/gamze-durmez.webp'},
  ...[['haberler','ornek-haber','Örnek haber'],['faaliyetler','ornek-faaliyet','Örnek faaliyet'],['duyurular','ornek-duyuru','Örnek duyuru']].map(([kind,slug,title])=>({kind,slug,title,status:'draft',summary:'Paneli denemek için oluşturulmuş örnek içerik.'}))
];
