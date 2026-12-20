window.LESSONS = window.LESSONS || {};
Object.assign(window.LESSONS, {

dns: {
  module: 'm1', level: 1, title: 'DNS', en: 'Domain Name System',
  purpose: 'İnsanın okuyabildiği alan adlarını (obis.example.edu.tr) makinelerin kullandığı IP adreslerine çevirir.',
  simple: 'Telefon rehberi gibi düşün. "Ahmet"i ararsın, telefon numarasını rehber bulur. DNS de "obis.example.edu.tr" yazdığında sunucunun numarasını (IP adresini) bulan rehberdir. DNS olmasa herkes sitelerin IP adreslerini ezberlemek zorunda kalırdı.',
  technical: `DNS hiyerarşik ve dağıtık bir veritabanıdır. Sorgu zinciri: tarayıcı cache → işletim sistemi cache (stub resolver) → recursive resolver (kampüs/ISP DNS sunucusu) → root → TLD (.tr) → authoritative name server.
• Recursive resolver adayın yerine tüm zinciri gezer ve sonucu TTL süresince cache'ler.
• Önemli kayıt tipleri: A (IPv4), AAAA (IPv6), CNAME (takma ad), MX (mail), NS (yetkili sunucu), TXT (SPF/doğrulama), PTR (ters sorgu).
• Sorgular genelde UDP/53 üzerinden gider; yanıt büyükse veya zone transfer için TCP/53 kullanılır.
• TTL: bir kaydın ne kadar cache'lenebileceği. Düşük TTL = değişiklik hızlı yayılır ama sorgu yükü artar.
• "DNS propagation" aslında dünya çapında bir yayılma değil, eski kayıtların farklı cache'lerde TTL bitene kadar yaşamasıdır.`,
  example: 'Öğrenci sabah 09:00\'da OBİS\'e girer: tarayıcı obis.example.edu.tr için kampüs DNS\'ine sorar. Bilgi İşlem sunucuyu yeni bir IP\'ye taşıdıysa ve A kaydının TTL\'i 24 saat ise, bazı öğrenciler eski IP\'ye gitmeye devam eder. Bu yüzden taşıma öncesi TTL\'i düşürmek standart pratiktir.',
  diagram: { title: 'DNS çözümleme süreci', actors: ['Tarayıcı / OS', 'Recursive Resolver', 'Root', 'TLD (.tr)', 'Authoritative'], msgs: [
    [0, 1, '1. obis.example.edu.tr ?'],
    [1, 2, '2. Kök: .tr kimde?'], [2, 1, '3. .tr NS adresleri'],
    [1, 3, '4. edu.tr / example kimde?'], [3, 1, '5. Yetkili NS adresi'],
    [1, 4, '6. A kaydı?'], [4, 1, '7. A = 203.0.113.10, TTL 300'],
    [1, 0, '8. Cevap (cache\'lenir)'] ] },
  code: { lang: 'bash', caption: 'DNS sorgusunu adım adım izle ve sorun gider', text: `# Tüm zinciri göster (root -> TLD -> authoritative)
dig +trace obis.example.edu.tr

# Belirli bir resolver'a sor (kampüs DNS vs. Google DNS karşılaştırması)
dig @10.0.0.53 obis.example.edu.tr A +short
dig @8.8.8.8   obis.example.edu.tr A +short

# TTL ve cevap detayı
dig obis.example.edu.tr A +noall +answer

# Windows'ta
nslookup obis.example.edu.tr 10.0.0.53
ipconfig /flushdns` },
  why: 'İnternete erişemeyen kullanıcı şikâyetlerinin çok büyük bir kısmı "ağ" değil DNS sorunudur. DNS bilgisi, sorun giderme yeteneğinin temelidir; kurumsal ortamda ayrıca Active Directory DNS\'e bağımlıdır.',
  question: 'Bir kullanıcı tarayıcıya obis.example.edu.tr yazıp Enter\'a bastığında DNS tarafında neler olur?',
  answer: 'Önce tarayıcı ve işletim sistemi cache\'ine bakılır. Yoksa istek, kampüs ağında DHCP ile verilen recursive resolver\'a gider. Resolver cache\'inde de yoksa root sunucuya sorar, root .tr TLD sunucularını gösterir; TLD yetkili name server\'ı gösterir; yetkili sunucu A kaydını döner. Resolver sonucu TTL süresince cache\'ler ve istemciye verir. Sonra tarayıcı bu IP\'ye TCP/TLS bağlantısı kurar. Sorun yaşanırsa önce nslookup/dig ile farklı resolver\'lara sorarak sorunun istemcide, resolver\'da mı yoksa yetkili sunucuda mı olduğunu ayırırım.',
  pitfalls: ['DNS\'in sadece bir "rehber" olduğunu söyleyip cache/TTL ve hiyerarşiyi anlatmamak.', '"DNS propagation"ı sihirli bir bekleme süresi sanmak; asıl neden TTL ve cache\'tir.', 'Sorun gidermede sadece ping\'e bakmak: ping IP ile çalışıp isimle çalışmıyorsa sorun DNS\'tir.', 'Recursive resolver ile authoritative server\'ı karıştırmak.'],
  related: ['dhcp', 'tcpip', 'ad', 'nettrouble', 'cacheinval'],
  quiz: [
    { q: 'Kampüsteki bir bilgisayarın bir alan adı için sorgu gönderdiği ilk sunucu türü hangisidir?', o: ['Root name server', 'Recursive resolver', 'Authoritative name server', 'TLD sunucusu'], a: 1, e: 'İstemci (stub resolver) sorguyu recursive resolver\'a yollar; zinciri o gezer.' },
    { q: 'Bir A kaydının TTL değeri 86400 ise ne anlama gelir?', o: ['Kayıt 86400 sorgudan sonra silinir', 'Kayıt cache\'lerde en fazla 24 saat tutulabilir', 'Sunucu 24 saat sonra kapanır', 'Kayıt 86400 kullanıcıya hizmet verir'], a: 1, e: 'TTL saniyedir; 86400 sn = 24 saat.' },
    { q: 'ping 203.0.113.10 çalışıyor ama ping obis.example.edu.tr "host bulunamadı" veriyor. En olası sorun?', o: ['Firewall', 'DNS çözümleme', 'Kablo arızası', 'Subnet maskesi'], a: 1, e: 'IP ile erişim var; isim çözümlenmiyor → DNS.' },
    { q: 'Mail sunucularını belirten DNS kayıt tipi hangisidir?', o: ['A', 'CNAME', 'MX', 'PTR'], a: 2, e: 'MX = Mail Exchanger.' },
    { q: 'Sunucu IP\'sini değiştirmeden önce yapılacak en doğru hazırlık hangisidir?', o: ['TTL\'i yükseltmek', 'TTL\'i önceden düşürmek', 'DNS kaydını silmek', 'Hiçbir şey, anında yayılır'], a: 1, e: 'Düşük TTL, eski cevabın cache\'lerde kalma süresini kısaltır.' }
  ]
},

http: {
  module: 'm1', level: 1, title: 'HTTP / HTTPS & TLS', en: 'HyperText Transfer Protocol (Secure) & Transport Layer Security',
  purpose: 'Web istemcisi ile sunucu arasındaki istek/cevap iletişimini tanımlar; HTTPS bunu TLS ile şifreler ve sunucu kimliğini doğrular.',
  simple: 'HTTP bir garsonla konuşmak gibi: "Menüyü getir" (istek), garson menüyü getirir (cevap). HTTPS ise aynı konuşmanın kilitli bir odada, kimlik kontrolüyle yapılması: kimse araya girip duyamaz ve gerçekten doğru restoranla konuştuğundan emin olursun.',
  technical: `HTTP, uygulama katmanında çalışan, istek-cevap temelli, stateless bir protokoldür. İstek: method + path + header + (body). Cevap: status code + header + (body).
• HTTP/1.1: metin tabanlı, bağlantı başına sıralı istekler. HTTP/2: tek bağlantıda multiplexing, header sıkıştırma. HTTP/3: QUIC (UDP) üzerinde.
• HTTPS = HTTP + TLS. TLS üç şey sağlar: gizlilik (şifreleme), bütünlük (değiştirilememe), kimlik doğrulama (sertifika ile sunucu).
• TLS 1.3 el sıkışması özetle: ClientHello (desteklenen şifreler + anahtar paylaşımı) → ServerHello + sertifika + Finished → istemci sertifika zincirini doğrular, Finished gönderir → şifreli uygulama verisi. Anahtar değişimi sonrası trafik simetrik anahtarla şifrelenir.
• Sertifika doğrulama: zincir güvenilir bir CA'ya çıkmalı, alan adı eşleşmeli (SAN), süresi dolmamış olmalı.
• Sertifika süresi dolması, kurumsal ortamda en sık görülen "aniden her şey çalışmıyor" sebeplerinden biridir; izleme ve otomatik yenileme (ör. ACME) şarttır.`,
  example: 'Öğrenci OBİS\'e girerken şifresini yazar. Bu şifre HTTPS olmadan düz metin gider ve aynı Wi-Fi\'daki biri okuyabilir. Bilgi İşlem, load balancer\'da TLS\'i sonlandırır (TLS termination), sertifika bitiş tarihini izler ve HTTP\'yi HTTPS\'e yönlendirir (+ HSTS).',
  diagram: { title: 'İstemciden üniversite sistemine tam akış', actors: ['Öğrenci (Tarayıcı)', 'DNS', 'Load Balancer', 'Uygulama', 'Veritabanı'], msgs: [
    [0, 1, '1. DNS: obis... → IP'], [1, 0, '2. 203.0.113.10'],
    [0, 2, '3. TCP SYN / SYN-ACK / ACK'],
    [0, 2, '4. TLS ClientHello'], [2, 0, '5. Sertifika + Finished'],
    [0, 2, '6. GET /grades (şifreli)'],
    [2, 3, '7. İstek yönlendirilir'],
    [3, 4, '8. SELECT ... (öğrenci notları)'], [4, 3, '9. Sonuç satırları'],
    [3, 2, '10. 200 OK + JSON'], [2, 0, '11. Cevap (şifreli)'] ] },
  code: { lang: 'bash', caption: 'Sertifika ve TLS durumunu terminalden incele', text: `# Header'ları ve yönlendirmeyi gör
curl -I https://obis.example.edu.tr

# Sertifika bitiş tarihi, konu ve veren
echo | openssl s_client -connect obis.example.edu.tr:443 -servername obis.example.edu.tr 2>/dev/null \\
  | openssl x509 -noout -subject -issuer -dates

# İstek zamanlaması: DNS / TCP / TLS / ilk bayt süreleri
curl -o /dev/null -s -w "dns:%{time_namelookup} tcp:%{time_connect} tls:%{time_appconnect} ttfb:%{time_starttransfer} total:%{time_total}\\n" https://obis.example.edu.tr` },
  why: 'Her web tabanlı kurumsal sistem HTTP üzerinden çalışır. HTTP/TLS bilmek hem sorun gidermenin (status code, sertifika hatası, yavaş TLS) hem güvenliğin temelidir.',
  question: 'HTTP ile HTTPS arasındaki fark nedir? HTTPS tam olarak neyi garanti eder?',
  answer: 'HTTP verileri düz metin taşır; HTTPS aynı protokolü TLS ile sarar. TLS üç şey sağlar: şifreleme ile gizlilik, bütünlük ve sertifika ile sunucu kimliğinin doğrulanması. El sıkışmada taraflar şifre paketini ve anahtarı üzerinde anlaşır, istemci sertifika zincirini ve alan adını doğrular, sonra trafik simetrik anahtarla şifrelenir. HTTPS sunucunun güvenli olduğunu garanti etmez; sadece iletişimin yolda okunamayacağını ve doğru sunucuyla konuştuğunuzu garanti eder. Uygulama açığı (ör. SQL injection) HTTPS ile kapanmaz.',
  pitfalls: ['"HTTPS = site güvenlidir" demek; yalnızca taşıma katmanını korur.', 'Sertifika bitiş tarihini izlememek.', 'SSL ile TLS\'i aynı sanmak: SSL eskidir ve kullanılmamalıdır, bugün TLS 1.2/1.3 kullanılır.', 'TLS termination sonrası iç ağın şifresiz olduğunu ve riskini düşünmemek.'],
  related: ['dns', 'tcpip', 'rest', 'secheaders', 'loadbalancing'],
  quiz: [
    { q: 'TLS aşağıdakilerden hangisini SAĞLAMAZ?', o: ['Gizlilik', 'Bütünlük', 'Sunucu kimlik doğrulama', 'Uygulamanın SQL injection\'a karşı korunması'], a: 3, e: 'TLS taşıma katmanını korur; uygulama açıkları ayrı konudur.' },
    { q: 'HTTP bir "stateless" protokol olduğuna göre ne anlama gelir?', o: ['Sunucu hiç cevap vermez', 'Her istek bağımsızdır, sunucu önceki istekleri protokol gereği hatırlamaz', 'Sadece GET desteklenir', 'Veri şifrelenmez'], a: 1, e: 'Oturum bilgisi cookie/token gibi mekanizmalarla taşınır.' },
    { q: 'Tarayıcı "sertifika geçersiz" uyarısı veriyor. Aşağıdakilerden hangisi olası NEDEN DEĞİLDİR?', o: ['Sertifikanın süresi dolmuş', 'Alan adı sertifikadaki SAN ile eşleşmiyor', 'Zincirdeki CA güvenilir değil', 'DNS TTL değeri yüksek'], a: 3, e: 'TTL sertifika doğrulamasıyla ilgili değildir.' },
    { q: 'HTTP/2\'nin HTTP/1.1\'e göre temel avantajı hangisidir?', o: ['Tek bağlantıda çoklu istek (multiplexing)', 'Verinin hiç şifrelenmemesi', 'Sadece UDP kullanması', 'Cookie\'nin kaldırılması'], a: 0, e: 'HTTP/3 ise QUIC/UDP kullanır.' },
    { q: 'Load balancer\'da "TLS termination" ne demektir?', o: ['TLS\'in tamamen kapatılması', 'TLS\'in LB\'de çözülüp arkadaki sunuculara ayrı iletilmesi', 'Sertifikanın silinmesi', 'İstemcinin bağlantısının kesilmesi'], a: 1, e: 'Şifre çözme yükü LB\'ye alınır; arka bağlantıyı da şifrelemek ayrı bir tasarım kararıdır.' }
  ]
},

subnetting: {
  module: 'm1', level: 2, title: 'IP Addressing & Subnetting', en: 'IP Addressing & Subnetting (CIDR)',
  purpose: 'Bir IP ağını mantıksal alt ağlara bölerek adres planlaması, izolasyon ve yönlendirme yapmayı sağlar.',
  simple: 'Bir apartmanı düşün: Adres (IP) = "Gül Apt. Daire 12". Subnet maskesi, adresin hangi kısmının "apartman" (ağ), hangi kısmının "daire" (cihaz) olduğunu söyler. Subnetting, büyük bir siteyi mahallelere bölmek gibidir: öğrenci Wi-Fi\'ı, personel ağı ve sunucu odası ayrı mahallelerde olur.',
  technical: `IPv4 adresi 32 bittir. CIDR gösterimi /n, ilk n bitin ağ kısmı olduğunu söyler.
• /24 = 255.255.255.0 → 256 adres, 254 kullanılabilir host (ilk adres network, son adres broadcast).
• Kullanılabilir host = 2^(32-n) − 2 (n ≤ 30 için).
• Block size (son oktet) = 256 − maske değeri. /26 → maske .192 → blok 64: ağlar .0, .64, .128, .192.
• Özel (RFC 1918) aralıklar: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 — internette yönlendirilmez, NAT ile çıkar.
• Aynı subnet'teki cihazlar doğrudan (L2) konuşur; farklı subnet için default gateway (router) gerekir.
• Neden böleriz: broadcast domain'i küçültmek, güvenlik izolasyonu (firewall kuralları subnet bazlı), adres yönetimi.`,
  example: 'Kampüs 10.20.0.0/16 aldı. Sunucu odası 10.20.1.0/24, personel 10.20.2.0/24, öğrenci Wi-Fi 10.20.16.0/20 (4094 host) olarak planlanır. Öğrenci ağından sunucu subnet\'ine sadece 443 izinli olacak şekilde firewall kuralı yazılır.',
  diagram: null,
  code: { lang: 'bash', caption: 'Subnet hesabı (elle ve araçla)', text: `# Örnek: 192.168.10.77/26
# Maske: 255.255.255.192  -> blok boyu 256-192 = 64
# Ağlar: .0  .64  .128  .192   -> 77, .64 ağındadır
# Network: 192.168.10.64   Broadcast: 192.168.10.127
# Kullanılabilir: .65 - .126 (62 host)  = 2^6 - 2

# Python ile doğrula
python3 - <<'PY'
import ipaddress
n = ipaddress.ip_network('192.168.10.77/26', strict=False)
print(n, n.netmask, n.broadcast_address, n.num_addresses - 2)
PY` },
  why: 'Ağ planlaması, firewall kuralları ve "neden bu iki cihaz konuşamıyor?" sorusu doğrudan subnet bilgisine dayanır. Mülakatta sık sorulan hesaplama sorusudur.',
  question: '192.168.10.0/26 ağında kaç kullanılabilir host vardır ve bu ağı neden bölmek isteriz?',
  answer: '/26, 6 host biti demek: 2^6 = 64 adres, network ve broadcast çıkınca 62 kullanılabilir host. Maske 255.255.255.192. Ağları bölmek broadcast domain\'i küçültür, departmanlar arasında firewall/ACL ile izolasyon sağlar, adres planlamasını ve sorun gidermeyi kolaylaştırır. Örneğin öğrenci ağını sunucu ağından ayırıp yalnızca gerekli portlara izin veririm.',
  pitfalls: ['Network ve broadcast adresini kullanılabilir saymak.', 'Maskeyi ezberleyip mantığı (bit sayısı) bilmemek.', 'Farklı subnet\'teki cihazın gateway olmadan konuşabileceğini düşünmek.', 'Gelecekteki büyümeyi hesaba katmadan çok sıkı subnet açmak.'],
  related: ['ip', 'gateway', 'vlan', 'nat', 'routing'],
  quiz: [
    { q: '/24 ağında kullanılabilir host sayısı kaçtır?', o: ['256', '255', '254', '253'], a: 2, e: '256 − network − broadcast = 254.' },
    { q: '255.255.255.192 maskesinin CIDR karşılığı nedir?', o: ['/24', '/25', '/26', '/27'], a: 2, e: '192 = 11000000 → 24 + 2 = 26 bit.' },
    { q: '10.0.0.0/8 hangi gruba girer?', o: ['Public adres', 'Özel (RFC 1918) adres', 'Multicast', 'Loopback'], a: 1, e: '10/8, 172.16/12, 192.168/16 özel aralıklardır.' },
    { q: 'İki farklı subnet\'teki cihazın haberleşmesi için ne gerekir?', o: ['Aynı switch', 'Router / default gateway', 'Aynı MAC adresi', 'DNS'], a: 1, e: 'Subnetler arası trafik L3 cihazdan geçer.' },
    { q: '172.16.5.130/25 adresi hangi network\'tedir?', o: ['172.16.5.0', '172.16.5.64', '172.16.5.128', '172.16.5.192'], a: 2, e: '/25 blok boyu 128: ağlar .0 ve .128; 130 → .128 ağı.' }
  ]
},

rest: {
  module: 'm2', level: 1, title: 'REST API', en: 'Representational State Transfer API',
  purpose: 'Kaynakları (resource) URL\'ler ve HTTP methodlarıyla standart biçimde sunan API tasarım yaklaşımıdır.',
  simple: 'Bir kütüphane düşün: kitapları (kaynak) listelersin, bir kitabı istersin, yeni kitap eklersin, bilgisini güncellersin, silersin. REST API, yazılımlara aynı işlemleri ortak bir dille yaptırır: "GET /books/5" derken "5 numaralı kitabı getir" dersin.',
  technical: `REST bir mimari stildir (protokol değil). Temel ilkeler: istemci-sunucu ayrımı, stateless istekler, cache edilebilirlik, tekdüze arayüz, katmanlı sistem.
• URL isim (kaynak) içerir, fiil değil: /students/42/enrollments (✔), /getStudentEnrollments (✘).
• Methodlar: GET (oku, safe+idempotent), POST (oluştur, idempotent değil), PUT (tam değiştir, idempotent), PATCH (kısmi güncelle), DELETE (sil, idempotent).
• Status code: 2xx başarı (200, 201 Created, 204), 3xx yönlendirme, 4xx istemci hatası (400, 401, 403, 404, 409, 422, 429), 5xx sunucu hatası (500, 502, 503, 504).
• Liste uçlarında sayfalama (pagination) ve filtre zorunludur; "tüm öğrenciler" döndüren uç bir olay bekliyordur.
• Hata cevabı tutarlı bir JSON şemasında olmalı. Versiyonlama (/v1/) geriye dönük uyumluluğu korur.
• 401 = kimlik doğrulanmadı; 403 = kimlik var ama yetki yok.`,
  example: 'OBİS mobil uygulaması: GET /v1/students/me/grades?term=2026-fall. Aynı API web arayüzünü de besler. Kullanıcı yalnızca kendi notlarını görebilmelidir; "me" kaynağı veya sunucu tarafı yetki kontrolü ile başka öğrenci ID\'si denenerek veri okunması (IDOR) engellenir.',
  diagram: null,
  code: { lang: 'js', caption: 'Minimal Express ucu: doğrulama, yetki, sayfalama', text: `app.get('/v1/students/:id/grades', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  // Yetki: öğrenci sadece kendi notunu görebilir (IDOR önlemi)
  if (req.user.role === 'student' && req.user.studentId !== id) {
    return res.status(403).json({ error: 'forbidden' });
  }
  const limit = Math.min(Number(req.query.limit) || 20, 100); // üst sınır!
  const offset = Number(req.query.offset) || 0;
  const { rows } = await db.query(
    'SELECT course_code, grade FROM grades WHERE student_id = $1 ORDER BY term DESC LIMIT $2 OFFSET $3',
    [id, limit, offset]   // parametreli sorgu -> SQL injection yok
  );
  res.status(200).json({ data: rows, limit, offset });
});` },
  why: 'Üniversitenin mobil uygulaması, web arayüzü ve entegrasyonları hep API üzerinden konuşur. API tasarım kalitesi hem güvenlik hem performans hem bakım maliyetini belirler.',
  question: 'PUT ile PATCH arasındaki fark nedir? İdempotent ne demektir?',
  answer: 'PUT kaynağı tamamen değiştirir, PATCH yalnızca gönderilen alanları günceller. İdempotent, aynı isteği birçok kez göndermenin sonucun tek sefer göndermekle aynı olmasıdır; GET, PUT, DELETE idempotenttir, POST değildir. Bu, ağ hatasında istemcinin güvenle tekrar denemesi için önemlidir; POST için tekrar denemede çift kayıt olmaması adına idempotency key kullanılır. Örneğin ders kaydı isteği zaman aşımına uğrarsa tekrar gönderildiğinde öğrenciye iki kez kayıt açılmamalıdır.',
  pitfalls: ['Her hatada 200 dönüp hatayı body\'de saklamak.', '401 ile 403\'ü karıştırmak.', 'Sayfalamasız liste uçları.', 'Sadece kimlik doğrulamayı kontrol edip kaynak sahipliğini kontrol etmemek (IDOR).', 'REST\'i "JSON dönen HTTP" ile eş tutmak.'],
  related: ['httpmethods', 'statuscodes', 'jwt', 'apiversion', 'ratelimit'],
  quiz: [
    { q: 'Aşağıdaki methodlardan hangisi idempotent DEĞİLDİR?', o: ['GET', 'PUT', 'DELETE', 'POST'], a: 3, e: 'POST tekrarında yeni kaynak oluşabilir.' },
    { q: 'Kimliği doğrulanmış ama yetkisi olmayan kullanıcıya hangi status dönülür?', o: ['401', '403', '404', '500'], a: 1, e: '401 kimlik yok/geçersiz, 403 yetki yok.' },
    { q: 'Başarıyla yeni kaynak oluşturulduğunda uygun status code hangisidir?', o: ['200', '201', '204', '302'], a: 1, e: '201 Created (+ Location header).' },
    { q: 'REST\'te "stateless" neyi ifade eder?', o: ['Sunucuda veritabanı yoktur', 'Her istek, işlenmesi için gereken tüm bilgiyi taşır; sunucu istemci oturum durumunu tutmaz', 'Cevap hiç cache\'lenmez', 'Sadece GET kullanılır'], a: 1, e: 'Bu sayede yatay ölçekleme kolaylaşır.' },
    { q: 'GET /students?limit=1000000 isteği için en doğru savunma hangisidir?', o: ['Hiçbir şey yapma', 'Maksimum limit uygulayıp sayfalama zorunlu kılmak', 'Sunucuyu yeniden başlatmak', 'POST kullanmak'], a: 1, e: 'Sınırsız liste hem DB\'yi hem belleği çökertebilir.' }
  ]
},

jwt: {
  module: 'm2', level: 2, title: 'JWT & Session Yönetimi', en: 'JSON Web Token & Session Management',
  purpose: 'Kimliği doğrulanmış kullanıcının sonraki isteklerde kim olduğunu güvenli biçimde taşımayı sağlar.',
  simple: 'Konsere girerken bileğine bant takarlar. Her seferinde kimlik göstermezsin, bant yeter. JWT dijital bantlardan biridir: üzerinde kim olduğun, ne zamana kadar geçerli olduğu yazar ve sahte yapılamasın diye mühürlüdür.',
  technical: `İki ana yaklaşım:
1) Server-side session: Sunucu oturumu (Redis/DB) saklar, istemciye rastgele session ID'yi cookie ile verir. Avantaj: anında iptal (logout/ban). Dezavantaj: ortak depo gerekir.
2) JWT (stateless): header.payload.signature (base64url). İmza sayesinde sunucu depoya bakmadan doğrular.
• JWT imzalıdır, ŞİFRELİ DEĞİLDİR: payload herkes tarafından okunabilir; hassas veri koyma.
• Standart claim'ler: sub, iss, aud, exp, iat. Doğrulamada imza + exp + iss/aud kontrol edilmeli; "alg: none" ve algoritma karıştırma saldırılarına karşı izin verilen algoritmayı sabitle.
• HS256 (ortak gizli anahtar) vs RS256/ES256 (özel anahtarla imza, açık anahtarla doğrulama; çok servisli yapıda tercih edilir).
• Kısa ömürlü access token (5–15 dk) + uzun ömürlü refresh token deseni. Refresh token döndürülmeli (rotation) ve iptal edilebilir olmalı.
• JWT'nin zayıf yanı: süresi dolmadan iptal etmek zor (blocklist ya da kısa exp gerekir).
• Cookie bayrakları: HttpOnly (JS okuyamaz), Secure (yalnızca HTTPS), SameSite (CSRF azaltır). Token'ı localStorage'a koymak XSS durumunda çalınmasına açıktır.`,
  example: 'SSO\'lu üniversite portalında öğrenci giriş yapınca merkezi kimlik sağlayıcı (IdP) token üretir; OBİS, LMS ve mobil uygulama bu token\'ı doğrular. Öğrenci mezun olduğunda hesabın hemen kapanması gerekiyorsa sadece uzun ömürlü JWT yeterli olmaz; iptal mekanizması gerekir.',
  diagram: null,
  code: { lang: 'js', caption: 'JWT doğrulamada kritik kontroller (jsonwebtoken)', text: `const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  try {
    req.user = jwt.verify(token, PUBLIC_KEY, {
      algorithms: ['RS256'],       // algoritmayı sabitle (alg:none / karıştırma saldırısı)
      issuer: 'https://sso.example.edu.tr',
      audience: 'obis-api',        // başka servis için üretilen token kabul edilmez
    });                             // exp otomatik kontrol edilir
    next();
  } catch (e) {
    res.status(401).json({ error: 'invalid_token' });
  }
}` },
  why: 'Kimlik doğrulama ve oturum yönetimi, kurumsal uygulamaların güvenlik temelidir; SSO ve mobil entegrasyon konuşulurken kaçınılmaz olarak gelir.',
  question: 'JWT ile server-side session arasındaki farklar nelerdir? Hangisini ne zaman seçersin?',
  answer: 'Session\'da durum sunucuda tutulur, istemci sadece rastgele bir ID taşır; iptal etmek kolaydır ama paylaşılan bir depo (Redis) gerekir. JWT\'de durum imzalı token\'ın içindedir, sunucu depoya bakmadan doğrular; çok servisli ve mobil senaryolarda ölçeklemeyi kolaylaştırır ama süresi dolmadan iptal etmek zordur. JWT şifreli değil imzalıdır, bu yüzden hassas veri taşımaz. Tek bir web uygulaması ve anında iptal gereksinimi varsa session\'ı; birden çok servis/mobil istemci varsa kısa ömürlü JWT + refresh token\'ı tercih ederim.',
  pitfalls: ['"JWT şifreler" demek.', 'Süresiz (exp\'siz) veya çok uzun ömürlü token.', 'İmzayı doğrularken algoritmayı sabitlememek.', 'Token\'ı localStorage\'da tutup XSS riskini görmemek.', 'Çıkış (logout) yapınca JWT\'nin otomatik geçersiz olacağını sanmak.'],
  related: ['authn', 'authz', 'cookies', 'oauth', 'sso', 'csrf'],
  quiz: [
    { q: 'JWT payload\'ı hakkında doğru ifade hangisidir?', o: ['Şifrelenmiştir, kimse okuyamaz', 'Base64url kodludur; imzalıdır ama herkes okuyabilir', 'Sadece sunucu okuyabilir', 'Her zaman 1 saat geçerlidir'], a: 1, e: 'İmza bütünlük sağlar, gizlilik sağlamaz.' },
    { q: 'Kullanıcıyı anında oturumdan atmak (revocation) en kolay hangi modelde?', o: ['Süresiz JWT', 'Server-side session', 'Hiçbirinde mümkün değil', 'Sadece cookie olmayan JWT'], a: 1, e: 'Sunucu depodan oturumu silince oturum biter.' },
    { q: 'HttpOnly cookie bayrağı neyi engeller?', o: ['CSRF\'in tamamını', 'JavaScript\'in cookie\'yi okumasını', 'HTTP kullanımını', 'Cookie süresini'], a: 1, e: 'XSS ile cookie çalınmasını zorlaştırır.' },
    { q: 'JWT doğrularken hangisi atlanmamalıdır?', o: ['İmza, exp, iss/aud ve izinli algoritma', 'Sadece token uzunluğu', 'Sadece exp', 'Kullanıcı adı'], a: 0, e: 'Hepsi birlikte kontrol edilmelidir.' },
    { q: 'Access token kısa ömürlü, refresh token uzun ömürlü olmasının amacı?', o: ['Performans', 'Çalınan access token\'ın hasar penceresini daraltmak', 'Şifreleme', 'Token boyutunu küçültmek'], a: 1, e: 'Refresh token ayrıca korunur ve iptal edilebilir.' }
  ]
},

indexing: {
  module: 'm3', level: 2, title: 'Indexing & Query Optimization', en: 'Database Indexing (B-Tree) & Query Optimization',
  purpose: 'Veritabanının tüm tabloyu taramadan ilgili satırlara hızlıca ulaşmasını sağlar.',
  simple: 'Kalın bir kitabın arkasındaki dizin gibi: "Subnetting" kelimesini bulmak için 600 sayfayı tek tek çevirmezsin, dizinden sayfa numarasına gidersin. Veritabanı indeksi de aynıdır; ama dizin kitabı kalınlaştırır, yazma işlemi yavaşlar.',
  technical: `PostgreSQL ve MySQL (InnoDB) varsayılan indeksi B-Tree'dir: dengeli ağaç yapısı; eşitlik, aralık (BETWEEN, <, >) ve ORDER BY'ı destekler. Arama O(log n)'dir.
• Seq Scan (tüm tablo) vs Index Scan vs Index Only Scan: Küçük tablolarda veya çok satır seçen sorgularda planlayıcı bilerek Seq Scan seçebilir.
• Composite index (a, b, c): leftmost prefix kuralı; (student_id, term) indeksi student_id tek başına filtresinde ve student_id+term'de çalışır, sadece term filtresinde verimli değildir.
• Sorguyu "sargable" tut: WHERE lower(email)=... veya WHERE term::text=... kolon üzerinde fonksiyon indeksi kullanmayı engeller (expression index ile çözülür). LIKE '%abc' baştan joker indeksi kullanamaz.
• Selectivity: Az sayıda farklı değeri olan kolonlar (ör. cinsiyet) tek başına zayıf indekstir.
• Maliyet: her INSERT/UPDATE/DELETE indeksleri de günceller; depolama artar. Gereksiz indeks açma.
• EXPLAIN planı gösterir; EXPLAIN ANALYZE sorguyu GERÇEKTEN çalıştırır ve gerçek süre/satır sayısı verir (UPDATE/DELETE'te dikkat: veriyi değiştirir, transaction + ROLLBACK ile dene).
• Diğer optimizasyon: SELECT * yerine gereken kolonlar, sayfalamada büyük OFFSET yerine keyset pagination, istatistikleri güncel tutma (ANALYZE), N+1'den kaçınma.`,
  example: 'Not açıklama günü: "SELECT ... FROM enrollments WHERE student_id = ? AND term = ?" sorgusu saniyede binlerce kez çalışır. 5 milyon satırlık tabloda indeks yoksa her sorgu tüm tabloyu tarar, CPU %100 olur. (student_id, term) composite indeksi sorguyu milisaniyelere indirir.',
  diagram: null,
  code: { lang: 'sql', caption: 'PostgreSQL: yavaş sorguyu bul, indeksle, doğrula', text: `-- 1) Planı gerçek çalıştırma ile gör
EXPLAIN (ANALYZE, BUFFERS)
SELECT course_code, grade
FROM enrollments
WHERE student_id = 20240142 AND term = '2026-fall';
-- Seq Scan on enrollments ... rows removed by filter: 4999990  (kötü işaret)

-- 2) Composite index (üretimde kilitlemeden)
CREATE INDEX CONCURRENTLY idx_enroll_student_term
  ON enrollments (student_id, term);

-- 3) Tekrar ölç
EXPLAIN (ANALYZE, BUFFERS) SELECT ...;
-- Index Scan using idx_enroll_student_term ... Execution Time: 0.05 ms

-- Sargable olmayan örnek ve çözümü
-- YAVAŞ:  WHERE lower(email) = 'a@x.edu.tr'
CREATE INDEX idx_students_email_lower ON students (lower(email));

-- Büyük OFFSET yerine keyset pagination
SELECT * FROM students WHERE id > 100000 ORDER BY id LIMIT 50;

-- En yavaş sorgular (pg_stat_statements eklentisi açıksa)
SELECT query, calls, mean_exec_time FROM pg_stat_statements ORDER BY mean_exec_time DESC LIMIT 10;` },
  why: 'Yüksek hacimli öğrenci sistemlerinde performans sorunlarının büyük kısmı veritabanındadır. Yavaş sorguyu bulup nedenini açıklayabilmek, en değerli junior yetkinliklerinden biridir.',
  question: 'Bir sorgu yavaş çalışıyor. Nasıl analiz edersin ve çözüm olarak her zaman indeks mi eklersin?',
  answer: 'Önce yavaş sorguyu tespit ederim (slow query log veya pg_stat_statements). Sonra EXPLAIN ANALYZE ile planı incelerim: Seq Scan mı, satır tahmini ile gerçek arasında fark var mı, sort ya da join yöntemi pahalı mı. Filtre ve join kolonlarına uygun, selectivity\'si yüksek bir (gerekirse composite) indeks eklerim ve tekrar ölçerim. Her zaman indeks eklemem: yazma maliyeti artar, küçük tablolarda faydası olmaz, sorgu sargable değilse indeks kullanılmaz. Bazen çözüm sorguyu yeniden yazmak, SELECT *\'ten kaçınmak, sayfalama ya da cache kullanmaktır.',
  pitfalls: ['Her kolona indeks açmak.', 'Composite indekste kolon sırasını (leftmost prefix) ve selectivity\'yi düşünmemek.', 'Kolon üzerinde fonksiyon kullanıp indeksi devre dışı bırakmak.', 'Ölçmeden "indeks ekledim, hızlandı" demek.', 'EXPLAIN ANALYZE\'ı yazma sorgularında canlıda dikkatsiz çalıştırmak.'],
  related: ['btree', 'explain', 'nplus1', 'caching', 'normalization'],
  quiz: [
    { q: 'EXPLAIN ile EXPLAIN ANALYZE farkı nedir?', o: ['Fark yok', 'ANALYZE sorguyu gerçekten çalıştırıp gerçek süreyi ölçer', 'EXPLAIN daha doğrudur', 'ANALYZE sadece indeks oluşturur'], a: 1, e: 'EXPLAIN tahmini plandır; ANALYZE gerçek çalıştırma istatistiği verir.' },
    { q: '(student_id, term) indeksi hangi filtrede VERİMLİ KULLANILMAZ?', o: ['WHERE student_id = 5', 'WHERE student_id = 5 AND term = \'X\'', 'WHERE term = \'X\' (tek başına)', 'WHERE student_id = 5 ORDER BY term'], a: 2, e: 'Leftmost prefix: ilk kolon filtrede yoksa indeks genelde verimli değildir.' },
    { q: 'WHERE lower(email) = \'a@x.edu.tr\' sorgusu email üzerindeki normal indeksi neden kullanamaz?', o: ['Email unique değildir', 'Kolon üzerinde fonksiyon uygulandığı için (sargable değil)', 'İndeksler string desteklemez', 'lower() yavaştır'], a: 1, e: 'Çözüm: expression index (lower(email)).' },
    { q: 'İndekslerin dezavantajı hangisidir?', o: ['Okumayı yavaşlatır', 'Yazma maliyetini ve depolamayı artırır', 'Veriyi bozar', 'JOIN\'i engeller'], a: 1, e: 'Her yazma indeksleri de günceller.' },
    { q: 'Büyük bir tabloda sayfalama için OFFSET 1000000 yerine ne tercih edilir?', o: ['LIMIT\'i artırmak', 'Keyset pagination (WHERE id > son_id)', 'SELECT *', 'DISTINCT'], a: 1, e: 'OFFSET atlanan satırları da okur; keyset doğrudan indeksle konumlanır.' }
  ]
},

nplus1: {
  module: 'm3', level: 2, title: 'N+1 Query Problem', en: 'N+1 Query Problem',
  purpose: 'Bir listeyi 1 sorguyla çekip her eleman için ayrı bir sorgu atmak yüzünden oluşan sorgu patlamasını tanımlar.',
  simple: 'Markette 20 ürünlük liste için tek tek eve dönüp "şunu da al" demek yerine hepsini tek seferde yazmak gibi. N+1\'de uygulama 1 kez "liste ver" der, sonra listedeki 100 öğrenci için 100 kez "bunun dersleri neydi?" diye sorar. Toplam 101 sorgu.',
  technical: `ORM'lerde lazy loading yüzünden çok görülür: students listesi çekilir, sonra döngüde student.courses erişimi her öğrenci için ayrı SELECT üretir.
• Maliyet sadece sorgu sayısı değil: her sorgu ağ gidiş-dönüşü, bağlantı havuzundan bağlantı alma ve parse maliyeti taşır. Havuz tükenir, gecikme sorgu sayısıyla doğrusal artar.
• Çözümler: JOIN ile tek sorgu; IN (...) ile toplu sorgu (batching) + bellekte eşleme; ORM eager loading (include/prefetch_related/joinedload); DataLoader (GraphQL).
• Tespit: sorgu logu/APM'de aynı sorgunun yüzlerce kez tekrarı; istek başına sorgu sayısı metriği; geliştirme ortamında sorgu sayacı.
• JOIN her zaman çözüm değildir: 1-N ilişkide satırlar çoğalır (cartesian etkisi); iki ayrı toplu sorgu bazen daha verimlidir.`,
  example: '"Öğrenci listesi + her öğrencinin danışman adı" sayfası 500 öğrenci için 501 sorgu atıyor. Normal günde fark edilmiyor; sınav dönemi trafikte DB bağlantı havuzu doluyor ve sayfa zaman aşımına düşüyor.',
  diagram: null,
  code: { lang: 'js', caption: 'N+1 ve çözümü', text: `// KÖTÜ: 1 + N sorgu
const students = await db.query('SELECT id, name, advisor_id FROM students LIMIT 500');
for (const s of students.rows) {
  const a = await db.query('SELECT name FROM advisors WHERE id = $1', [s.advisor_id]); // 500 kez!
  s.advisor = a.rows[0].name;
}

// İYİ (1): tek JOIN
// SELECT s.id, s.name, a.name AS advisor
// FROM students s JOIN advisors a ON a.id = s.advisor_id LIMIT 500;

// İYİ (2): toplu sorgu (2 sorgu)
const ids = [...new Set(students.rows.map(s => s.advisor_id))];
const advisors = await db.query('SELECT id, name FROM advisors WHERE id = ANY($1)', [ids]);
const byId = new Map(advisors.rows.map(a => [a.id, a.name]));
students.rows.forEach(s => (s.advisor = byId.get(s.advisor_id)));` },
  why: 'ORM kullanan her junior geliştirici bu hatayı yapar. Tespit etmek ve çözmek, hem DB hem uygulama katmanını anlama göstergesidir.',
  question: 'N+1 sorgu problemi nedir, nasıl tespit eder ve çözersin?',
  answer: 'Bir liste için 1 sorgu atıp her eleman için ilişkili veriyi ayrı sorguyla çekmektir; 100 kayıt için 101 sorgu olur. Ağ gidiş-dönüşleri ve bağlantı havuzu yüzünden yük arttıkça yanıt süresi ciddi bozulur. Tespit için sorgu loguna veya APM\'e bakarım; aynı sorgunun istek başına çok kez tekrarlandığını görürüm. Çözüm JOIN, IN ile toplu sorgu veya ORM\'in eager loading özelliğidir. 1-N ilişkilerde JOIN satırları çoğaltabileceği için bazen iki toplu sorgu daha uygundur.',
  pitfalls: ['Sorunu "ORM kötü" diye geçiştirmek; sorun kullanım şeklidir.', 'Küçük veriyle test edip canlıda fark etmek.', 'Çözüm olarak sadece cache koymak (kök neden kalır).', 'Her ilişkide körlemesine eager loading yapıp gereksiz veri çekmek.'],
  related: ['connpool', 'indexing', 'graphql', 'profiling', 'bottleneck'],
  quiz: [
    { q: '200 öğrenciyi listeleyip her biri için ayrı sorgu atan kod kaç sorgu üretir?', o: ['1', '2', '200', '201'], a: 3, e: '1 liste sorgusu + 200 ilişki sorgusu.' },
    { q: 'N+1\'i tespit etmenin pratik yolu hangisidir?', o: ['CPU rengine bakmak', 'Sorgu logunda aynı sorgunun istek başına tekrarını görmek', 'DNS TTL\'e bakmak', 'Sunucuyu yeniden başlatmak'], a: 1, e: 'APM/sorgu sayacı bunu gösterir.' },
    { q: 'Hangisi N+1 için geçerli bir çözüm DEĞİLDİR?', o: ['JOIN', 'IN ile toplu sorgu', 'Eager loading', 'Sorgu sayısını artırmak için döngüyü büyütmek'], a: 3, e: 'Amaç sorgu sayısını azaltmak.' },
    { q: 'N+1 en çok hangi kaynağı tüketir/tüketmeye yol açar?', o: ['Disk alanı', 'DB bağlantı havuzu ve ağ gidiş-dönüşleri', 'DNS cache', 'TLS sertifikası'], a: 1, e: 'Her sorgu havuzdan bağlantı ve gidiş-dönüş ister.' },
    { q: '1-N ilişkide JOIN kullanırken dikkat edilecek şey?', o: ['Satırların çoğalması', 'Hiçbir risk yok', 'JOIN indeks gerektirmez', 'NULL olamaz'], a: 0, e: 'Üst satır her alt satır için tekrarlanır.' }
  ]
},

acid: {
  module: 'm3', level: 3, title: 'Transactions & ACID', en: 'Transactions, ACID & Isolation Levels',
  purpose: 'Birden fazla veritabanı işleminin ya tamamen ya hiç gerçekleşmesini ve eşzamanlı işlemlerin birbirini bozmamasını garanti eder.',
  simple: 'ATM\'de para çekmek: hesaptan düşme ve para verme birlikte olmalı. Para düşüp makine para vermezse sorun. Transaction, işlemleri "ya hepsi ya hiçbiri" paketine koyar.',
  technical: `ACID:
• Atomicity: işlem bütünüyle uygulanır ya da tamamen geri alınır.
• Consistency: işlem veritabanını bir geçerli durumdan diğerine taşır (constraint'ler korunur).
• Isolation: eşzamanlı işlemler birbirinin ara durumunu görmez (derecesi isolation level ile belirlenir).
• Durability: commit edilen veri çökme sonrası kaybolmaz (WAL/redo log).
Isolation anomalileri: dirty read, non-repeatable read, phantom read. Seviyeler: Read Uncommitted, Read Committed (PostgreSQL varsayılanı), Repeatable Read (MySQL InnoDB varsayılanı), Serializable. Yüksek izolasyon = daha az anomali ama daha çok çakışma/yeniden deneme. (Detaylar motora göre farklılık gösterir; PostgreSQL'de Read Uncommitted Read Committed gibi davranır.)
• Kilitler: satır kilidi (SELECT ... FOR UPDATE), deadlock = iki işlemin birbirini beklemesi; motor birini iptal eder, uygulama tekrar denemelidir. Kilitleri hep aynı sırada al, transaction'ı kısa tut.
• Race condition örneği: "kontenjan var mı? kontrol et sonra kaydet" iki adımda yapılırsa iki kişi aynı son yeri alabilir.`,
  example: 'Ders seçim açılışında 30 kontenjanlı derse binlerce öğrenci aynı anda basar. Kontrol ve düşüş tek atomik ifadede yapılmazsa 31. öğrenci de kaydolur (overbooking).',
  diagram: null,
  code: { lang: 'sql', caption: 'Kontenjan yarışını doğru çözmek (PostgreSQL)', text: `-- YANLIŞ (race condition): iki adım arasında başka işlem araya girebilir
-- SELECT quota_left FROM courses WHERE id = 7;   -- 1 görür (ikisi de)
-- UPDATE courses SET quota_left = quota_left - 1 WHERE id = 7;

-- DOĞRU 1: koşullu atomik UPDATE
BEGIN;
UPDATE courses SET quota_left = quota_left - 1
 WHERE id = 7 AND quota_left > 0;          -- etkilenen satır 0 ise kontenjan dolu
-- rowcount = 1 ise:
INSERT INTO enrollments (student_id, course_id) VALUES (20240142, 7)
  ON CONFLICT (student_id, course_id) DO NOTHING;   -- aynı öğrenci iki kez kayıt olamaz (UNIQUE)
COMMIT;

-- DOĞRU 2: satır kilidi
BEGIN;
SELECT quota_left FROM courses WHERE id = 7 FOR UPDATE;   -- diğerleri bekler
-- kontrol et, güncelle
COMMIT;` },
  why: 'Veri tutarlılığı, öğrenci kayıt/not sistemlerinde yanlışa tahammül edilmeyen konudur. Eşzamanlılık hataları test ortamında görünmez, canlıda yük altında çıkar.',
  question: 'ACID nedir? Ders kayıt sisteminde kontenjan aşımı (overbooking) nasıl önlenir?',
  answer: 'ACID: atomicity, consistency, isolation, durability. Kayıt senaryosunda "kontenjan kontrolü + düşüş + kayıt oluşturma" tek transaction olmalı. Kontrol ve güncellemeyi ayrı sorgularla yaparsam race condition oluşur. Bunu koşullu atomik UPDATE (WHERE quota_left > 0), ya da SELECT FOR UPDATE ile satır kilidi alarak çözerim; öğrenci-ders çifti için UNIQUE constraint ile mükerrer kaydı da veritabanı seviyesinde engellerim. Yoğun anlarda deadlock ve yeniden deneme ihtimaline karşı transaction\'ı kısa tutarım ve kuyruk mekanizması da değerlendiririm.',
  pitfalls: ['Kontrolü uygulama kodunda yapıp DB kısıtıyla desteklememek.', 'Uzun transaction açık bırakmak (kilitler, şişme).', 'Deadlock\'ta hatayı kullanıcıya yansıtıp tekrar denememek.', 'Isolation level\'ı ezberlemek ama anomaliyi örnekle anlatamamak.', 'Tüm motorlarda aynı isolation davranışı olduğunu varsaymak.'],
  related: ['isolation', 'deadlock', 'connpool', 'courseselect', 'normalization'],
  quiz: [
    { q: 'ACID\'deki "A" neyi garanti eder?', o: ['İşlemin ya tamamen ya hiç uygulanmasını', 'Hızı', 'Yedeklemeyi', 'Yetkilendirmeyi'], a: 0, e: 'Atomicity: ya hepsi ya hiçbiri.' },
    { q: 'Commit edilen verinin sistem çökse bile kaybolmaması hangi özelliktir?', o: ['Atomicity', 'Consistency', 'Isolation', 'Durability'], a: 3, e: 'WAL/redo log ile sağlanır.' },
    { q: 'İki işlemin birbirinin tuttuğu kilidi beklemesine ne denir?', o: ['Race condition', 'Deadlock', 'Cache miss', 'Phantom read'], a: 1, e: 'Motor birini iptal eder.' },
    { q: '"Kontenjan >0 mı bak, sonra azalt" iki ayrı adımda yapılırsa hangi sorun çıkar?', o: ['Syntax hatası', 'Race condition ile overbooking', 'İndeks kaybı', 'DNS hatası'], a: 1, e: 'İki işlem aynı anda "1 kaldı" görebilir.' },
    { q: 'Aynı öğrencinin aynı derse iki kez kaydolmasını EN GÜVENİLİR şekilde engelleyen yöntem?', o: ['Arayüzde butonu gizlemek', 'Uygulama kodunda if kontrolü', 'DB\'de UNIQUE (student_id, course_id)', 'Log tutmak'], a: 2, e: 'Son savunma hattı veritabanı kısıtıdır.' }
  ]
},

caching: {
  module: 'm4', level: 2, title: 'Caching, Redis & Cache Invalidation', en: 'Caching, Redis, TTL & Cache Invalidation',
  purpose: 'Sık okunan ve pahalı hesaplanan veriyi hızlı bir katmanda (genelde bellekte) tutarak gecikmeyi ve veritabanı yükünü azaltır.',
  simple: 'Sık kullandığın kitapları rafa değil masanın üstüne koyarsın. Her seferinde kütüphaneye (veritabanı) gitmezsin. Ama masadaki kitap eski basımsa yanlış bilgi okursun; asıl zorluk masadaki kopyayı ne zaman yenileyeceğindir.',
  technical: `• Cache-aside (lazy loading): uygulama önce cache'e bakar; miss'te DB'den okuyup cache'e yazar. En yaygın desen.
• Redis: bellekte çalışan key-value veri yapıları sunucusu (string, hash, list, set, sorted set...), TTL desteği, opsiyonel kalıcılık (RDB/AOF). Tek iş parçacıklı komut işleme modeli; atomik komutlar (INCR) sayaç/rate limit için idealdir.
• TTL: cache girdisinin ömrü. Tutarlılık ile performans arasında takas.
• Cache invalidation: veri değiştiğinde eski girdiyi geçersiz kılmak. Yaklaşımlar: TTL bırakmak, yazma sırasında silmek/güncellemek (write-through / invalidate-on-write), olay tabanlı geçersiz kılma.
• Tipik hatalar: Cache stampede (aynı anda popüler anahtar düşer, binlerce istek DB'ye gider → kilit/tek uçuş (single-flight), TTL'e jitter, erken yenileme), cache penetration (olmayan anahtar sürekli sorulur → negatif cache), eski veri (stale).
• Neyi cache'leme: kullanıcıya özel hassas veriyi anahtara kullanıcı kimliği koymadan paylaşılan cache'te tutmak veri sızıntısına yol açar.
• Redis tek başına bir "kaynak veritabanı" değildir; bellek sınırı ve eviction politikasını (ör. allkeys-lru) bil.`,
  example: 'Not açıklama günü "dönem ders listesi" ve "duyurular" herkes için aynıdır; 5 dakikalık TTL ile cache\'lenir ve DB yükü dramatik düşer. Öğrencinin kişisel notu ise anahtar `grades:{studentId}:{term}` ile cache\'lenir; not güncellenince bu anahtar silinir, yoksa öğrenci eski notu görür.',
  diagram: null,
  code: { lang: 'js', caption: 'Cache-aside + invalidate-on-write (ioredis)', text: `async function getGrades(studentId, term) {
  const key = \`grades:\${studentId}:\${term}\`;
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);                 // HIT

  const { rows } = await db.query(
    'SELECT course_code, grade FROM grades WHERE student_id=$1 AND term=$2', [studentId, term]);
  const ttl = 300 + Math.floor(Math.random() * 60);      // jitter: aynı anda süre dolmasın
  await redis.set(key, JSON.stringify(rows), 'EX', ttl);  // MISS -> doldur
  return rows;
}

async function updateGrade(studentId, term, courseCode, grade) {
  await db.query('UPDATE grades SET grade=$1 WHERE student_id=$2 AND term=$3 AND course_code=$4',
                 [grade, studentId, term, courseCode]);
  await redis.del(\`grades:\${studentId}:\${term}\`);       // önce DB, sonra cache'i geçersiz kıl
}

// redis-cli
// SET key value EX 300   |  TTL key   |  INCR rate:ip:1.2.3.4  |  EXPIRE rate:ip:1.2.3.4 60` },
  why: 'Yoğun trafikte DB\'yi korumanın en yaygın yolu cache\'tir; ama yanlış kullanıldığında eski veri ve sızıntı üretir. Mülakatta "cache invalidation neden zor?" klasik sorudur.',
  question: 'Redis cache kullanıyoruz ama kullanıcılar eski veriyi görüyor. Nasıl analiz eder ve çözersin?',
  answer: 'Önce eski verinin kaynağını ayırırım: tarayıcı/CDN cache\'i mi, uygulama içi cache mi, Redis mi? Redis\'teyse anahtarın TTL\'ine ve veri değişince geçersiz kılınıp kılınmadığına bakarım. Yazma yolunda DB güncellendikten sonra ilgili anahtar silinmiyorsa kök neden budur; çözüm invalidate-on-write ve makul TTL\'dir. Ayrıca yarış durumunu (okuma eski veriyi tam silme anında cache\'e geri yazması) ve replica gecikmesini kontrol ederim. Kısa vadede ilgili anahtarları manuel silerim, kalıcı çözüm olarak tutarlılık gereksinimine göre TTL ve invalidation stratejisini belirlerim.',
  pitfalls: ['"Cache her şeyi hızlandırır" demek; tutarlılık maliyetini söylememek.', 'TTL\'siz anahtarlar (bellek şişmesi + sonsuz eski veri).', 'Kullanıcıya özel veriyi paylaşılan anahtarda tutmak.', 'Stampede ve penetration\'ı hiç düşünmemek.', 'Redis\'i tek gerçek veri kaynağı yapmak.'],
  related: ['redis', 'cacheinval', 'ttl', 'cdn', 'loadbalancing', 'scalability'],
  quiz: [
    { q: 'Cache-aside deseninde miss olduğunda ne olur?', o: ['Hata döner', 'Uygulama DB\'den okur ve cache\'e yazar', 'Cache DB\'yi siler', 'İstek reddedilir'], a: 1, e: 'Lazy loading.' },
    { q: 'Cache stampede nedir?', o: ['Redis\'in çökmesi', 'Popüler bir anahtar düşünce çok sayıda isteğin aynı anda DB\'ye gitmesi', 'TTL\'in negatif olması', 'Anahtar adı çakışması'], a: 1, e: 'Çözüm: kilit/single-flight, jitter, erken yenileme.' },
    { q: 'Veri güncellendi ama kullanıcı eski değeri görüyor. En olası kök neden?', o: ['İlgili cache anahtarı güncellemede geçersiz kılınmadı ve TTL bitmedi', 'DNS hatası', 'TLS sertifikası', 'CPU yüksek'], a: 0, e: 'Invalidation eksikliği.' },
    { q: 'Kişiye özel notları paylaşılan bir cache anahtarında tutmak neye yol açar?', o: ['Hız kaybı', 'Başka kullanıcının veriyi görmesi (veri sızıntısı)', 'DNS sorunu', 'Hiçbir şey'], a: 1, e: 'Anahtar kullanıcıya özel olmalıdır.' },
    { q: 'Redis\'te saniyede çok sayıda atomik sayaç artırmak (rate limit) için uygun komut?', o: ['KEYS *', 'INCR', 'FLUSHALL', 'MONITOR'], a: 1, e: 'INCR atomiktir; EXPIRE ile pencere verilir.' }
  ]
},

loadbalancing: {
  module: 'm4', level: 2, title: 'Load Balancing & Scaling', en: 'Load Balancing, Horizontal vs Vertical Scaling',
  purpose: 'Gelen trafiği birden çok sunucuya dağıtarak kapasiteyi artırır ve tek sunucu arızasında hizmeti sürdürür.',
  simple: 'Bankada tek gişe yerine 5 gişe açıp kapıda bir görevlinin müşterileri boş gişeye yönlendirmesi. Bir gişe arızalansa diğerleri çalışır. Yönlendiren görevli load balancer\'dır.',
  technical: `• Vertical scaling (scale up): tek makineyi büyütmek (CPU/RAM). Basit, ama bir tavanı ve tek arıza noktası vardır.
• Horizontal scaling (scale out): makine sayısını artırmak. Uygulamanın stateless olması gerekir (oturum Redis'te, dosya paylaşımlı depoda).
• Layer 4 LB: TCP/UDP seviyesinde (IP:port) dağıtır, hızlıdır. Layer 7 LB: HTTP içeriğine bakar (path, header, cookie), TLS termination, içerik bazlı yönlendirme yapar.
• Algoritmalar: round robin, weighted, least connections, IP hash (aynı istemci aynı sunucuya).
• Health check: LB bozuk sunucuyu havuzdan çıkarır. Derin health check bağımlılıkları (DB) da doğrular, ama DB sorunu yüzünden tüm sunucuları havuzdan çıkarma riskine dikkat.
• Sticky session ölçeklemeyi ve eşit dağılımı bozar; mümkünse stateless tasarla.
• LB'nin kendisi de SPOF olabilir: aktif/pasif çift (ör. VRRP/keepalived), bulut LB'leri bunu yönetir.
• Ölçekleme yalnızca uygulama katmanını çözer; darboğaz veritabanındaysa daha fazla uygulama sunucusu durumu kötüleştirebilir (daha çok bağlantı).`,
  example: 'Not açıklama sabahı 10.000 öğrenci aynı anda girer. Tek sunucu yerine 4 uygulama sunucusu LB arkasında çalışır; biri çökerse health check onu çıkarır, kullanıcılar kesinti görmez. Ancak 4 sunucu da aynı DB\'ye bağlandığı için bağlantı havuzu ve DB kapasitesi planlanmalıdır.',
  diagram: { title: 'Load balancer arkasında yatay ölçekleme', actors: ['Öğrenciler', 'Load Balancer', 'App 1', 'App 2', 'Redis / DB'], msgs: [
    [0, 1, '1. HTTPS istekleri'], [1, 2, '2. Sağlıklıysa → App 1'], [1, 3, '3. Sıradaki → App 2'],
    [2, 4, '4. Oturum/cache + sorgu'], [3, 4, '5. Oturum/cache + sorgu'],
    [1, 2, '6. Health check (/healthz)'] ] },
  code: { lang: 'nginx', caption: 'Nginx ile basit L7 load balancing + pasif health check', text: `upstream obis_app {
    least_conn;                                   # en az bağlantılı sunucuya
    server 10.20.1.11:3000 max_fails=3 fail_timeout=15s;
    server 10.20.1.12:3000 max_fails=3 fail_timeout=15s;
    server 10.20.1.13:3000 backup;                # yedek
    keepalive 32;
}
server {
    listen 443 ssl http2;
    server_name obis.example.edu.tr;
    ssl_certificate     /etc/ssl/obis.crt;
    ssl_certificate_key /etc/ssl/obis.key;
    location / {
        proxy_pass http://obis_app;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_connect_timeout 3s;
        proxy_read_timeout 30s;
    }
}` },
  why: 'Yoğun trafik yönetimi, bir üniversite Bilgi İşlem biriminin en gerçek problemidir. LB, ölçekleme ve SPOF kavramları bu konuşmanın temelidir.',
  question: '10.000 öğrenci aynı anda sisteme girerse ne olur ve nasıl hazırlanırsın?',
  answer: 'Önce darboğazın nerede olacağını tahmin ederim: LB/ağ, uygulama CPU\'su, DB bağlantı havuzu veya kimlik doğrulama servisi. Hazırlık için uygulamayı stateless yapıp LB arkasında yatay ölçeklerim, oturum ve sık okunan veriyi Redis\'e alırım, DB için indeks ve bağlantı havuzu limitlerini ayarlarım, rate limiting ve kuyruk (waiting room) ile ani yükü yumuşatırım. Önceden load test ile gerçek sınırı ölçerim, izleme ve alarm kurarım; sorun çıkarsa ne yapacağımı runbook\'ta yazarım. Her şeyi ölçeklemeden önce ölçüm yapmak önemlidir çünkü ekstra sunucu DB darboğazını çözmez.',
  pitfalls: ['"Sunucu ekleriz" diyip DB darboğazını düşünmemek.', 'LB\'nin kendisinin SPOF olabileceğini unutmak.', 'Sticky session\'ı varsayılan çözüm yapmak.', 'Health check\'in yalnızca portun açık olmasına bakması.', 'Yük testi yapmadan kapasite iddia etmek.'],
  related: ['hscale', 'vscale', 'nginx', 'spof', 'ha', 'loadtest', 'caching'],
  quiz: [
    { q: 'Horizontal scaling için uygulamanın hangi özelliği olmalıdır?', o: ['Stateless olması', 'Tek dosyadan oluşması', 'Sadece Java ile yazılmış olması', 'Cookie kullanmaması'], a: 0, e: 'Oturum durumu sunucuya bağlı olmamalı.' },
    { q: 'Layer 7 load balancer\'ın layer 4\'ten farkı?', o: ['HTTP içeriğine (path, header) bakarak karar verebilir', 'Daha yavaştır, hiçbir avantajı yoktur', 'Sadece UDP', 'Sunucu gerektirmez'], a: 0, e: 'L7 içerik bazlı yönlendirme ve TLS termination yapabilir.' },
    { q: 'Tek bir load balancer kullanmak hangi riski doğurur?', o: ['Yüksek hız', 'Single Point of Failure', 'Fazla sertifika', 'DNS TTL'], a: 1, e: 'LB çift (HA) kurulmalıdır.' },
    { q: 'DB\'nin darboğaz olduğu bir sistemde uygulama sunucusu sayısını artırmak ne yapabilir?', o: ['Sorunu mutlaka çözer', 'DB bağlantı yükünü artırıp durumu kötüleştirebilir', 'DB\'yi hızlandırır', 'Hiçbir etkisi olmaz'], a: 1, e: 'Daha çok eşzamanlı bağlantı/sorgu demek.' },
    { q: 'Health check\'in amacı nedir?', o: ['Logları silmek', 'Bozuk sunucuyu havuzdan çıkarmak', 'Şifre doğrulamak', 'Disk temizlemek'], a: 1, e: 'Trafik sağlıklı sunuculara gider.' }
  ]
}

});
