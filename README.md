# IT Interview Academy

Sıfır bağımlılıklı kişisel mülakat eğitim platformu (Node 22.5+; Lab için `node:sqlite` gerekir).

```bash
node server.js                         # http://localhost:3000
ANTHROPIC_API_KEY=... node server.js   # bağlamsal AI değerlendirme (opsiyonel)
```

- İlerleme `data/db.json` içinde kalıcıdır (tarayıcıda localStorage yedeği vardır).
- API anahtarı yoksa cevaplar kural tabanlı (anahtar kavram) değerlendirilir; arayüzde açıkça belirtilir.
- İçerik: `public/content/*.js`. Yeni ders = `lessons*.js`'e bir nesne eklemek.
- Mimari: `server.js` (statik + /api/state + /api/evaluate + /api/lab/*), `lab.js` (gerçek ölçüm deneyleri), `public/app.js` (SPA), `public/lab.js` (Lab arayüzü).

## Kapsam
- 56 ders, 198 konunun tamamı bir derse bağlı (ilgili konular tek derste işlenir).
- 25 mülakat sorusu (8 mod), 15 senaryo, 26 sözlük terimi, 14 günlük plan, dashboard.
- OBİS Case Study Lab: indeks, N+1, cache, gerçek HTTP yük testi, yedek/geri yükleme tatbikatı (gerçek ölçüm); 10.000 kullanıcı kapasite ve load balancer (basit model). Sonuçlar Markdown rapora dönüşür.

## Sınırlar
- Lab ölçümleri yerel SQLite'a aittir; üretim DB'sinde mutlak süreler farklıdır.
- Mülakat soru bankası küçüktür (25); genişletilmesi gerekir.

## Masaüstü uygulaması (Electron)

```bash
npm install
npm run app          # geliştirme modunda pencere olarak aç
npm run dist:linux   # AppImage + tar.gz  (dist/)
npm run dist:win     # NSIS kurulum + portable (Windows'ta çalıştır)
npm run dist:mac     # dmg (macOS'ta çalıştır)
```

- Sunucu uygulama içinde yalnızca `127.0.0.1`'de, rastgele portta çalışır; Host/Origin kontrolü vardır.
- Veriler kullanıcı klasöründe tutulur (Windows `%APPDATA%/it-interview-academy/data`, macOS `~/Library/Application Support/...`, Linux `~/.config/...`).
- Anthropic API anahtarı: **Ayarlar** sayfasından girilir; işletim sistemi anahtarlığı varsa şifreli saklanır.
- `.github/workflows/release.yml`: `v*` etiketi push'lanınca üç işletim sistemi için derleyip sürüme ekler.
- İmzasız: Windows SmartScreen / macOS Gatekeeper uyarı verir (kod imzalama sertifikası gerekir).
