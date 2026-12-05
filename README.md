# Türkiye Çin Dostluk Vakfı

Türkçe ve Çince kurumsal site, ayrı yönetim paneli ve kalıcı SQLite veri tabanı. Node.js 24 LTS kullanır. İlk çalıştırmada veri tabanı şeması ve başlangıç kayıtları otomatik oluşur.

## Yerel kurulum

1. Node.js 24 LTS yükleyin.
2. Depo kökünde `cp .env.example .env` komutunu çalıştırın.
3. `npm start` komutuyla başlatın.
4. Siteyi `http://localhost:3000`, yönetim panelini `http://localhost:3000/panel` adresinden açın.
5. İlk kullanıcı için aşağıdaki komutu çalıştırın. Parolayı 14–200 karakter seçin. Komut standart girdiyi okur ve giriş sonuna kadar bekler.

```bash
read -rs -p 'Yönetici parolası: ' vakif_parolasi
printf '%s' "$vakif_parolasi" | npm run admin -- vakif admin
unset vakif_parolasi
```

Editör oluşturmak için son parametreyi `editor` yapın. Yöneticiler ayarlara ve iletişim mesajlarına erişebilir. Editörler içerik yönetir.

## Barındırma ve veri

Node.js 24 çalıştırabilen VPS veya kalıcı diskli tek sunuculu servis kullanın. Hizmeti güvenli HTTP ters vekili arkasında çalıştırın ve `SITE_URL` değerini tam HTTPS adresiyle değiştirin. İstekler farklı bir bağlama adresi gerektiriyorsa `HOST=0.0.0.0` tanımlayın. `DATA_DIR` kalıcı ve yazılabilir bir dizin olmalı. SQLite veri tabanını çalışan süreçte SQLite yedekleme aracıyla, yüklenen medya dizinini de ayrı olarak yedekleyin. GitHub Pages statik barındırma sunduğu için bu sunucu uygulaması için uygun değildir.

## Panel iş akışı

İçerikleri türüne göre açıp Türkçe ve Çince başlık, özet ve metin alanlarını, yayın durumunu, sırasını ve kalıcı adresini düzenleyebilirsiniz. Taslağı kaydedip Türkçe veya Çince önizlemesini açın. Ana sayfa kartı için öne çıkarma kutusunu işaretleyin. Önceki kalıcı adresler yayımdaki kayda yönlendirilir.

Albüm için birden fazla fotoğraf yükleyebilirsiniz. Kaydettikten sonra fotoğraf adreslerini içeren satırları sıralayın ve her satırda ayraçtan sonra alternatif metni girin. İlgili içeriklerde tür yolu olmadan kalıcı adres kullanın. Yazar alanını seçerek yazıyı yazar profiline ekleyin. İletişim mesajları panelde kayıt altına alınır.

Site ayarlarında mevcut JSON anahtarlarını koruyun. `slides` dizisinde masaüstü `image` ve mobil `mobile` adresleri ayrı, `active` alanı etkinlik durumudur. `logo`, `socials`, `offices`, `menu`, `footer`, `fields` ve `modules` anahtarları ilgili alanları yönetir. Görsel yükleyicinin verdiği adresi ilgili alana yapıştırın. Boş sosyal bağlantılar ziyaretçiye gösterilmez.

## Tasarım ve başlangıç kayıtları

- Referans görseldeki salon resmi temsili açılış görseli olarak kullanılıyor. Panelden gerçek kurumsal fotoğrafla değiştirilebilir.
- Kuruluş bilgileri, yönetim, iletişim, örnek faaliyetler ve albüm başlangıç kayıtları mevcut vakıf sitesinden alınmıştır. Eski sitedeki arşivin tamamı taşınmamıştır. Dış görseller resmî sitenin CDN adresleriyle başlatılır.
- Lisanslı Campton dosyalarını depo kökünün çalışma kopyasına `campton-regular.woff2`, `campton-medium.woff2`, `campton-semibold.woff2`, `campton-bold.woff2` adlarıyla ekleyin. Dosyalar sağlanana kadar sistem yazı tipi görünür. Çince glifler için işletim sistemine Noto Sans SC kurulabilir.
- Gizlilik ve çerez sayfaları taslak olarak başlar. Yayımlamadan önce kurumsal metinleri panelden onaylayın.
