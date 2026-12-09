# Türkiye–Çin İpekyolu Dostluk Derneği

Türkçe, İngilizce ve basitleştirilmiş Çince ziyaretçi sitesi ile tek yöneticili içerik yönetimi. Dinamik çalışma biçimi Node.js 24 LTS ve SQLite kullanır, npm bağımlılığı gerektirmez.

## Yerel kurulum

1. Node.js 24 LTS yükleyin. `cp .env.example .env` ile başlangıç ayarlarını oluşturun.
2. Bir yönetici parolası belirleyin. Parola komut satırı argümanı olarak aktarılmaz.

   ```bash
   read -rs -p 'Yönetici parolası: ' dernek_parolasi
   printf '%s' "$dernek_parolasi" | npm run admin -- dernek
   unset dernek_parolasi
   ```

3. `npm start` ile başlatın. Site `http://localhost:3000`, panel `http://localhost:3000/panel` adresindedir.

Parola sıfırlamak için aynı komutu mevcut kullanıcı adıyla yeniden çalıştırın. İşlem önceki oturumları iptal eder. İkinci yönetici hesabı oluşturulamaz.

## Yayınlama

Panel, ziyaretçi sitesi ve iletişim formu aynı uzun süre çalışan Node sürecini kullanır. HTTPS ters vekil kullanın, `SITE_URL` değerini kullanıcıların erişeceği tam HTTPS kökeniyle eşleştirin. Konteynerde gerekirse `HOST=0.0.0.0` tanımlayın. `DATA_DIR` kalıcı diskte, uygulama için yazılabilir ve web kökünün dışında tutulmalıdır. Tek sunucu süreci ve tek kalıcı disk kullanın.

`node build-public.mjs` Vercel için bağımsız bir statik çıktı üretir. Bu çıktıda panel ve iletişim formu bulunmaz. Paneldeki değişiklikler doğrudan dinamik siteye yansır. Statik dosyalar yalnızca başlangıç içeriğinden oluşturulur.

## Mevcut veriler ve içerikler

Dernek sürümü ilk çalıştırmada `association.sqlite` oluşturur. Önceki `vakif.sqlite` veritabanına yazılmaz. Dernek ve vakıf sürümleri için ayrı `DATA_DIR` kullanın. Canlı dosyaları veya eski veritabanını silmeden önce yedek alın.

Gamze Dürmez’in Türkçe mesajı, İngilizce ve basitleştirilmiş Çince çevirileri, portresi ve dernek logosu başlangıç içeriğine dahildir. Kurumca sağlanacak Biz Kimiz metni, gerçek yönetim kurulu listesi, onursal üyeler, iletişim bilgileri ve KVKK metni panelden girilebilir. Örnek haber, duyuru ve faaliyet taslaktır. Herhangi bir lisanslı Campton dosyası yoksa sistem yazı tipi kullanılır. Lisanslı `campton-regular.woff2`, `campton-medium.woff2`, `campton-semibold.woff2` ve `campton-bold.woff2` dosyalarını proje köküne koyarak fontu etkinleştirebilirsiniz.

## Panel ve bakım

Panelden yazılar ve çeviriler, yayın durumu ve planlama, kurumsal kayıtlar, anasayfa bölümleri, slider, menü, iletişim bilgileri ve medya yönetilir. İleri yayın zamanı İstanbul saati olarak girilir. Çöpten döndürülen içerik taslağa alınır. İşlem geçmişi önemli değişikliklerin önceki durumlarını gösterir.

Panelden alınan gzip yedeği içerik, ayarlar, medya ve iletişim mesajlarını içerir. İçeriğinde kişisel veriler bulunabilir, özel erişimle saklayın. Sunucu düzeyinde SQLite çevrimiçi yedeğini ve medya dizinini birlikte saklayın. Bir yedeği mevcut sisteme dokunmadan geri yüklemek için `node restore.mjs YEDEK.json.gz YENİ_VERİ_DİZİNİ` kullanın. Yeni dizine yönetici hesabı oluşturup içeriği doğruladıktan sonra yayın yapılandırmasındaki `DATA_DIR` değerini değiştirebilirsiniz. Panelden e-posta gönderimi mevcut değildir.

## Mevcut sınırlar

Editör, temel metin biçimlendirmesi ve sunucuya otomatik geçici taslak kaydı ve kurtarma sunar. Gelişmiş zengin metin düzenleme, medya dönüştürme ve fotoğraf kırpma araçları bu sürümde tamamlanmadı. Analitik alanı yapılandırma olarak saklanır. Bir sağlayıcıya bağlı canlı analitik raporu üretilmez.
