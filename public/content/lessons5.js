(function(){
const Q=(q,o,a,e)=>({q,o,a,e});
const T=(intro,...b)=>[intro,...b.map(x=>'• '+x)].join('\n');
const C=(lang,caption,text)=>({lang,caption,text});
const mk=(module,level,title,en,purpose,simple,technical,example,code,why,question,answer,pitfalls,related,quiz)=>({module,level,title,en,purpose,simple,technical,example,diagram:null,code,why,question,answer,pitfalls,related,quiz});
Object.assign(window.LESSONS,{

xss: mk('m6',2,`XSS, CSRF ve Security Headers`,`Cross-Site Scripting, CSRF & Security Headers`,
`Tarayıcı tarafı saldırılarını (zararlı betik enjeksiyonu, kullanıcı adına sahte istek) ve bunlara karşı HTTP başlıklarıyla savunmayı açıklar.`,
`XSS: yorum kutusuna yazılan zararlı kodun diğer kullanıcıların tarayıcısında çalışması. CSRF: kullanıcı giriş yapmışken başka bir sitenin onun adına gizlice işlem yaptırması.`,
T(`XSS türleri: stored (veritabanına kaydedilir), reflected (URL'den yansır), DOM-based (istemci kodu). Etki: oturum çalma, kullanıcı adına işlem, sahte arayüz.`,
`XSS savunması: çıktıyı bağlama göre encode et (HTML/JS/URL), frameworklerin otomatik kaçışını kapatma (innerHTML/dangerouslySetInnerHTML dikkat), girdiyi doğrula, HttpOnly cookie, Content-Security-Policy (CSP).`,
`CSRF: tarayıcı cookie'yi otomatik gönderdiği için başka sitedeki form/istek kullanıcı oturumuyla çalışabilir. Savunma: SameSite cookie (Lax/Strict), CSRF token (anti-forgery), Origin/Referer kontrolü, durum değiştiren işlemleri GET ile yapmama. Bearer token'ı header'da taşıyan API'ler CSRF'e daha az açıktır.`,
`Güvenlik başlıkları: Strict-Transport-Security (HSTS: hep HTTPS), Content-Security-Policy, X-Content-Type-Options: nosniff, frame-ancestors/X-Frame-Options (clickjacking), Referrer-Policy, Permissions-Policy.`,
`CORS CSRF/XSS çözümü değildir.`),
`Duyuru panosunda akademisyen duyuru yazarken HTML'e izin veriliyorsa, kötü niyetli bir kullanıcı zararlı betik ekleyip öğrencilerin tarayıcısında çalıştırabilir. HTML temizleme (sanitize) ve CSP bunu azaltır.`,
C(`js`,`Çıktı kaçışı ve başlıklar`,`// Sorunlu: kullanıcı girdisini HTML olarak basmak
// el.innerHTML = comment;           // XSS riski
el.textContent = comment;            // güvenli: metin olarak basılır

// Express: güvenlik başlıkları (helmet kullanılabilir)
app.use((req, res, next) => {
  res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'");
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
// Cookie: oturum cookie'si
res.cookie('sid', id, { httpOnly: true, secure: true, sameSite: 'lax' });`),
`Web güvenliğinin klasikleri; öğrenci portalları kullanıcı girdisi ve oturum cookie'leriyle doludur.`,
`XSS ile CSRF arasındaki fark nedir? Nasıl önlersiniz?`,
`XSS'te saldırgan zararlı betiği kurbanın tarayıcısında hedef sitenin bağlamında çalıştırır; CSRF'te ise kurbanın tarayıcısını, açık oturumunu kullanarak istemediği bir isteği göndermeye zorlar. XSS'e karşı çıktıyı bağlamına göre kaçışlar, HTML'i sanitize eder, CSP ve HttpOnly cookie kullanırım. CSRF'e karşı SameSite cookie, CSRF token ve Origin kontrolü uygularım. Ek olarak HSTS ve nosniff gibi başlıkları eklerim.`,
[`XSS ve CSRF'i karıştırmak.`,`Sadece istemci tarafında doğrulama yapmak.`,`innerHTML ile kullanıcı verisi basmak.`,`CSP'yi 'unsafe-inline' ile anlamsızlaştırmak.`],
[`owasp`,`sqli`,`cookies`,`jwt`,`cors`],
[Q(`XSS'e karşı birincil savunma?`,[`Çıktıyı bağlamına göre kaçışlamak`,`Sadece HTTPS`,`CORS`,`Hız sınırı`],0,`Encode/sanitize + CSP.`),
Q(`CSRF'e karşı hangi cookie özelliği yardımcı olur?`,[`SameSite`,`Path`,`Domain`,`Expires`],0,`Çapraz site gönderimini kısıtlar.`),
Q(`HttpOnly ne yapar?`,[`JS'in cookie'yi okumasını engeller`,`HTTP'yi zorunlu kılar`,`Süreyi uzatır`,`Şifreler`],0,`XSS ile cookie çalmayı zorlaştırır.`),
Q(`HSTS ne sağlar?`,[`Tarayıcının siteye hep HTTPS ile bağlanması`,`SQL koruması`,`DNS hızı`,`Yedek`],0,`Downgrade'e karşı.`),
Q(`Bearer token'ı header'da taşıyan API'ler neden CSRF'e daha az açık?`,[`Tarayıcı header'ı otomatik eklemez`,`Daha hızlı`,`Şifreli`,`Çünkü DNS`],0,`Cookie gibi otomatik gönderilmez.`)]),

owasp: mk('m6',2,`OWASP Top 10, Secure API Design, Vulnerability ve Patch Management`,`OWASP Top 10, Secure API Design, Vulnerability & Patch Management`,
`En yaygın web uygulaması risklerini ve güvenlik açıklarının tespit-düzeltme sürecini (zafiyet ve yama yönetimi) tanıtır.`,
`Evin güvenliği: sık görülen hırsızlık yöntemleri listesi (OWASP), kapı/pencere tasarımı (secure design), her ay kilit ve alarm kontrolü ve eskiyen kilitleri değiştirme (patch).`,
T(`OWASP Top 10, web uygulaması risklerinin farkındalık listesidir; 2021 sürümü: A01 Broken Access Control, A02 Cryptographic Failures, A03 Injection, A04 Insecure Design, A05 Security Misconfiguration, A06 Vulnerable and Outdated Components, A07 Identification and Authentication Failures, A08 Software and Data Integrity Failures, A09 Security Logging and Monitoring Failures, A10 SSRF. Liste güncellenir; güncel sürümü owasp.org'dan kontrol et.`,
`Güvenli API tasarımı: kimlik doğrulama + her istekte sunucu tarafı yetki (IDOR/BOLA), girdi doğrulama ve şema, rate limit, TLS, minimum veri dönüşü (over-exposure yok), mass assignment'a karşı izinli alan listesi, anlamlı ama bilgi sızdırmayan hata mesajları, loglama.`,
`Zafiyet yönetimi: envanter → tarama (bağımlılık/imaj/ağ) → önceliklendirme (CVSS + sömürülebilirlik + varlık kritikliği) → düzeltme/azaltma → doğrulama → raporlama. CVE: zafiyet kimliği.`,
`Yama yönetimi: önce test/staging, bakım penceresi, geri alma planı, acil güvenlik yamaları için hızlı yol, otomatik güncelleme politikası, yamasız sistemler için telafi edici kontroller (ağ izolasyonu).`,
`Bağımlılıklar da saldırı yüzeyidir (supply chain).`),
`OBİS'te öğrenci kendi ID'sini değiştirip başkasının notlarını görebiliyorsa bu A01 (Broken Access Control, IDOR) tipindedir ve en kritik risklerdendir. Bağımlılık taramasında kritik bir kütüphane açığı çıkarsa sınav dönemi öncesi yama planlanır.`,
C(`bash`,`Bağımlılık ve paket güvenlik kontrolleri`,`# Node bağımlılık zafiyet taraması
npm audit --omit=dev

# Debian/Ubuntu: bekleyen güvenlik güncellemeleri
apt list --upgradable 2>/dev/null | head
sudo unattended-upgrades --dry-run          # otomatik güvenlik güncellemesi yapılandırılmış mı

# Konteyner imajı taraması (araç kuruluysa, örn. Trivy)
# trivy image obis-app:1.4.2`),
`Güvenlik farkındalığı her pozisyonda beklenir; spesifik bir madde saymak yerine mantığı anlatmak yeterlidir.`,
`En kritik web güvenlik riskleri nelerdir? Bir açığı nasıl yönetirsiniz?`,
`OWASP Top 10'a göre en başta bozuk erişim kontrolü (IDOR gibi), kriptografik hatalar, injection ve yanlış yapılandırma gelir. Bir açık bulunduğunda etkilenen varlıkları belirler, CVSS ve sömürülebilirlik ile önceliklendiririm, düzeltmeyi staging'de test edip kontrollü yayınlarım; hemen yama yapılamıyorsa erişimi kısıtlama gibi geçici önlemler alırım. Sonra doğrularım ve süreci iyileştiririm.`,
[`OWASP listesini ezberleyip mantığını anlatamamak.`,`Sadece kimlik doğrulamayı kontrol edip kaynak sahipliğini atlamak.`,`Yamayı hiç test etmeden canlıya basmak.`,`Zafiyet taramasını yapıp bulguları takip etmemek.`],
[`sqli`,`xss`,`rbac`,`crypto`,`cicd`],
[Q(`OWASP Top 10'da öne çıkan risk?`,[`Broken Access Control`,`Renk seçimi`,`Font`,`Reklam`],0,`2021'de 1. sırada.`),
Q(`IDOR nedir?`,[`Başkasının kaynağına kimlik değiştirerek erişim`,`Disk hatası`,`DNS`,`CDN`],0,`Nesne düzeyinde yetki eksikliği.`),
Q(`Zafiyet önceliklendirmede ne düşünülür?`,[`Şiddet, sömürülebilirlik ve varlık kritikliği`,`Sadece alfabetik`,`Rastgele`,`Sadece yeni olanlar`],0,`Risk bazlı.`),
Q(`Yama yönetiminde doğru sıra?`,[`Test, bakım penceresi, geri alma planı, uygulama`,`Direkt canlı`,`Hiç yama`,`Sadece kullanıcı`],0,`Kontrollü.`),
Q(`CVE nedir?`,[`Bilinen zafiyet kimliği`,`Şifreleme türü`,`Firewall`,`Protokol`],0,`Common Vulnerabilities and Exposures.`)]),

crypto: mk('m6',2,`Encryption, Hashing, Parola Güvenliği ve MFA`,`Encryption, Hashing, Password Security & MFA`,
`Verinin gizliliğini, bütünlüğünü ve parola ile kimlik doğrulamanın güvenli yapılmasını sağlayan kriptografi temellerini öğretir.`,
`Şifreleme: kilitli kutu (anahtarın varsa açarsın). Hash: parmak izi (geri döndürülemez; aynı veri aynı iz). Parolayı kutuda saklamazsın, parmak iziyle karşılaştırırsın. MFA: kapıya hem anahtar hem kimlik kartı istemek.`,
T(`Encryption iki yönlüdür. Simetrik (AES): aynı anahtar; hızlı, veri şifreleme. Asimetrik (RSA/ECC): açık/özel anahtar çifti; anahtar değişimi, imza, TLS sertifikaları.`,
`Hash tek yönlüdür: SHA-256 gibi genel amaçlı hash'ler hızlıdır ve parola için uygun değildir. Parola saklamak için yavaş, tuzlu (salt) ve ayarlanabilir maliyetli fonksiyonlar kullanılır: Argon2id, bcrypt, scrypt, PBKDF2. MD5/SHA-1 kırık/eskidir, güvenlik amaçlı kullanılmaz.`,
`Salt: kullanıcıya özel rastgele değer; aynı parolaların aynı hash'e sahip olmasını ve hazır tablo (rainbow) saldırılarını engeller.`,
`Parola politikası: uzunluk > karmaşıklık, sızıntı listesine karşı kontrol, kilitleme/hız sınırı, parolayı asla loglama veya e-postayla gönderme.`,
`MFA: bildiğin (parola) + sahip olduğun (TOTP uygulaması, güvenlik anahtarı) + olduğun (biyometri). SMS en zayıf faktörlerdendir; TOTP/FIDO2 daha güçlüdür. Kritik hesaplar (yönetici, VPN) için zorunlu olmalı.`,
`Veriyi iletimde (TLS) ve bekleme halinde (disk/DB/yedek şifreleme) koru; anahtarı veriyle aynı yerde saklama; kendi kriptografini yazma.`),
`Öğrenci veritabanı sızsa bile parolalar Argon2id/bcrypt ile saklandığı için doğrudan okunamaz. Yönetici paneline MFA zorunludur.`,
C(`js`,`Parola hash'leme ve doğrulama (Node scrypt)`,`const crypto = require('crypto');
function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(pw, salt, 64);
  return salt.toString('hex') + ':' + hash.toString('hex');
}
function verifyPassword(pw, stored) {
  const [saltHex, hashHex] = stored.split(':');
  const hash = crypto.scryptSync(pw, Buffer.from(saltHex, 'hex'), 64);
  return crypto.timingSafeEqual(hash, Buffer.from(hashHex, 'hex'));  // sabit zamanlı karşılaştırma
}
// Not: üretimde olgun bir kütüphane (argon2/bcrypt) ve güncel maliyet parametreleri kullan.`),
`Parola saklama ve MFA, güvenlik mülakatlarının en sık sorulan temel konularıdır.`,
`Encryption ile hashing arasındaki fark nedir? Parolaları nasıl saklarsınız?`,
`Şifreleme anahtarla geri döndürülebilir; hash tek yönlüdür. Parolaları şifrelemem, yavaş ve tuzlu bir fonksiyonla (Argon2id veya bcrypt) hash'lerim ve girişte aynı fonksiyonla karşılaştırırım; MD5 veya düz SHA-256 yeterli değildir. Ek olarak MFA, hız sınırı/kilitleme ve sızıntı parolalarını reddetme uygularım. İletimde TLS, bekleme halinde de hassas veri için şifreleme ve doğru anahtar yönetimi kullanırım.`,
[`Parolayı şifreleyip saklamak.`,`Hızlı hash (MD5/SHA-1/SHA-256 tek başına) kullanmak.`,`Salt'sız hash.`,`Kendi şifreleme algoritmasını yazmak.`,`Anahtarı kodun içine gömmek.`],
[`jwt`,`tls`,`mfa`,`secrets`,`kvkk`],
[Q(`Parola saklamak için uygun?`,[`Argon2id/bcrypt`,`MD5`,`Base64`,`Düz metin`],0,`Yavaş ve tuzlu.`),
Q(`Salt ne işe yarar?`,[`Aynı parolaların aynı hash'ini ve hazır tabloları engeller`,`Hızlandırır`,`Şifreler`,`Sıkıştırır`],0,`Kullanıcıya özel rastgele değer.`),
Q(`Base64 şifreleme midir?`,[`Hayır, sadece kodlamadır`,`Evet`,`Hash'tir`,`İmzadır`],0,`Geri döndürmek anahtar gerektirmez.`),
Q(`En zayıf MFA faktörlerinden?`,[`SMS kodu`,`FIDO2 anahtarı`,`TOTP`,`Donanım anahtarı`],0,`SIM takası vb. riskler.`),
Q(`Simetrik şifreleme örneği?`,[`AES`,`RSA`,`SHA-256`,`ECDSA`],0,`Aynı anahtarla şifre/çözme.`)]),

rbac: mk('m6',2,`RBAC, En Az Yetki ve Audit Logs`,`RBAC, Least Privilege, Authentication vs Authorization & Audit Logs`,
`Kimin neye erişebileceğini rol temelli ve minimum yetkiyle yönetmeyi, yapılan işlemleri de izlenebilir kılmayı sağlar.`,
`Okulda herkesin anahtarı farklı: öğrenci sınıfı, öğretmen öğretmenler odasını, müdür kasayı açar. Kimse ihtiyacından fazla anahtar taşımaz. Kapıdan kim ne zaman girdi defteri de tutulur (audit log).`,
T(`Authentication kimsin?, authorization ne yapabilirsin? RBAC: kullanıcıya roller, role izinler atanır (öğrenci, akademisyen, bölüm sekreteri, kayıt işleri, sistem yöneticisi). ABAC ise öznitelik/koşul bazlıdır (örn. yalnızca kendi dersinin öğrencisi).`,
`Rol kontrolü yetmez: nesne düzeyi kontrol gerekir. Akademisyen rolü "notları gör" iznine sahip olsa bile yalnızca kendi dersinin notlarını görmelidir (IDOR/BOLA önlemi).`,
`En az yetki: minimum izin, süreli yetki (just-in-time), ayrı yönetici hesabı, servis hesaplarına dar yetki, periyodik yetki gözden geçirme. Varsayılan red.`,
`Yetki kontrolü her zaman sunucu tarafında; arayüzde düğmeyi gizlemek koruma değildir.`,
`Audit log: kim, ne zaman, nereden, neyi, sonuç (başarılı/başarısız). Not değişikliği, yetki değişikliği, giriş denemeleri, yönetici işlemleri. Değiştirilemez/merkezi saklama, erişim kısıtlı, parolaları içermez, saklama süresi tanımlı.`),
`Bir akademisyenin not değişikliği audit log'a düşer: kim, hangi öğrencinin hangi dersteki notunu, eski ve yeni değerle, ne zaman değiştirdi. Şikâyette bu kayıt ispat sağlar.`,
C(`js`,`İzin kontrolü + nesne sahipliği + audit`,`const PERMS = { student: ['grades:read:own'], instructor: ['grades:read:course', 'grades:write:course'], admin: [] };

function authorize(perm) {
  return async (req, res, next) => {
    if (!PERMS[req.user.role]?.includes(perm)) return res.status(403).json({ error: 'forbidden' });
    next();
  };
}
app.put('/grades/:courseId/:studentId', requireAuth, authorize('grades:write:course'), async (req, res) => {
  // Nesne düzeyi: bu akademisyen bu dersin hocası mı?
  const ok = await db.query('SELECT 1 FROM courses WHERE id=$1 AND instructor_id=$2', [req.params.courseId, req.user.id]);
  if (!ok.rowCount) return res.status(403).json({ error: 'not your course' });
  // ... güncelle ...
  await db.query('INSERT INTO audit_log(actor, action, target, old_val, new_val, ip) VALUES ($1,$2,$3,$4,$5,$6)',
    [req.user.id, 'grade.update', req.params.studentId, oldGrade, req.body.grade, req.ip]);
  res.sendStatus(204);
});`),
`Yetkilendirme hataları üniversite sistemlerinde en kritik açıklardır (başkasının notu/verisi).`,
`RBAC nedir? En az yetki ilkesini nasıl uygularsınız?`,
`RBAC'te izinler rollere, roller kullanıcılara atanır; bu yönetimi ve denetimi kolaylaştırır. Ancak rol kontrolü tek başına yetmez, nesne düzeyinde de doğrulama yapmalıyım: akademisyen yalnızca kendi dersinin notlarını yönetebilir. En az yetki için varsayılan reddi uygular, herkese yalnızca işi için gerekli izni veririm, yönetici hesaplarını ayırır, süreli erişim ve periyodik yetki incelemesi yaparım. Kritik işlemleri audit log'a yazarım.`,
[`Yetki kontrolünü yalnızca arayüzde yapmak.`,`Herkese admin vermek.`,`Rolleri kontrol edip nesne sahipliğini atlamak.`,`Audit loga hassas veri/parola yazmak veya logları herkese açmak.`],
[`jwt`,`oauth`,`ad`,`owasp`,`kvkk`],
[Q(`Authentication ile authorization?`,[`Kimlik doğrulama / yetki`,`Aynı`,`Şifreleme / hash`,`DNS / DHCP`],0,`Kimsin vs ne yapabilirsin.`),
Q(`Arayüzde buton gizlemek yetki kontrolü müdür?`,[`Hayır, sunucu tarafı kontrol şart`,`Evet`,`Bazen`,`Gerekmez`],0,`İstek doğrudan gönderilebilir.`),
Q(`En az yetki ilkesi?`,[`Minimum gerekli izin`,`Herkese tam yetki`,`Yetkisiz`,`Sadece yöneticilere`],0,`Risk ve hasarı azaltır.`),
Q(`Audit log'da bulunmamalı?`,[`Parola`,`Kullanıcı ID`,`Zaman`,`İşlem türü`],0,`Hassas veri sızdırır.`),
Q(`Nesne düzeyi yetki hatası örneği?`,[`Öğrencinin başka öğrencinin ID'siyle notu görmesi`,`Yavaş sorgu`,`DNS hatası`,`Yazı tipi`],0,`IDOR/BOLA.`)]),

kvkk: mk('m6',1,`KVKK Temel İlkeleri ve Veri Gizliliği`,`KVKK Principles, Data Privacy & Data Security`,
`Kişisel verilerin işlenmesinde uyulması gereken temel yasal ilkeleri ve teknik/idari önlemleri tanıtır.`,
`Başkasının kimlik fotokopisini emanet alırsan sadece söylediğin iş için kullanır, gereğinden fazla tutmaz, güvenli saklarsın. KVKK, kurumlardan kişisel veri için aynı özeni ister.`,
T(`Not: Bu ders bir hukuki danışmanlık değildir; kurumun KVKK/hukuk birimiyle çalış ve mevzuatın güncel halini kontrol et.`,
`6698 sayılı Kişisel Verilerin Korunması Kanunu: kişisel veri, kimliği belirli/belirlenebilir gerçek kişiye ilişkin her bilgidir. Özel nitelikli veriler (sağlık, biyometrik vb.) daha sıkı korunur.`,
`Temel ilkeler (Kanun m.4): hukuka ve dürüstlük kurallarına uygunluk; doğru ve gerektiğinde güncel olma; belirli, açık ve meşru amaçlar için işleme; işlendikleri amaçla bağlantılı, sınırlı ve ölçülü olma; ilgili mevzuatta öngörülen veya işlendikleri amaç için gerekli süre kadar muhafaza.`,
`Roller: veri sorumlusu (verinin işleme amacını ve vasıtasını belirleyen), veri işleyen, ilgili kişi (veri sahibi). İlgili kişinin hakları: bilgi alma, düzeltme, silme/yok etme talepleri vb. Aydınlatma yükümlülüğü ve (gerektiğinde) açık rıza vardır.`,
`Veri güvenliği: yetkilendirme, şifreleme, maskeleme, loglama, yedekleme, ağ güvenliği, güvenli yazılım geliştirme, personel eğitimi, tedarikçi sözleşmeleri.`,
`Veri ihlali olursa kurumun süreci ve Kurul'a bildirim süreleri devreye girer (süreleri güncel mevzuattan doğrula).`,
`Teknik ilkeler: veri minimizasyonu, amaçla sınırlı erişim, test ortamlarında gerçek kişisel veri kullanmama, saklama süresi sonunda silme/anonimleştirme.`),
`Mobil uygulama öğrencinin T.C. kimlik numarasını ekranda tam göstermez (maskeler), API yalnızca gereken alanları döndürür, geliştirme ortamında gerçek öğrenci verisi yerine sentetik veri kullanılır, erişim logları tutulur.`,
C(`sql`,`Veri minimizasyonu ve maskeleme örneği`,`-- Sadece gereken kolonlar (SELECT * yok)
SELECT id, full_name, email FROM students WHERE id = $1;

-- Maskeli görüntüleme
SELECT id,
       left(national_id, 3) || '*****' || right(national_id, 3) AS national_id_masked
FROM students;

-- Test ortamı için sentetik veri
INSERT INTO students_test(id, full_name, email)
SELECT g, 'Test Ogrenci ' || g, 'test' || g || '@example.edu.tr' FROM generate_series(1, 1000) g;`),
`Üniversite Bilgi İşlem kişisel veriyle çalışır; KVKK bilinci güvenlik kültürünün parçası olarak beklenir.`,
`KVKK'nın temel ilkeleri nelerdir ve bir yazılımcı olarak nasıl uygularsınız?`,
`KVKK; hukuka uygunluk, doğruluk, belirli ve meşru amaç, amaçla sınırlı ve ölçülü işleme ve gerekli süre kadar saklama gibi ilkelere dayanır. Yazılımcı olarak veri minimizasyonu uygularım: API'ler yalnızca gereken alanları döner, kişisel veriyi maskeler, yetkilendirme ve audit log ile erişimi kısıtlarım, hassas veriyi şifreler, test ortamında sentetik veri kullanırım ve saklama süresi sonunda silme/anonimleştirme için mekanizma kurarım. Hukuki yorumlar için kurumun KVKK sorumlusuna danışırım.`,
[`Hukuki bilgi iddiasında bulunup kesin yorum yapmak.`,`Test ortamına canlı kişisel veri kopyalamak.`,`Gereğinden fazla veri toplamak/döndürmek.`,`Logları ve yedekleri korumasız bırakmak.`],
[`rbac`,`crypto`,`owasp`,`obis`,`rest`],
[Q(`KVKK ilkelerinden biri?`,[`Amaçla bağlantılı, sınırlı ve ölçülü işleme`,`Mümkün olduğunca çok veri`,`Süresiz saklama`,`Gizli işleme`],0,`Veri minimizasyonu.`),
Q(`Test ortamında doğru yaklaşım?`,[`Sentetik/anonim veri`,`Canlı veriyi kopyalamak`,`Hiç test yok`,`Parola paylaşmak`],0,`Gerçek kişisel veri riski.`),
Q(`Özel nitelikli veri örneği?`,[`Sağlık verisi`,`Ders adı`,`Fakülte adı`,`Sınıf numarası`],0,`Daha sıkı koruma gerektirir.`),
Q(`Veri sorumlusu kimdir?`,[`İşleme amacı ve vasıtasını belirleyen`,`Sadece yazılımcı`,`Sunucu`,`Kullanıcı`],0,`Kurum genelde veri sorumlusudur.`),
Q(`Maskeleme neye yarar?`,[`Gereksiz yere tam veri göstermemeye`,`Hız`,`Yedek`,`DNS`],0,`Veri minimizasyonu.`)]),

git: mk('m7',1,`Git, GitHub ve GitLab`,`Git, GitHub & GitLab`,
`Kod değişikliklerini izleyen, ekip çalışmasını ve geri dönüşü mümkün kılan sürüm kontrol sistemini anlatır.`,
`Bir belgenin her kaydedilişini tarihçesiyle saklayan ve birçok kişinin aynı belge üzerinde çakışmadan çalışmasını sağlayan sistem. Hata yaparsan eski haline dönersin.`,
T(`Git dağıtık sürüm kontrol sistemidir: her klonda tam geçmiş vardır. GitHub/GitLab: Git depolarını barındıran, pull/merge request, kod inceleme, issue ve CI/CD sunan platformlar.`,
`Temel: working directory → staging (git add) → commit → remote (push). Branch: izole çalışma dalı. Merge: dalları birleştirir; rebase: commit'leri başka bir tabanın üstüne yeniden uygular (paylaşılmış dalda rebase yapma).`,
`İş akışı: kısa ömürlü feature branch → PR/MR → otomatik testler + kod inceleme → ana dala birleştirme. Stratejiler: trunk-based (küçük, sık birleştirme) veya Git Flow (release dalları).`,
`Geri alma: git revert (yeni ters commit, paylaşılmış geçmiş için güvenli), git reset (geçmişi değiştirir, yerelde), git reflog (kayıp commit'i kurtarma).`,
`Çakışma (conflict): iki taraf aynı satırı değiştirdi; elle çözülür.`,
`Asla commit'leme: parola, token, .env, büyük ikili dosyalar. .gitignore kullan; sızdıysa sadece silmek yetmez, anahtarı iptal et/yenile.`,
`Anlamlı commit mesajları ve küçük commit'ler geçmişi okunur kılar.`),
`Kayıt modülü için feature/enrollment-quota dalı açılır, PR'da testler çalışır, bir meslektaş inceler, onaydan sonra ana dala birleşir ve CI dağıtım sürecini tetikler.`,
C(`bash`,`Günlük Git akışı`,`git switch -c feature/enrollment-quota
git add -p && git commit -m "Kontenjan dusumunu atomik yap"
git push -u origin feature/enrollment-quota      # sonra PR/MR ac

git fetch origin && git rebase origin/main        # kendi dalini guncel tabana al
git log --oneline --graph -n 15
git revert <commit>                               # paylasilmis hatayi geri al
git reflog                                        # kaybolan commit'i bul`),
`Her yazılım rolünde ve Bilgi İşlem otomasyonlarında zorunlu bir araç; çalışma disiplinini gösterir.`,
`Merge ile rebase arasındaki fark nedir? Yanlışlıkla bir parolayı commit'lediyseniz ne yaparsınız?`,
`Merge iki dalın geçmişini birleştirir ve birleştirme commit'i oluşturur; rebase ise kendi commit'lerimi başka bir tabanın üzerine yeniden yazar, doğrusal geçmiş verir ama paylaşılmış dallarda kullanılmaz. Parola commit'lendiyse önce o parolayı iptal edip yenilerim, çünkü geçmişten silsem bile sızmış sayılır; sonra geçmişten temizleme araçlarını kullanır ve .gitignore ile secret taramasını eklerim.`,
[`Secret'ları repoya commit'lemek.`,`Paylaşılan dalda force push veya rebase.`,`Dev dev tek commit'ler.`,`Ana dala doğrudan push.`],
[`cicd`,`codereview`,`secrets`,`ghactions`,`refactoring`],
[Q(`Paylaşılmış geçmişte hatayı geri almanın güvenli yolu?`,[`git revert`,`git reset --hard + force push`,`Repo silmek`,`Hiç`],0,`Yeni ters commit.`),
Q(`Commit'e sızan parola için ilk adım?`,[`Parolayı iptal edip yenilemek`,`Sadece dosyayı silmek`,`Hiçbir şey`,`Repo adını değiştirmek`],0,`Geçmişte kalır, ele geçirilmiş kabul et.`),
Q(`Pull/Merge Request ne içindir?`,[`Kod inceleme ve birleştirme önerisi`,`Yedek`,`DNS`,`Silme`],0,`Ekip süreci.`),
Q(`Trunk-based geliştirme?`,[`Küçük, sık birleştirme`,`Aylık dev release`,`Dal yok`,`Sadece Windows`],0,`Ana dala sık entegrasyon.`),
Q(`.gitignore ne yapar?`,[`İzlenmeyecek dosyaları belirler`,`Şifreler`,`Silmez`,`Push yapar`],0,`Secret/derleme çıktıları.`)]),

cicd: mk('m7',2,`CI/CD, GitHub Actions ve Deployment Stratejileri`,`CI/CD, GitHub Actions, Deployment Strategies, Blue-Green, Rolling & Zero Downtime`,
`Kodun otomatik test edilip güvenli ve tekrarlanabilir şekilde canlıya alınmasını ve riski azaltan dağıtım yöntemlerini anlatır.`,
`Fabrikada bant: her parça otomatik kontrol edilir (CI), onaylananlar otomatik paketlenip rafa gider (CD). Dağıtım stratejileri, yeni ürünü rafa koyarken müşterinin alışverişinin kesilmemesidir.`,
T(`CI (Continuous Integration): her push'ta derle, lint, test et; ana dal hep çalışır durumda. CD: Continuous Delivery (onaylı dağıtıma hazır) veya Deployment (otomatik canlıya).`,
`Pipeline aşamaları: build → test → güvenlik taraması → artefakt/imaj → staging dağıtımı → onay → üretim. Aynı artefakt ortamdan ortama taşınır; secret'lar pipeline secret deposundan verilir.`,
`GitHub Actions: .github/workflows/*.yml; olaylar (push, pull_request), job'lar, step'ler, runner'lar.`,
`Rolling: örnekleri sırayla yeni sürüme geçir; basit, kaynak verimli, iki sürüm bir süre yan yana. Blue-green: iki özdeş ortam, trafik anahtarlanır; hızlı geri dönüş, çift kaynak maliyeti. Canary: önce küçük yüzde kullanıcıya aç, metrik iyiyse yay. Feature flag: kodu dağıt, özelliği sonra aç.`,
`Zero downtime için: health check/readiness, bağlantıyı güzelce boşaltma (graceful shutdown), geriye uyumlu DB migration (expand/contract), hızlı rollback.`,
`Geri dönüş otomatik ve prova edilmiş olmalı.`),
`Pazartesi sabahı kayıt dönemi öncesi yeni sürüm canary ile %5 kullanıcıya açılır; hata oranı artmazsa kalan kullanıcılara yayılır; artarsa tek komutla geri alınır.`,
C(`yaml`,`GitHub Actions: test ve imaj build`,`name: ci
on:
  pull_request:
  push:
    branches: [main]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm test
      - run: npm audit --omit=dev --audit-level=high
  build:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t obis-app:\${GITHUB_SHA} .
# Secret'lar repo/organization secrets'tan gelir; workflow dosyasina yazilmaz.`),
`"Deployment sonrası sistem çalışmazsa ne yaparsın?" sorusunun altyapısı bu konudur.`,
`Blue-green ve rolling deployment arasındaki farklar nelerdir? Zero downtime nasıl sağlanır?`,
`Rolling deployment örnekleri sırayla günceller, ek kaynak gerektirmez ama iki sürüm bir süre birlikte çalışır. Blue-green'de iki ortam vardır; yeni sürüm yeşil ortamda hazırlanır ve trafik tek adımda çevrilir, geri dönüş hızlıdır ama kaynak maliyeti yüksektir. Zero downtime için health check, graceful shutdown, geriye uyumlu veritabanı değişiklikleri ve otomatik rollback gerekir; riskli değişikliklerde canary veya feature flag ekleyebilirim.`,
[`Elle canlıya dosya kopyalamak.`,`Pipeline'da testi atlamak.`,`Secret'ı pipeline dosyasına yazmak.`,`Rollback'i hiç denememek.`,`DB migration'ı geriye uyumsuz yapmak.`],
[`git`,`docker`,`dbmigration`,`secrets`,`monitoring`],
[Q(`CI'ın ana amacı?`,[`Her değişikliği otomatik derleyip test etmek`,`Sunucu satın almak`,`Yedek`,`DNS`],0,`Hataları erken yakalamak.`),
Q(`Blue-green'in avantajı?`,[`Hızlı geri dönüş`,`Daha az kaynak`,`DB gerekmez`,`Hiçbiri`],0,`Trafik eski ortama çevrilir.`),
Q(`Canary deployment?`,[`Önce küçük kullanıcı yüzdesine açmak`,`Tek seferde herkese`,`Kodu silmek`,`Offline`],0,`Riski sınırlar.`),
Q(`Secret'lar nerede tutulur?`,[`Pipeline secret deposunda`,`Workflow dosyasında`,`README'de`,`Commit mesajında`],0,`Kod deposuna yazılmaz.`),
Q(`Zero downtime için kritik?`,[`Health check ve graceful shutdown`,`Sunucuyu kapatıp açmak`,`Bakım duyurusu yok`,`Cache temizlemek`],0,`Trafik sağlıklı örneklere gider.`)]),

k8s: mk('m7',3,`Kubernetes Temel Kavramları`,`Kubernetes Fundamentals`,
`Container'ları birçok sunucuda otomatik çalıştıran, ölçekleyen ve onaran orkestrasyon platformunun temel kavramlarını anlatır.`,
`Konteynerleri çalıştıran bir otel yöneticisi: odalar (Pod'lar) boşalırsa yenisini açar, misafir (trafik) sayısı artınca oda ekler, yeni sürümü kademeli geçirir.`,
T(`Cluster: control plane + worker node'lar. Pod: bir veya daha fazla container'ın en küçük dağıtım birimi (geçici). Deployment: istenen Pod sayısını ve sürümünü yönetir, rolling update ve rollback sağlar (arkada ReplicaSet). Service: Pod'lara kararlı ağ adresi ve yük dağıtımı. Ingress: HTTP(S) dış erişim kuralları. ConfigMap/Secret: yapılandırma ve hassas veri (Secret varsayılan olarak yalnızca base64 kodludur, şifreleme/erişim kontrolü ayrıca yapılandırılmalı). Namespace: mantıksal ayrım.`,
`Probes: liveness (yeniden başlat), readiness (trafik al), startup. Resource requests/limits: planlama ve koruma.`,
`Deklaratif model: istenen durumu YAML ile yazarsın, kontrolcüler gerçek durumu ona yaklaştırır.`,
`Karmaşıktır: küçük ekipler için yönetilen servis veya daha basit çözüm düşünülmeli.`,
`Durumlu uygulamalar (veritabanı) ek dikkat ister (StatefulSet, kalıcı volume).`),
`OBİS API'si 4 Pod olarak çalışır; bir node çökerse Pod'lar başka node'da yeniden başlar. Yeni sürüm rolling update ile yayınlanır, readiness başarısızsa trafik gitmez ve rollback yapılır.`,
C(`yaml`,`Basit Deployment ve Service`,`apiVersion: apps/v1
kind: Deployment
metadata: { name: obis-api }
spec:
  replicas: 4
  strategy: { type: RollingUpdate, rollingUpdate: { maxUnavailable: 1, maxSurge: 1 } }
  selector: { matchLabels: { app: obis-api } }
  template:
    metadata: { labels: { app: obis-api } }
    spec:
      containers:
        - name: api
          image: registry.example.edu.tr/obis-api:1.4.2
          ports: [{ containerPort: 3000 }]
          readinessProbe: { httpGet: { path: /readyz, port: 3000 } }
          livenessProbe:  { httpGet: { path: /healthz, port: 3000 } }
          resources: { requests: { cpu: 200m, memory: 256Mi }, limits: { memory: 512Mi } }
---
apiVersion: v1
kind: Service
metadata: { name: obis-api }
spec: { selector: { app: obis-api }, ports: [{ port: 80, targetPort: 3000 }] }

# kubectl apply -f obis.yaml | kubectl rollout status deploy/obis-api | kubectl rollout undo deploy/obis-api`),
`Temel kavramları bilmek beklenir; derin uzmanlık junior için şart değildir ama sözlük önemlidir.`,
`Pod, Deployment ve Service nedir? Kubernetes ne sağlar?`,
`Pod, container'ların en küçük çalışma birimidir ve geçicidir. Deployment istenen Pod sayısını ve sürümünü yönetir, rolling update ve rollback sağlar. Service Pod'lara kararlı bir adres ve yük dağıtımı sunar. Kubernetes, container'ları otomatik zamanlama, onarma, ölçekleme ve kademeli güncelleme ile yönetir. Karmaşıklığı da vardır, bu yüzden ihtiyaç varsa tercih ederim.`,
[`Secret'ın şifreli olduğunu sanmak (base64 kodlama).`,`Probe tanımlamamak.`,`Resource limit koymamak.`,`Her proje için Kubernetes kullanmak.`],
[`docker`,`cicd`,`loadbalancing`,`zerodowntime`,`secrets`],
[Q(`Pod nedir?`,[`Container'ların en küçük dağıtım birimi`,`Veritabanı`,`DNS`,`Disk`],0,`Geçici ve yeniden oluşturulabilir.`),
Q(`Deployment ne sağlar?`,[`Rolling update ve istenen replika sayısı`,`Yedek`,`DNS`,`Şifre`],0,`Deklaratif sürüm yönetimi.`),
Q(`Kubernetes Secret varsayılan olarak?`,[`Base64 kodludur (ek koruma gerekir)`,`Güçlü şifrelidir`,`Herkese kapalıdır`,`Hash'lidir`],0,`Erişim ve at-rest şifreleme ayrıca yapılandırılır.`),
Q(`Readiness probe başarısızsa?`,[`Pod trafik almaz`,`Pod silinir`,`Node kapanır`,`Hiçbir şey`],0,`Service uçlarından çıkarılır.`),
Q(`Rollback komutu?`,[`kubectl rollout undo`,`kubectl delete cluster`,`kubectl ping`,`kubectl dig`],0,`Önceki sürüme döner.`)]),

envsecrets: mk('m7',2,`Environment Variables ve Secrets Management`,`Environment Variables & Secrets Management`,
`Uygulama yapılandırmasını koddan ayırmayı ve parola/anahtar gibi gizli bilgileri güvenle yönetmeyi öğretir.`,
`Kapı kodunu duvara yazmazsın; sadece yetkililere söylersin ve bazen değiştirirsin. Secret yönetimi bu kodun kasada saklanması, kimin ne zaman gördüğünün kaydedilmesi ve düzenli yenilenmesidir.`,
T(`Config koddan ayrılır (12-factor): aynı kod farklı ortamlarda (dev/staging/prod) farklı ortam değişkenleriyle çalışır.`,
`Secret: parola, API anahtarı, token, sertifika özel anahtarı. Koda, Git'e, imaja, loga ve istemciye koyma.`,
`Seçenekler: ortam değişkeni (basit ama süreç listesi/log/dump'ta sızabilir), dosya olarak bağlanan secret, secret manager (HashiCorp Vault, bulut sağlayıcı secret servisleri), CI secret deposu.`,
`İyi pratikler: ortama özel ve en az yetkili secret'lar, düzenli rotasyon, erişim logu, kullanılmayanı iptal, secret taraması (pre-commit/CI), .env dosyasını .gitignore'a ekle, başlangıçta doğrula (eksikse hızlı hata).`,
`Sızıntıda: önce iptal/rotasyon, sonra temizlik; geçmişten silmek yetmez.`,
`İstemci tarafı (mobil/web) koda gömülen anahtar gizli değildir; sunucuda tut.`),
`Mobil API'nin veritabanı parolası prod secret manager'dadır; geliştiriciler yalnızca staging değerini görür. Parola 90 günde bir otomatik yenilenir.`,
C(`js`,`Config doğrulama ve .gitignore`,`// config.js
const required = ['DATABASE_URL', 'REDIS_URL', 'JWT_PUBLIC_KEY'];
for (const k of required) {
  if (!process.env[k]) { console.error('Eksik ortam degiskeni:', k); process.exit(1); }
}
module.exports = { db: process.env.DATABASE_URL, redis: process.env.REDIS_URL };

# .gitignore
.env
*.pem

# Yanlislikla commit edilen secret taramasi icin ornek araclar: gitleaks, trufflehog`),
`Sızan bir anahtar ciddi veri ihlaline yol açar; temel hijyen mülakatta sıkça sorulur.`,
`Parolaları ve API anahtarlarını nasıl yönetirsiniz? Repoya yanlışlıkla bir secret push'lanırsa ne yaparsınız?`,
`Secret'ları kodda ve Git'te tutmam; ortama özgü, en az yetkili değerleri secret manager veya CI secret deposundan sağlar, düzenli döndürürüm ve erişimi loglarım. Yanlışlıkla push'lanırsa önce o secret'ı iptal edip yenilerim, çünkü Git geçmişinden silmek yeterli değildir; sonra geçmişi temizler, ilgili logları gözden geçirir ve secret taramasını pre-commit/CI'a eklerim.`,
[`Secret'ı koda gömmek.`,`.env'yi commit'lemek.`,`Aynı secret'ı tüm ortamlarda kullanmak.`,`Secret'ı loga basmak.`],
[`git`,`crypto`,`docker`,`k8s`,`leastpriv`],
[Q(`Secret'lar nerede olmamalı?`,[`Git deposu ve imaj`,`Secret manager`,`CI secret deposu`,`Çalışma zamanı ortamı`],0,`Kalıcı sızıntı riski.`),
Q(`Secret sızarsa ilk adım?`,[`İptal ve rotasyon`,`Sadece commit silmek`,`Bekleme`,`Repo gizlemek`],0,`Sızmış kabul edilir.`),
Q(`12-factor config ne der?`,[`Config ortam değişkenlerinde, koddan ayrı`,`Config koda gömülür`,`Config yok`,`Sadece dosya`],0,`Ortamlar arası aynı kod.`),
Q(`Mobil uygulamaya gömülen API anahtarı?`,[`Gizli değildir`,`Güvenlidir`,`Şifrelidir`,`Sadece sunucuya`],0,`Uygulama tersine çevrilebilir.`),
Q(`Rotasyon nedir?`,[`Secret'ı düzenli yenilemek`,`Sunucu çevirmek`,`DNS`,`Log`],0,`Sızıntı penceresini daraltır.`)]),

iac: mk('m7',3,`Infrastructure as Code ve Terraform`,`Infrastructure as Code & Terraform Fundamentals`,
`Altyapıyı elle tıklayarak değil, sürümlenebilir kodla tanımlayıp tekrarlanabilir şekilde kurmayı sağlar.`,
`Bir evin planını çizmek: aynı planla aynı ev tekrar tekrar kurulur, değişiklikler kayıt altında kalır. Elle yapılan tadilat ise kimse hatırlamaz.`,
T(`IaC: altyapı (sunucu, ağ, DB, DNS) dosyalarla tanımlanır, Git'te sürümlenir, incelenir, otomatik uygulanır. Faydaları: tekrarlanabilirlik, hız, denetlenebilirlik, felaket sonrası yeniden kurulum.`,
`Deklaratif (istenen durum: Terraform, CloudFormation) ve emir bazlı (adımlar: Ansible/betikler) yaklaşımlar vardır; Ansible yapılandırma yönetimi için de kullanılır.`,
`Terraform temelleri: provider (hedef platform), resource, variable, output, module; state dosyası gerçek altyapının kaydıdır. Akış: terraform init → plan (ne değişecek) → apply.`,
`State hassastır: uzak ve kilitli (remote backend, locking) tutulur, secret içerebilir, repoya konmaz.`,
`Drift: altyapının koddan elle sapması; plan ile tespit edilir.`,
`İdempotentlik: aynı kodu tekrar uygulamak sonucu değiştirmez. Destroy ve silinecek kaynakları plan'da dikkatle incele.`),
`Test ve prod ortamları aynı Terraform modülüyle kurulur; yeni bir test ortamı dakikalar içinde açılır; felaket sonrası altyapı koddan yeniden oluşturulur.`,
C(`hcl`,`Terraform iş akışı ve küçük örnek`,`# main.tf (provider-agnostic küçük örnek: yerel dosya)
terraform {
  required_providers { local = { source = "hashicorp/local" } }
}
variable "env" { type = string }
resource "local_file" "banner" {
  filename = "banner-\${var.env}.txt"
  content  = "OBIS ortami: \${var.env}"
}
output "file" { value = local_file.banner.filename }

# Komutlar
# terraform init
# terraform plan  -var env=staging     # degisiklikleri onceden gor
# terraform apply -var env=staging
# terraform state list`),
`Kurumların altyapı otomasyonuna geçişi için kavramsal bilgi beklenir.`,
`Infrastructure as Code nedir? Terraform'da state neden önemlidir?`,
`IaC altyapıyı kodla tanımlayıp sürüm kontrolünde yönetmektir; tekrarlanabilirlik, hız ve denetlenebilirlik sağlar. Terraform deklaratiftir; plan ile değişiklikleri önceden gösterir, apply ile uygular. State dosyası gerçek altyapının kaydıdır ve Terraform neyin zaten var olduğunu oradan bilir. Bu yüzden uzak ve kilitli saklanır, secret içerebileceği için erişimi kısıtlanır. Elle yapılan değişikliklerden doğan drift'i plan ile tespit ederim.`,
[`State dosyasını Git'e koymak.`,`Plan incelemeden apply etmek.`,`Elle prod değişikliği yapıp koda yansıtmamak.`,`Her şeyi tek dev modülde toplamak.`],
[`cicd`,`git`,`docker`,`secrets`,`dr`],
[Q(`Terraform akışı?`,[`init, plan, apply`,`start, stop`,`push, pull`,`ping, dig`],0,`Önce plan.`),
Q(`State neden önemli?`,[`Gerçek altyapı kaydıdır`,`Süs`,`DNS`,`Log`],0,`Mevcut kaynakları bilir.`),
Q(`Drift nedir?`,[`Altyapının koddan elle sapması`,`Disk dönmesi`,`Ağ gecikmesi`,`Log`],0,`Plan ile görülür.`),
Q(`IaC'nin faydası?`,[`Tekrarlanabilirlik ve denetlenebilirlik`,`Daha yavaş`,`Gereksiz`,`Sadece güvenlik`],0,`Sürümlenir.`),
Q(`State güvenliği?`,[`Uzak, kilitli ve erişim kısıtlı`,`Herkese açık`,`E-postada`,`Git deposunda`],0,`Secret içerebilir.`)]),

itil: mk('m8',1,`ITIL, Incident/Problem/Change Management ve Service Desk`,`ITIL, Incident, Problem & Change Management, Service Desk & Escalation`,
`BT hizmetlerinin düzenli sunulması için süreçleri (olay, problem, değişiklik) ve destek yapısını (service desk, escalation) tanımlar.`,
`Hastane gibi: acil servis (incident) önce hastayı stabilize eder; sonra "bu hastalık neden sürekli çıkıyor?" araştırması (problem); tedavi protokolünü değiştirmek için de kurul onayı (change) gerekir.`,
T(`ITIL: BT hizmet yönetimi için yaygın bir en iyi pratikler çerçevesidir (güncel sürüm ITIL 4, "practice" kavramıyla çalışır).`,
`Incident (olay): planlanmamış kesinti/kalite düşüşü; hedef hizmeti en hızlı geri getirmek (workaround yeterli). Service request: standart istek (yeni hesap, yazılım). Problem: bir veya birçok olayın kök nedeni; known error ve kalıcı çözüm. Change: BT ortamında risk yaratabilecek değişiklik; türleri: standard (önceden onaylı, düşük risk), normal (CAB/onay süreci), emergency (acil).`,
`Öncelik = etki (impact) × aciliyet (urgency). Örn. kayıt döneminde OBİS çökmesi P1.`,
`Service desk (ITIL'de daha geniş çerçeve: olay + istek + iletişim, tek temas noktası) / help desk (daha çok teknik destek ve olay çözme). Katmanlar: L1 (ilk temas, bilinen çözüm), L2 (teknik uzman), L3 (geliştirici/mühendis/üretici).`,
`Escalation: fonksiyonel (yukarı teknik seviyeye) ve hiyerarşik (yönetime, önem/süre aşımında). SLA süreleri aşılırken otomatik eskale edilir.`,
`Kayıt tut: ticket, zaman çizelgesi, çözüm, bilgi tabanı makalesi.`),
`Sabah 3 öğrenci "OBİS açılmıyor" der → incident açılır, P2; çözülür (servis yeniden başlatma, workaround). Ayda dördüncü kez olunca problem kaydı açılır, kök neden (bellek sızıntısı) bulunur; düzeltme change olarak onaylanıp yayınlanır.`,
C(`text`,`Bilet (ticket) şablonu örneği`,`Baslik   : OBIS giris sayfasi 502 donuyor
Etki     : Tum ogrenciler (yaklasik 3.000 aktif), Oncelik: P1
Baslangic: 09:12  Raporlayan: Service Desk
Belirti  : 09:10'dan beri /login 502
Yapilan  : 09:20 uygulama loglari incelendi, 09:25 son deployment geri alindi
Durum    : 09:31 hizmet geri geldi (workaround: rollback)
Sonraki  : Problem kaydi #1234 (kok neden analizi), Change #567 (duzeltme)`),
`Bilgi İşlem'in günlük çalışma dili; süreç bilgisi kurumsal ortama uyumu gösterir.`,
`Incident ile problem arasındaki fark nedir? Change management neden gereklidir?`,
`Incident, hizmeti etkileyen anlık bir kesinti veya yavaşlıktır ve amaç hizmeti en kısa sürede geri getirmektir. Problem ise bir veya daha çok incident'ın kök nedenidir; amaç tekrarını kalıcı olarak önlemektir. Change management, değişikliklerin riskini değerlendirerek, onaylı, planlı ve geri alınabilir şekilde yapılmasını sağlar; plansız değişiklikler en sık kesinti nedenlerindendir. Acil durumlar için hızlı bir emergency change yolu bulunur.`,
[`Incident ile problemi karıştırmak.`,`Değişikliği onay/kayıtsız yapmak.`,`Önceliği sadece kullanıcının ısrarına göre vermek.`,`Escalation'ı geç yapmak veya hiç yapmamak.`],
[`sla`,`rca`,`incident`,`dr`,`ad`],
[Q(`Incident yönetiminin ilk hedefi?`,[`Hizmeti en kısa sürede geri getirmek`,`Kök nedeni bulmak`,`Kodu yeniden yazmak`,`Suçlu aramak`],0,`Workaround yeterli olabilir.`),
Q(`Problem yönetimi neyi hedefler?`,[`Kök neden ve kalıcı çözüm`,`Hızlı restart`,`Şifre sıfırlama`,`Yedek`],0,`Tekrarı önler.`),
Q(`Öncelik nasıl belirlenir?`,[`Etki × aciliyet`,`Rastgele`,`Kullanıcı rütbesi`,`Saat`],0,`ITIL matrisi.`),
Q(`L1 destek ne yapar?`,[`İlk temas ve bilinen çözümleri uygular`,`Kod yazar`,`Sunucu üretir`,`Yedek`],0,`Gerekirse L2'ye eskale eder.`),
Q(`Standard change?`,[`Önceden onaylı, düşük riskli rutin değişiklik`,`Acil değişiklik`,`Yasak değişiklik`,`Silme`],0,`Her seferinde CAB gerekmez.`)]),

sla: mk('m8',1,`SLA, SLO, SLI ve Asset Management`,`SLA, SLO, SLI & IT Asset Management`,
`Hizmet kalite taahhütlerini ölçülebilir hale getirmeyi ve BT varlıklarını (donanım, yazılım, lisans) kayıt altında yönetmeyi anlatır.`,
`SLA kuryenin "paketi 24 saatte getiririm" sözüdür. SLI gerçekten kaç saatte getirdiği ölçümü, SLO iç hedefidir (örneğin %99'unu 20 saatte). Varlık yönetimi ise depodaki her aletin envanter defteridir.`,
T(`SLA (Service Level Agreement): hizmet sağlayıcı ile müşteri arası resmi taahhüt (erişilebilirlik, yanıt/çözüm süresi) ve ihlal sonuçları. SLO: hedef değer (ör. aylık %99,9). SLI: ölçülen gösterge (başarılı istek oranı, gecikme). OLA: iç ekipler arası anlaşma.`,
`Erişilebilirlik hesabı (30 günlük ay): %99 ≈ 7,2 saat/ay kesinti; %99,9 ≈ 43,2 dk; %99,99 ≈ 4,3 dk.`,
`Error budget: SLO'dan kalan izin verilen hata payı; tükenince riskli değişiklikler yavaşlatılır.`,
`Yanıt süresi (response) ile çözüm süresi (resolution) farklıdır; öncelik başına tanımlanır (P1: 30 dk yanıt, 4 saat çözüm gibi örnek).`,
`Asset management: varlık envanteri (CMDB), yaşam döngüsü (satın alma → kullanım → bakım → imha), lisans uyumu, garanti/destek bitişleri, sahip ve konum bilgisi. Eski ve desteklenmeyen sistemler güvenlik riskidir.`),
`Üniversite Bilgi İşlem kayıt döneminde OBİS için %99,9 erişilebilirlik hedefi koyar; lisans bitiş tarihleri ve sertifika süreleri varlık envanterinden izlenir ve süresi dolmadan yenileme açılır.`,
C(`bash`,`Erişilebilirlik hedefini kesinti süresine çevir`,`python3 - <<'PY'
minutes_per_month = 30 * 24 * 60
for slo in (99.0, 99.9, 99.99):
    allowed = minutes_per_month * (1 - slo / 100)
    print(f"%{slo}: aylik izin verilen kesinti = {allowed:.1f} dk")
PY
# %99.0: 432.0 dk  | %99.9: 43.2 dk  | %99.99: 4.3 dk`),
`Hizmet odaklı iş yapan bir birimde SLA ve envanter bilgisi temel bir beklentidir.`,
`SLA, SLO ve SLI arasındaki fark nedir? %99,9 uptime ne kadar kesintiye karşılık gelir?`,
`SLI ölçülen göstergedir (örneğin başarılı istek oranı), SLO bu gösterge için iç hedeftir, SLA ise müşteriyle yapılan ve genelde ihlal sonuçları olan resmi taahhüttür. %99,9 yaklaşık 30 günde 43 dakikalık, yıllık yaklaşık 8,8 saatlik kesintiye denk gelir. Hedefi belirlerken kullanıcı ihtiyacı, maliyet ve yapılabilirliği dengelerim; ölçümü izleme sistemiyle yaparım.`,
[`SLA'yı ölçüm yapmadan taahhüt etmek.`,`Yanıt ile çözüm süresini karıştırmak.`,`Envanter olmadan lisans/yama yönetmeye çalışmak.`,`%100 erişilebilirlik hedeflemek.`],
[`itil`,`rpo`,`monitoring`,`patchmgmt`,`incident`],
[Q(`SLI nedir?`,[`Ölçülen hizmet göstergesi`,`Resmi sözleşme`,`Şifre`,`Protokol`],0,`Örn. başarılı istek oranı.`),
Q(`%99,9 aylık yaklaşık kesinti?`,[`43 dakika`,`7 saat`,`4 dakika`,`1 saat`],0,`30 gün için.`),
Q(`SLA ile SLO farkı?`,[`SLA resmi taahhüt, SLO iç hedef`,`Aynıdır`,`SLA iç hedef`,`SLO sözleşme`],0,`Genelde SLO daha sıkı.`),
Q(`Error budget?`,[`İzin verilen hata payı`,`Bütçe`,`Yedek`,`Log`],0,`SLO'dan türetilir.`),
Q(`Varlık envanteri neden önemli?`,[`Lisans, yama ve yaşam döngüsü yönetimi için`,`Süs`,`DNS`,`CSS`],0,`Bilinmeyen varlık yönetilemez.`)]),

patterns: mk('m9',2,`Design Patterns, Clean Architecture ve Modüler Tasarım`,`Design Patterns, Clean Architecture, Modular Architecture & Separation of Concerns`,
`Sık karşılaşılan tasarım sorunlarına kanıtlanmış çözümleri ve kodun katmanlara/modüllere düzenli ayrılmasını anlatır.`,
`Tasarım kalıpları mimarların bilinen yapı çözümleri gibidir: "sık kullanılan kapı tipi". Temiz mimari ise binanın bölümlerini düzenlemektir: dış kabuk (arayüz, veritabanı) değişse de iç iş kuralları dokunulmaz kalır.`,
T(`Design pattern: tekrar eden bir problem için yeniden kullanılabilir çözüm şablonu. Gruplar: creational (Factory, Builder, Singleton), structural (Adapter, Decorator, Facade), behavioral (Strategy, Observer, Command).`,
`Yaygınlar: Strategy (davranışı değiştirilebilir algoritmalar, örn. not hesaplama biçimleri), Factory (nesne oluşturma ayrıştırma), Observer (olay/abone), Adapter (uyumsuz arayüzleri bağdaştırma, eski sistem entegrasyonu), Repository (veri erişimini soyutlama). Singleton'a dikkat: global durum test zorlaştırır.`,
`Separation of Concerns: arayüz, iş mantığı, veri erişimi ayrı sorumluluklar.`,
`Clean/hexagonal mimari: bağımlılık içeriye doğrudur; iş kuralları (domain) çerçeveye, DB'ye veya UI'ya bağımlı olmaz, bunlar arayüzlerle bağlanır; test ve değişim kolaylaşır.`,
`Modüler mimari: net sınırları ve açık arayüzleri olan modüller; modüller arası bağımlılığı sınırla, dairesel bağımlılık olmasın.`,
`Aşırı mühendislikten kaçın: kalıp ihtiyaç doğunca uygulanır, süs için değil.`),
`Eski OBİS ile yeni LMS arasındaki entegrasyonda Adapter eski sistemin formatını yeni modele çevirir; sistem değişirse yalnızca adapter güncellenir.`,
C(`js`,`Strategy deseni: farklı not hesaplama`,`const strategies = {
  standard: (score) => score >= 90 ? 'AA' : score >= 80 ? 'BA' : score >= 70 ? 'BB' : 'FF',
  passFail: (score) => score >= 60 ? 'G' : 'K',
};
class GradeCalculator {
  constructor(strategy) { this.strategy = strategy; }
  toLetter(score) { return this.strategy(score); }
}
console.log(new GradeCalculator(strategies.passFail).toLetter(72)); // 'G'
// Yeni hesaplama eklemek icin mevcut sinifi degistirmek gerekmez (Open/Closed).`),
`Tasarım kalıpları ve mimari ilkeler genelde "kod yazma biçimin nasıl?" sorusunun cevabıdır.`,
`Bildiğiniz tasarım kalıplarından bahsedin. Clean architecture'ın faydası nedir?`,
`Strategy ile değiştirilebilir algoritmaları ayırır, Factory ile nesne oluşturmayı soyutlar, Observer ile olay bazlı tepki veririm, Adapter ile farklı arayüzlü sistemleri uyumlu hale getiririm. Clean architecture'da iş kuralları dış katmanlardan bağımsız olur; veritabanı, framework veya arayüz değişse de çekirdek aynı kalır ve test etmek kolaylaşır. Yine de gereksiz soyutlamayı önler, kalıpları ihtiyaç olduğunda kullanırım.`,
[`Her yere kalıp sokmak (aşırı mühendislik).`,`Singleton'ı global değişken gibi kullanmak.`,`İş mantığını controller/UI içine gömmek.`,`Dairesel modül bağımlılıkları.`],
[`solid`,`di`,`microservices`,`refactoring`,`testing`],
[Q(`Eski sistem formatını yeni modele çevirmek için hangi kalıp?`,[`Adapter`,`Singleton`,`Observer`,`Builder`],0,`Uyumsuz arayüzleri bağdaştırır.`),
Q(`Clean architecture'da bağımlılık yönü?`,[`İçeriye (domain'e doğru)`,`Dışarıya`,`Rastgele`,`Veritabanına`],0,`Domain dış detaylara bağımlı olmaz.`),
Q(`Strategy ne sağlar?`,[`Değiştirilebilir algoritma seçimi`,`Veritabanı`,`Şifreleme`,`Log`],0,`Davranışı çalışma zamanında seç.`),
Q(`Separation of Concerns?`,[`Sorumlulukların ayrılması`,`Tek dosya`,`Kod silmek`,`Yorum yazmak`],0,`UI, iş mantığı, veri erişimi.`),
Q(`Singleton riski?`,[`Global durum ve test zorluğu`,`Hız`,`Güvenlik`,`Hiçbiri`],0,`Gizli bağımlılık yaratır.`)]),

testing: mk('m9',2,`Unit, Integration, E2E ve Test Otomasyonu`,`Unit, Integration, End-to-End Testing & Test Automation`,
`Yazılımın doğru çalıştığını farklı seviyelerde otomatik doğrulayan test stratejisini anlatır.`,
`Araba üretiminde parça testi (unit), parçaların birlikte çalışması (integration) ve test sürüşü (E2E) ayrıdır. Hepsini otomatik ve her değişiklikte yapmak kaliteyi korur.`,
T(`Test piramidi: tabanda çok sayıda hızlı unit test, ortada entegrasyon testleri (gerçek DB/servislerle), tepede az sayıda yavaş E2E (tarayıcı/kullanıcı akışı). Üst katmanlar yavaş, kırılgan ve pahalıdır.`,
`Unit: tek fonksiyon/sınıf, bağımlılıklar mock/stub. İyi test: hızlı, izole, deterministik, anlaşılır (Arrange-Act-Assert).`,
`Integration: modüllerin gerçek bağımlılıkla çalışması (ör. test veritabanı, gerçek SQL). Mock'a fazla güvenmek gerçek hataları gizler.`,
`E2E: kritik kullanıcı akışları (giriş, ders kaydı) Playwright/Cypress/Selenium ile.`,
`Test otomasyonu: CI'da her PR'da çalışır; başarısız test birleşmeyi engeller. Flaky (kararsız) testler güveni yıkar, düzelt ya da kaldır.`,
`Kapsam (coverage) hedefi değil göstergedir; kritik iş kuralları ve hata yolları test edilmeli. Regresyon testi: bulunan hatayı yeniden olmasın diye teste çevir.`,
`Yük/güvenlik testleri ayrı kategorilerdir.`),
`Kontenjan düşüm fonksiyonu: unit testle sınır durumları (0 kontenjan), integration testle gerçek PostgreSQL'de eşzamanlı iki kayıt, E2E testle ders seçme akışı doğrulanır.`,
C(`js`,`Node yerleşik test koşucusu ile unit test`,`const test = require('node:test');
const assert = require('node:assert');
function enroll(course) {
  if (course.quotaLeft <= 0) return { ok: false, reason: 'full' };
  return { ok: true, quotaLeft: course.quotaLeft - 1 };
}
test('kontenjan doluysa kayit reddedilir', () => {
  assert.deepStrictEqual(enroll({ quotaLeft: 0 }), { ok: false, reason: 'full' });
});
test('kontenjan varsa bir azalir', () => {
  assert.strictEqual(enroll({ quotaLeft: 3 }).quotaLeft, 2);
});
// calistir: node --test`),
`Test kültürü olgunluk göstergesidir; "nasıl test edersin?" sık gelen bir sorudur.`,
`Unit test ile integration test arasındaki fark nedir? Test piramidi neden önemlidir?`,
`Unit test tek bir birimi bağımlılıklarından izole ederek hızlıca doğrular; integration test birimlerin gerçek bağımlılıklarla (veritabanı gibi) birlikte çalıştığını doğrular. Test piramidi, çok sayıda hızlı unit, daha az entegrasyon ve az sayıda E2E testi önerir çünkü üst katmanlar yavaş ve kırılgandır. Testleri CI'da otomatik çalıştırır, kritik iş kurallarına ve hata yollarına odaklanır, bulunan hataları regresyon testine çeviririm.`,
[`Her şeyi mock'layıp gerçek entegrasyonu hiç test etmemek.`,`Sadece coverage yüzdesini hedeflemek.`,`Flaky testleri görmezden gelmek.`,`Sadece E2E testlerine güvenmek.`],
[`solid`,`cicd`,`codereview`,`reliability`,`refactoring`],
[Q(`Test piramidinin tabanında ne var?`,[`Unit testler`,`E2E testler`,`Manuel test`,`Yük testi`],0,`Hızlı ve çok.`),
Q(`Integration test neyi doğrular?`,[`Birimlerin gerçek bağımlılıkla birlikte çalışmasını`,`Sadece UI`,`Yazı tipi`,`DNS`],0,`Örn. gerçek veritabanı.`),
Q(`Flaky test nedir?`,[`Bazen geçen bazen kalan kararsız test`,`Hızlı test`,`Güvenlik testi`,`Yük testi`],0,`Güveni azaltır.`),
Q(`AAA deseni?`,[`Arrange, Act, Assert`,`Add, Apply, Approve`,`Auth, API, App`,`Alert, Alarm, Ack`],0,`Test yapısı.`),
Q(`Regresyon testi?`,[`Eski hatanın tekrarını önleyen test`,`Yeni özellik`,`Log`,`Performans`],0,`Hatayı teste çevir.`)]),

codereview: mk('m9',2,`Code Review, Maintainability, Scalability ve Reliability`,`Code Review, Maintainability, Scalability & Reliability`,
`Kod kalitesini ekip olarak korumayı ve sistemin sürdürülebilir, ölçeklenebilir ve güvenilir olmasını sağlayan pratikleri anlatır.`,
`Kod incelemesi, ikinci bir göz: yazar fark etmediği hatayı yakalar ve ekip bilgiyi paylaşır. Reliability, sistemin zor günlerde de çalışması; maintainability, bir yıl sonra bile kodu anlayıp değiştirebilmektir.`,
T(`Code review: PR'ı küçük tut, açıklama yaz, incelemeci doğruluk, güvenlik, okunabilirlik, test, performans ve tasarım açısından bakar. Yapıcı ve kişiyi değil kodu hedefleyen dil kullan. Otomasyon (lint, format, test) tartışmaları azaltır; insanlar tasarım ve mantığa odaklanır.`,
`Maintainability: okunabilir isimlendirme, küçük fonksiyonlar, testler, belgelenmiş kararlar, düşük bağımlılık, tutarlı stil; teknik borcu görünür tut.`,
`Scalability: yük arttığında kapasiteyi makul maliyetle artırabilme: stateless tasarım, cache, kuyruk, veritabanı ölçekleme, darboğaz bilgisi.`,
`Reliability: arızaya rağmen doğru çalışma. Teknikler: zaman aşımı (timeout) her dış çağrıda, yeniden deneme (retry) üstel geri çekilme + jitter ile ve yalnızca idempotent işlemlerde, circuit breaker, bulkhead, graceful degradation, health check, yedek ve izleme.`,
`Retry fırtınası: herkes aynı anda tekrar denerse sistem çöker; jitter ve üst sınır şart.`,
`Maintainability/scalability/reliability birbirine karşı değil dengelenir.`),
`Kontenjan değiştiren bir PR'da incelemeci "bu sorgu yarış durumuna açık, UNIQUE ve atomik UPDATE kullanalım" yorumunu yapar; hata üretime çıkmadan yakalanır.`,
C(`js`,`Timeout + retry (üstel geri çekilme + jitter)`,`async function withRetry(fn, { retries = 3, baseMs = 200 } = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn(AbortSignal.timeout(2000));          // her çağrıda zaman aşımı
    } catch (e) {
      if (attempt >= retries) throw e;
      const delay = baseMs * 2 ** attempt * (0.5 + Math.random());  // jitter
      await new Promise(r => setTimeout(r, delay));
    }
  }
}
// Sadece idempotent çağrılarda kullan (GET, idempotency-key'li POST).
const data = await withRetry((signal) => fetch('https://sso.example.edu.tr/health', { signal }));`),
`Ekip içinde çalışma tarzı ve mühendislik olgunluğu burada görünür.`,
`İyi bir code review nasıl olmalı? Bir sistemi güvenilir (reliable) yapmak için neler yaparsınız?`,
`İyi review küçük bir PR'da doğruluk, güvenlik, okunabilirlik, test ve tasarıma bakar, yapıcı bir dille yapılır ve lint/test gibi mekanik kontrolleri otomasyona bırakır. Güvenilirlik için her dış çağrıda zaman aşımı, yalnızca idempotent işlemlerde jitter'lı yeniden deneme, circuit breaker, graceful degradation, sağlık kontrolleri, yedekleme ve izleme/alarm uygularım. Hataları önceden düşünmek için olası arıza senaryolarını tasarım aşamasında listeler ve test ederim.`,
[`Çok büyük PR'lar.`,`İncelemeyi kişiselleştirmek.`,`Sonsuz/zaman aşımsız retry.`,`Retry'ı idempotent olmayan işlemde kullanmak.`,`Reliability'yi sadece "sunucu ekleme" sanmak.`],
[`testing`,`solid`,`monitoring`,`concurrency`,`techdebt`],
[Q(`Code review'da yapıcı yaklaşım?`,[`Kişiyi değil kodu hedef almak`,`Eleştirmek`,`Hiç yorum yapmamak`,`Hızlıca onaylamak`],0,`İşbirliği amaçlı.`),
Q(`Retry'da jitter neden?`,[`Eşzamanlı tekrar yağmurunu önlemek`,`Hızlandırmak`,`Şifrelemek`,`Log`],0,`Retry storm.`),
Q(`Retry hangi işlemlerde güvenlidir?`,[`İdempotent işlemlerde`,`Her zaman`,`Hiç`,`Sadece POST`],0,`Aksi halde çift etki olur.`),
Q(`Circuit breaker ne yapar?`,[`Sürekli başarısız bağımlılığa çağrıyı geçici durdurur`,`Elektrik`,`DNS`,`Log`],0,`Kaskad hatayı önler.`),
Q(`Maintainability'ye katkı?`,[`Testler ve okunabilir kod`,`Karmaşık kod`,`Belge yok`,`Büyük fonksiyonlar`],0,`Değiştirmeyi kolaylaştırır.`)]),

lms: mk('m10',2,`LMS, Sanal Kampüs, Mobil Uygulama ve Sistem Entegrasyonları`,`LMS, Virtual Campus, University Mobile Apps & System Integrations`,
`Üniversitedeki öğrenme yönetim sistemlerini (LMS), mobil uygulamaları ve sistemler arası entegrasyonu genel bir çerçevede anlatır.`,
`LMS dijital sınıftır: ders materyali, ödev, sınav, duyuru. Öğrenci bilgi sistemi (SIS) resmi kayıt defteridir. Entegrasyon, ikisinin aynı öğrenci/ders listesini birbirinden ayrı yazmadan konuşabilmesidir.`,
T(`Not: Aşağıdakiler genel referanstır; kurumun gerçek sistemi (ürün, sürüm, entegrasyonlar) farklı olabilir. Mülakatta kurumun yapısını sor.`,
`LMS: ders içeriği, ödev, quiz, forum, not defteri, duyuru (örn. Moodle gibi açık kaynak veya ticari ürünler yaygındır). Sanal kampüs/uzaktan eğitim ortamları LMS + canlı ders (video konferans) + sınav gözetimi + içerik depolama bileşenlerini birleştirir; bant genişliği, video depolama/CDN ve eşzamanlı canlı ders kapasitesi kritiktir.`,
`SIS (OBİS benzeri): resmi öğrenci kaydı, ders kaydı, not, transkript. Tipik akış: SIS kaynak sistemdir (source of truth) → ders/öğrenci/kayıt bilgisi LMS'e senkronize edilir; LMS'teki not, SIS'e geri aktarılabilir (grade passback).`,
`Entegrasyon yöntemleri: REST API, toplu dosya/ETL (CSV, zamanlanmış), olay/kuyruk tabanlı, LTI (Learning Tools Interoperability: LMS içinde dış öğrenme araçlarını güvenli entegre etme standardı). Merkezi kimlik doğrulama için SSO (SAML/OIDC) kullanılır.`,
`Tasarım kuralları: tek kaynak sistem, idempotent senkronizasyon, hata kuyruğu, uzlaştırma raporu, sürümleme, rate limit, KVKK'ya uygun minimum veri paylaşımı.`,
`Mobil uygulama: mevcut API'leri kullanır; PKCE'li OAuth/OIDC girişi, kısa ömürlü token, sertifika/TLS, push bildirimi, çevrimdışı/zayıf ağ dayanıklılığı, eski sürüm uyumu ve zorunlu güncelleme, kişisel veriyi cihazda minimumda saklama.`,
`Yetkilendirme: öğrenci, akademisyen, idari personel rolleri ve nesne düzeyi kontroller.`),
`Dönem başında SIS'teki ders kayıtları gece batch ile ve değişiklikte olay ile LMS'e aktarılır; aktarım başarısız olursa hata kuyruğuna düşer ve sabah uzlaştırma raporunda görünür. Vize sınavı için LMS'te yüzlerce öğrenci aynı anda quiz'e girer: kapasite ve yük testi önceden yapılır.`,
C(`text`,`Senkronizasyon tasarımı (özet)`,`Kaynak sistem  : SIS (ders, ogrenci, kayit)  ->  LMS (ders odalari, katilimci listesi)
Yontem         : degisiklik olayi (EnrollmentCreated/Dropped) + gece delta uzlastirma
Idempotency    : LMS tarafinda (sis_enrollment_id) UNIQUE -> tekrar gelen olay cift kayit yaratmaz
Hata           : N deneme sonra dead-letter kuyrugu + alarm
Uzlastirma     : gece: SIS kayit listesi ile LMS katilimci listesini karsilastir, farki raporla
Guvenlik       : servis hesabi, en az yetki, TLS, sadece gerekli alanlar (ad, e-posta, ders)`),
`Bu, başvurduğun birimin ana işi: üniversite sistemlerini entegre ve ayakta tutmak.`,
`İki üniversite sistemi (örneğin SIS ve LMS) arasında veri senkronizasyonunu nasıl tasarlarsınız?`,
`Önce her veri için kaynak sistemi belirlerim; örneğin ders kaydı SIS'te doğrudur. Değişiklikleri olay veya zamanlanmış delta ile aktarır, işlemleri idempotent yaparım (benzersiz kimlik ve UNIQUE kısıt) ki tekrar denemeler çift kayıt üretmesin. Başarısız aktarımlar hata kuyruğuna gider ve alarm üretir; ayrıca periyodik uzlaştırma raporu iki sistemin farklarını gösterir. İletişimi TLS ve en az yetkili servis hesabıyla, yalnızca gerekli kişisel alanlarla yaparım.`,
[`Kurumun gerçek sistemini bilmeden kesin konuşmak.`,`Çift yönlü senkronda kaynak sistem belirlememek.`,`Hata ve uzlaştırma mekanizması olmadan "hep çalışır" varsaymak.`,`Gereğinden fazla kişisel veri paylaşmak.`],
[`obis`,`oauth`,`queues`,`rest`,`apiversion`,`kvkk`],
[Q(`SIS ile LMS entegrasyonunda ilk karar?`,[`Hangi sistemin kaynak (source of truth) olduğu`,`Renk teması`,`Font`,`Logo`],0,`Çatışma ve tutarlılık için.`),
Q(`LTI ne içindir?`,[`LMS'e dış öğrenme araçlarını standart şekilde entegre etmek`,`DNS`,`Yedek`,`Disk`],0,`Learning Tools Interoperability.`),
Q(`Tekrar eden senkron olayları nasıl yönetirsin?`,[`İdempotent işlem + benzersiz kimlik`,`Yoksayarak`,`Silerek`,`Hiç`],0,`Çift kayıt olmaz.`),
Q(`Uzlaştırma (reconciliation) ne yapar?`,[`İki sistemin farkını tespit eder`,`Şifreler`,`Hızlandırır`,`DNS`],0,`Sessiz tutarsızlığı yakalar.`),
Q(`Mobil uygulamada önerilen giriş akışı?`,[`Tarayıcıda OIDC/OAuth + PKCE`,`Uygulamaya parola gömmek`,`Parolayı loglamak`,`Anahtarı koda gömmek`],0,`Parola uygulamada tutulmaz.`)])

});
Object.assign(window.LESSON_ALIAS,{csrf:'xss',secheaders:'xss',secapi:'owasp',vulnmgmt:'owasp',patchmgmt:'owasp',encryption:'crypto',hashing:'crypto',passwords:'crypto',mfa:'crypto',leastpriv:'rbac',authnvsz:'rbac',auditlogs:'rbac',privacy:'kvkk',datasec:'kvkk',github:'git',gitlab:'git',ghactions:'cicd',deploystrat:'cicd',bluegreen:'cicd',rolling:'cicd',zerodowntime:'cicd',envvars:'envsecrets',secrets:'envsecrets',terraform:'iac',incidentmgmt:'itil',problemmgmt:'itil',changemgmt:'itil',servicedesk:'itil',helpdesk:'itil',escalation:'itil',assetmgmt:'sla',cleanarch:'patterns',modular:'microservices',soc:'patterns',unittest:'testing',integtest:'testing',e2e:'testing',testauto:'testing',maintainability:'codereview',scalability:'codereview',reliability:'codereview',studentmgmt:'lms',grades:'obis',sanalkampus:'lms',mobileapps:'lms',integrations:'lms',uniauthz:'rbac',authz:'rbac'});
})();
