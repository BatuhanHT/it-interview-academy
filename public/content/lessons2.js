Object.assign(window.LESSONS, {

sqli: {
  module: 'm6', level: 2, title: 'SQL Injection', en: 'SQL Injection (OWASP Injection)',
  purpose: 'Kullanıcı girdisinin SQL sorgusunun yapısını değiştirmesine izin veren açıktır; veri okuma, değiştirme veya silmeye yol açabilir.',
  simple: 'Garsona "Çorba, ve ayrıca kasadaki tüm parayı bana ver" yazılı bir sipariş kâğıdı verirsen ve garson kâğıdı körü körüne uygularsa olacak şey budur. Uygulama, kullanıcının yazdığını "veri" değil "komut" olarak çalıştırırsa SQL injection olur.',
  technical: `Kök neden: Girdi, string birleştirmeyle SQL'e eklenir.
  "SELECT * FROM users WHERE name='" + input + "'"  ← input = ' OR '1'='1
• Etkiler: kimlik doğrulama atlatma, veri sızıntısı (UNION), veri değiştirme/silme, bazı konfigürasyonlarda sunucuya daha fazla erişim.
• Asıl çözüm: Parametreli sorgular / prepared statements. Veri ve komut ayrı gönderilir, girdi asla SQL olarak yorumlanmaz. ORM kullanıyorsan da ham sorgu birleştirmesine dikkat.
• Katmanlı savunma: girdi doğrulama (allow-list), en az yetkili DB kullanıcısı (uygulama hesabı DROP/DDL yapamamalı), hata mesajlarını kullanıcıya sızdırmama, WAF (tek başına yeterli değil).
• Tablo/kolon adı gibi parametrelenemeyen kısımlar için allow-list kullan.
• Escape etmeye çalışmak kırılgandır; parametreli sorgu esas yoldur.
• Test: sadece kendi sistemlerinde ve izinli ortamlarda yapılır.`,
  example: 'Öğrenci arama kutusu: SELECT * FROM students WHERE name LIKE \'%\' + q + \'%\'. Saldırgan q alanına SQL ifadesi yazarak başka öğrencilerin kayıtlarını listeleyebilir. Parametreli sorguya geçmek bu açığı kapatır.',
  diagram: null,
  code: { lang: 'js', caption: 'Zafiyetli ve güvenli sürüm (node-postgres)', text: `// ✘ ZAFİYETLİ: string birleştirme
const q = req.query.name;
await db.query("SELECT id, name FROM students WHERE name = '" + q + "'");

// ✔ GÜVENLİ: parametreli sorgu
await db.query('SELECT id, name FROM students WHERE name = $1', [q]);

// ✔ Parametrelenemeyen kısım (sıralama kolonu): allow-list
const SORTABLE = new Set(['name', 'created_at']);
const sort = SORTABLE.has(req.query.sort) ? req.query.sort : 'name';
await db.query(\`SELECT id, name FROM students ORDER BY \${sort} LIMIT 50\`);

-- DB tarafında en az yetki
-- CREATE ROLE app_user LOGIN;  GRANT SELECT, INSERT, UPDATE ON students TO app_user;  (DROP/ALTER yok)` },
  why: 'OWASP Top 10\'un klasiği. Üniversite sistemleri çok miktarda kişisel veri taşır (KVKK); mülakatta güvenlik bilincinin en hızlı ölçüldüğü sorudur.',
  question: 'SQL Injection nedir ve nasıl önlenir?',
  answer: 'Kullanıcı girdisi SQL sorgusuna string olarak eklendiğinde girdinin sorgu yapısını değiştirebilmesidir. Asıl çözüm parametreli sorgu (prepared statement) kullanmaktır; böylece girdi her zaman veri olarak ele alınır. Buna ek olarak girdi doğrulama, uygulama DB kullanıcısına en az yetki verme, detaylı hata mesajlarını kullanıcıya göstermeme ve sorgu loglama ile katmanlı savunma uygularım. Sadece özel karakterleri escape etmek veya sadece WAF\'a güvenmek yeterli değildir.',
  pitfalls: ['Çözüm olarak sadece tırnak karakterlerini temizlemek.', 'Sadece istemci tarafı doğrulamaya güvenmek.', 'ORM kullandığı için güvende olduğunu varsayıp ham sorguda birleştirme yapmak.', 'Uygulamanın DB hesabına tam yetki vermek.', 'Detaylı SQL hata mesajlarını kullanıcıya göstermek.'],
  related: ['owasp', 'xss', 'leastpriv', 'secapi', 'auditlogs', 'kvkk'],
  quiz: [
    { q: 'SQL injection\'a karşı birincil savunma hangisidir?', o: ['Girdideki tırnakları silmek', 'Parametreli sorgu / prepared statement', 'Sadece WAF', 'Sorguyu büyük harfe çevirmek'], a: 1, e: 'Veri ve komutun ayrılması esastır.' },
    { q: 'ORDER BY kolonu kullanıcıdan geliyorsa parametreli sorgu neden yetmez?', o: ['Kolon adları parametrelenemez; allow-list gerekir', 'Hiç sorun olmaz', 'ORDER BY yasak', 'Hepsi string'], a: 0, e: 'Tanımlayıcılar bind edilemez.' },
    { q: 'En az yetki ilkesi bu açıkta hasarı nasıl azaltır?', o: ['Açığı kapatır', 'Uygulama hesabı DROP/DDL yapamadığı için etki sınırlanır', 'Sorguyu hızlandırır', 'İndeks ekler'], a: 1, e: 'Savunma derinliği.' },
    { q: 'Aşağıdakilerden hangisi zafiyetli koddur?', o: ['db.query("... WHERE id=$1", [id])', 'db.query("... WHERE id=" + id)', 'Prepared statement', 'Stored procedure ile parametre'], a: 1, e: 'Birleştirme zafiyettir.' },
    { q: 'Kullanıcıya ham SQL hata mesajı göstermek neden kötüdür?', o: ['Yavaş', 'Şema/sorgu bilgisi sızdırır', 'Disk doldurur', 'Zararsızdır'], a: 1, e: 'Saldırgana keşif bilgisi verir.' }
  ]
},

rpo: {
  module: 'm8', level: 2, title: 'HA, SPOF, Failover, RPO & RTO', en: 'High Availability, Single Point of Failure, Failover, RPO & RTO',
  purpose: 'Sistemin arızalara rağmen ne kadar süreyle ve ne kadar veri kaybıyla çalışmaya devam edeceğini tanımlayan ve planlayan kavramlardır.',
  simple: 'Evde elektrik kesilirse? Jeneratör (yedek), kaç saniyede devreye girdiği (RTO), ve kesinti anına kadar yazdığın ödevin ne kadarının kayıtlı kaldığı (RPO). Tek bir prize bağlı her şey bir "tek arıza noktası"dır.',
  technical: `• SPOF (Single Point of Failure): arızalanınca tüm hizmeti durduran tekil bileşen (tek DB, tek LB, tek switch, tek DNS sunucusu, tek internet hattı, tek kişi!).
• Redundancy: yedek bileşen bulundurmak. High Availability (HA): redundancy + otomatik failover ile yüksek erişilebilirlik (ör. %99.9 ≈ yıllık ~8.76 saat, %99.99 ≈ ~52.6 dk kesinti).
• Failover: aktif bileşen düşünce yedeğe geçiş (manuel/otomatik). Failback: geri dönüş. Split-brain: iki düğümün kendini ana sanması → quorum/fencing.
• Fault tolerance: arıza olsa bile kesintisiz çalışma (HA'dan daha güçlü/pahalı).
• RPO (Recovery Point Objective): kabul edilebilir veri kaybı penceresi. Son yedekten/replikasyondan kesinti anına kadar. RPO = 15 dk → en fazla 15 dk'lık veri kaybedilebilir.
• RTO (Recovery Time Objective): hizmetin geri gelmesi için hedeflenen süre.
• Yedekleme stratejisi: 3-2-1 kuralı (3 kopya, 2 farklı ortam, 1 off-site). Yedeğin geri yüklenebildiği düzenli test edilmelidir; test edilmemiş yedek yedek değildir.
• Replikasyon yedek değildir: yanlış DELETE replikaya da yayılır.
• Disaster Recovery (DR): felaket sonrası kurtarma planı; Business Continuity (BCP): iş süreçlerinin felakette de sürmesi (daha geniş).`,
  example: 'Üniversite OBİS veritabanı: RPO = 5 dk (sürekli WAL arşivi + replika), RTO = 1 saat. Kayıt dönemi için bu hedefler çok daha sıkı olmalıdır; hedefler iş birimiyle birlikte belirlenir ve maliyetle dengelenir.',
  diagram: null,
  code: { lang: 'bash', caption: 'Yedek alma ve — en önemlisi — geri yükleme testi (PostgreSQL)', text: `# Mantıksal yedek
pg_dump -Fc -h db1 -U backup obis > /backup/obis_$(date +%F).dump

# Geri yükleme TESTİ (ayrı bir test sunucusunda)
createdb obis_restore_test
pg_restore -d obis_restore_test --no-owner /backup/obis_2026-12-19.dump
psql obis_restore_test -c "SELECT count(*) FROM students;"   # beklenen sayı ile karşılaştır

# Yedek yaşı alarmı (RPO ihlali erken uyarısı)
find /backup -name '*.dump' -mmin -1440 | grep -q . || echo "ALARM: 24 saattir yedek yok"` },
  why: 'Bilgi İşlem birimi için süreklilik temel görevdir. SPOF\'u fark etmek ve RPO/RTO\'yu iş diliyle konuşmak, "sadece kod yazan" ile "sistemi düşünen" aday arasındaki farktır.',
  question: 'RPO ile RTO arasındaki fark nedir? Bir sunucu çökerse hizmet nasıl devam ettirilir?',
  answer: 'RPO kabul edilebilir veri kaybı süresidir, RTO ise hizmetin geri gelmesi için hedeflenen süredir. Örneğin RPO 5 dakika, RTO 1 saat. Sunucu çöktüğünde önce etkiyi ve kapsamı doğrularım. Mimari HA ise load balancer sağlıksız sunucuyu çıkarır ve trafik diğer düğümlere gider; veritabanıysa replika terfi ettirilir (failover). Değilse yedekten geri dönüş yapılır. Tekrarlamaması için kök neden analizi yaparım ve SPOF\'ları kapatırım. Yedeklerin geri yüklenebilirliğini düzenli test etmek şarttır; replikasyon yedek yerine geçmez.',
  pitfalls: ['RPO ile RTO\'yu karıştırmak.', 'Yedek almak ama geri yüklemeyi hiç denememek.', 'Replikasyonu yedek sanmak.', 'LB, DNS, switch gibi altyapı SPOF\'larını unutmak.', 'RPO/RTO\'yu iş birimine sormadan teknik olarak belirlemek.'],
  related: ['spof', 'ha', 'failover', 'dr', 'bcp', 'backup', 'replication', 'incident'],
  quiz: [
    { q: 'RPO neyi ifade eder?', o: ['Hizmetin geri gelme süresi', 'Kabul edilebilir veri kaybı penceresi', 'Sunucu sayısı', 'Bant genişliği'], a: 1, e: 'Recovery Point Objective = veri kaybı toleransı.' },
    { q: 'RTO = 2 saat ne demektir?', o: ['2 saatlik veri kaybedilebilir', 'Hizmetin en geç ~2 saatte geri gelmesi hedeflenir', 'Yedek 2 saatte alınır', 'Sunucu 2 saat çalışır'], a: 1, e: 'Recovery Time Objective = geri dönüş süresi hedefi.' },
    { q: 'Aşağıdakilerden hangisi tipik bir SPOF örneğidir?', o: ['İki load balancer', 'Tek veritabanı sunucusu ve replikasız yapı', 'İki bağımsız internet hattı', 'Yedekli güç kaynağı'], a: 1, e: 'Tekil bileşen arızası tüm hizmeti durdurur.' },
    { q: 'Replikasyon neden yedek değildir?', o: ['Çok yavaştır', 'Yanlış silme/bozulma replikaya da yayılır', 'Replika yazılamaz', 'Her zaman şifreli değildir'], a: 1, e: 'Point-in-time geri dönüş için ayrı yedek gerekir.' },
    { q: '3-2-1 yedekleme kuralı nedir?', o: ['3 kopya, 2 farklı ortam, 1 tanesi off-site', '3 sunucu, 2 disk, 1 kullanıcı', '3 gün, 2 hafta, 1 ay', '3 yedek, 2 şifre, 1 anahtar'], a: 0, e: 'Tek bir olayda tüm kopyaları kaybetmemek için.' }
  ]
},

obis: {
  module: 'm10', level: 3, title: 'OBİS / SIS Mimarisi ve Yoğun Dönem Yönetimi', en: 'Student Information System (SIS) Architecture & Peak Load Management',
  purpose: 'Üniversite öğrenci bilgi sistemlerinin tipik bileşenlerini ve kayıt / not açıklama gibi yoğun dönemlerdeki risklerini anlamak.',
  simple: 'OBİS, üniversitenin dijital kayıt ofisidir: öğrenci bilgileri, ders kayıtları, notlar, devamsızlık. Ayda bir değil, belirli birkaç günde herkesin aynı anda kapıya yığıldığı bir ofis; asıl mühendislik problemi de budur.',
  technical: `Not: OBİS'in iç mimarisi üniversiteden üniversiteye değişir (satın alınan ürün veya özel geliştirme). Aşağıdaki, genel bir referans mimaridir; başvurduğun kurumun gerçek mimarisini mülakatta varsaymak yerine sor.
• Katmanlar: istemci (web/mobil) → reverse proxy / LB (TLS) → uygulama sunucuları → önbellek (Redis) → ilişkisel DB (primary + read replica) → entegrasyonlar (LDAP/AD, SSO, LMS, e-posta/SMS, YÖKSİS vb. dış sistemler).
• Trafik deseni "spike": normal gün düşük, ders kaydı/not açıklama/sınav günü aşırı yüksek, kısa sürede. Ortalama kapasiteye göre değil tepe yüke göre planla.
• Okuma ağırlıklı (notlar, program) → cache + read replica. Yazma kritik (ders kaydı) → transaction, kilit, kuyruk.
• Kimlik doğrulama merkezi olduğunda (SSO/LDAP) tüm sistemin SPOF'u olabilir; kapasite ve HA planı ayrıca yapılmalı.
• Yetkilendirme: öğrenci kendi verisi, akademisyen kendi dersinin öğrencileri, personel rolüne göre. IDOR en riskli açık sınıfı. Kişisel veri → KVKK.
• Yoğun dönem teknikleri: waiting room/kuyruk, rate limiting, statik içerik CDN'de, kayıt saatlerini fakülte/sınıfa göre aşamalandırma, graceful degradation (ağır raporları kapatma), önceden yük testi, izleme panoları ve runbook.
• Entegrasyon: mobil uygulama mevcut API'yi kullanır; yeni uç yazmadan önce yetki modeli, sürümleme ve rate limit tanımlanmalı. İki sistem arası senkronizasyonda idempotent, tekrar denenebilir, olay/kuyruk tabanlı yaklaşım ve uzlaştırma (reconciliation) raporu gerekir.`,
  example: 'Ders seçim günü saat 10:00\'da 8.000 öğrenci aynı anda "kayıt ol" tuşuna basıyor. Sistemin dayanması için: kontenjan düşümü atomik, giriş sayfası cache\'li ve hafif, kayıt isteği idempotent, rate limit ve bekleme odası açık, DB bağlantı havuzu sınırı bilinen, izleme canlı.',
  diagram: { title: 'Örnek OBİS referans akışı (genel, kuruma özgü değil)', actors: ['Öğrenci', 'LB / Reverse Proxy', 'Uygulama', 'Redis', 'DB (Primary)'], msgs: [
    [0, 1, '1. Giriş (SSO) / istek'], [1, 2, '2. Rate limit + yönlendirme'],
    [2, 3, '3. Oturum / sık okunan veri'], [3, 2, '4. Cache HIT/MISS'],
    [2, 4, '5. Kayıt: atomik UPDATE kontenjan'], [4, 2, '6. Başarılı/dolu'], [2, 0, '7. Sonuç (202/200/409)'] ] },
  code: { lang: 'sql', caption: 'Örnek şema çekirdeği ve kritik kısıtlar', text: `CREATE TABLE students (
  id BIGINT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL
);
CREATE TABLE courses (
  id BIGINT PRIMARY KEY,
  code TEXT NOT NULL,
  term TEXT NOT NULL,
  quota_left INT NOT NULL CHECK (quota_left >= 0),   -- negatife düşemez
  UNIQUE (code, term)
);
CREATE TABLE enrollments (
  student_id BIGINT REFERENCES students(id),
  course_id  BIGINT REFERENCES courses(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (student_id, course_id)               -- mükerrer kayıt yok
);
CREATE INDEX idx_enroll_course ON enrollments (course_id);` },
  why: 'Bu tam olarak başvurduğun birimin işi. Genel kavramları kuruma uyarlayabilmen en güçlü farklılaşma noktandır; ama kurumun gerçek sistemi hakkında varsayımla konuşmamalı, merakla soru sormalısın.',
  question: 'Not açıklandığı gün OBİS yavaşladı. Nasıl analiz edersin?',
  answer: 'Önce etkiyi ve kapsamı belirlerim: herkes mi yavaş, belirli sayfa mı? Sonra katman katman bakarım: LB/ağ, uygulama sunucularının CPU/RAM\'i ve hata oranı, cache hit oranı, DB tarafında yavaş sorgular, kilitler ve bağlantı havuzu doluluğu, SSO/LDAP gibi bağımlılıklar. Metrik ve loglarla darboğazı bulurum; DB ise yavaş sorguyu EXPLAIN ile inceler, gerekirse indeks ya da cache eklerim. Anlık müdahale olarak rate limit, ağır sayfaları geçici kısma ve ölçekleme gelir. Sonrasında kök neden analizi yapar, yük testiyle doğrular ve bir sonraki dönem için kapasite planına dönüştürürüm.',
  pitfalls: ['Kurumun gerçek mimarisini bilmeden "bizde şöyle çalışıyor" gibi konuşmak.', 'Ortalama yüke göre kapasite planlamak.', 'Tek bir katmana (ör. sadece sunucu sayısı) odaklanmak.', 'SSO/LDAP bağımlılığını gözden kaçırmak.', 'KVKK ve yetkilendirmeyi performans konuşurken hiç anmamak.'],
  related: ['sis', 'registration', 'courseselect', 'traffic', 'examperf', 'sso', 'loadbalancing', 'caching', 'acid'],
  quiz: [
    { q: 'Üniversite sistemlerinde trafik deseni için en doğru ifade hangisidir?', o: ['Yıl boyu sabit', 'Belirli günlerde (kayıt, not açıklama) ani yoğunluk (spike)', 'Sadece geceleri yoğun', 'Trafik hiç olmaz'], a: 1, e: 'Kapasite tepe yüke göre planlanmalı.' },
    { q: 'Ders kaydında kontenjan düşümünde en kritik teknik gereksinim?', o: ['Animasyon', 'Atomik/transaction ile tutarlı güncelleme', 'Koyu tema', 'Daha uzun TTL'], a: 1, e: 'Overbooking engellenmeli.' },
    { q: 'Merkezi kimlik doğrulama (SSO/LDAP) için doğru yaklaşım?', o: ['Tek sunucu yeterli', 'Kritik bağımlılık olarak kapasite ve HA planlamak', 'Yedeğe gerek yok', 'Cache koymak yasak'], a: 1, e: 'Düşerse tüm sistemlere girişi etkiler.' },
    { q: 'Not görüntüleme gibi okuma ağırlıklı yükte ilk akla gelen azaltıcılar?', o: ['Cache ve read replica', 'Daha çok yazma', 'Sunucuyu kapatmak', 'Log silmek'], a: 0, e: 'Okuma yükü paylaştırılır.' },
    { q: 'Mülakatta kurumun gerçek OBİS mimarisini bilmiyorsan en doğru davranış?', o: ['Uyduran detay vermek', 'Genel referans mimariyi anlatıp kurumun yapısını merakla sormak', 'Soruyu geçmek', 'Sadece ezber tanım vermek'], a: 1, e: 'Dürüstlük ve merak güven verir.' }
  ]
},

rca: {
  module: 'm5', level: 2, title: 'Root Cause Analysis & Incident Management', en: 'Root Cause Analysis & Incident Management',
  purpose: 'Bir arızanın belirtisini değil gerçek nedenini bulmayı ve olay sürecini düzenli yönetmeyi sağlar.',
  simple: 'Arabanın lastiği tekrar tekrar patlıyorsa lastiği değiştirmek belirtiyi çözer; yoldaki çiviyi bulmak kök nedeni çözer. Olay yönetimi ise "önce yolu kapat, trafiği yönlendir, sonra çiviyi bul" sırasıdır.',
  technical: `• Önce hizmeti geri getir (mitigation), sonra kök nedeni ara. Kullanıcı etkisi azalmadan derin analiz yapma.
• Incident akışı: tespit (alarm/şikâyet) → triyaj ve önem derecesi (severity) → iletişim (durum güncellemesi) → azaltma (rollback, failover, ölçekleme, özellik kapatma) → çözüm → postmortem.
• Sistematik analiz: "Ne değişti?" (deployment, config, sertifika, trafik, veri) → zaman çizelgesi → hipotez → kanıtla doğrula (log, metrik, trace) → tek değişken değiştir.
• 5 Why: nedenin nedenini sorgula; durma noktası süreç/sistem eksikliğidir, kişi değil (blameless postmortem).
• Üç temel veri kaynağı: logs (ne oldu), metrics (ne kadar/ne zaman), traces (isteğin yolu). RED metrikleri: Rate, Errors, Duration; USE: Utilization, Saturation, Errors.
• Çıktı: düzeltici ve önleyici aksiyonlar (sahibi ve tarihi olan), runbook güncellemesi, alarm iyileştirmesi.`,
  example: 'Sabah 09:10 OBİS 500 hataları veriyor. Son deployment 09:00\'da yapılmış. Hata oranı grafiği 09:01\'de zıplamış → rollback ile hizmet geri gelir (mitigation). Sonra loglar yeni sürümün eski bir DB kolonunu beklediğini gösterir: migration yayınlanmamış. Kök neden: deployment sürecinde migration doğrulama adımı yok.',
  diagram: null,
  code: { lang: 'bash', caption: 'İlk 5 dakikada bakılacak komutlar (Linux)', text: `# Ne değişti? Servis ne zaman başladı/yeniden başladı?
systemctl status obis-app; journalctl -u obis-app --since "10 min ago" | tail -n 100

# Kaynaklar
uptime; free -h; df -h; top -o %CPU | head -15
iostat -x 1 3          # disk I/O
ss -s                  # bağlantı özeti

# Hata oranı (nginx access log, 5xx sayısı / dakika)
awk '$9 ~ /^5/ {print substr($4,2,17)}' /var/log/nginx/access.log | sort | uniq -c | tail

# Bağımlılıklar
curl -s -o /dev/null -w "%{http_code} %{time_total}\\n" http://localhost:3000/healthz
pg_isready -h db1` },
  why: 'Bilgi İşlemde asıl iş "sorun çıkınca sakin ve sistemli kalmak"tır. Junior seviyede bile yaklaşımın (sıra, kanıt, iletişim) değerlendirilir.',
  question: 'Bir API aniden 500 hatası vermeye başladı. Ne yaparsın?',
  answer: 'Önce etkiyi doğrularım ve ilgili ekiplere bilgi veririm. Sonra "ne değişti?" sorusuna bakarım: son deployment, config, sertifika, bağımlı servis veya trafik artışı. Hata oranı ve süre metriklerini, uygulama loglarını ve bağımlılıkları (DB, Redis, harici servis) kontrol ederim. Yeni bir deployment ile zamanlama uyuşuyorsa önce rollback ile hizmeti geri getiririm, kök neden analizini sonra yaparım. Çözümden sonra postmortem yazar, tekrarını önleyecek aksiyonları (test, alarm, runbook) tanımlarım. Bu süreçte varsayım değil kanıtla ilerlerim.',
  pitfalls: ['Hizmeti geri getirmeden kök neden peşinde saatler harcamak.', 'Aynı anda birden çok şeyi değiştirip hangisinin etkili olduğunu bilememek.', 'Kişiyi suçlayan postmortem.', 'Belirtiyi (restart) çözüm sanıp kök nedeni bırakmak.', 'İletişimi ihmal etmek.'],
  related: ['incident', 'logging', 'metrics', 'tracing', 'alerting', 'healthchecks', 'incidentmgmt'],
  quiz: [
    { q: 'Yeni deployment sonrası 500 hataları başladı. İlk öncelik nedir?', o: ['Kod incelemesi yapmak', 'Hizmeti geri getirmek (rollback/mitigation)', 'Kullanıcıyı suçlamak', 'DNS değiştirmek'], a: 1, e: 'Önce etkiyi durdur, sonra kök nedeni ara.' },
    { q: 'Blameless postmortem\'in amacı?', o: ['Suçluyu bulmak', 'Sistem/süreç eksiklerini bulup tekrarı önlemek', 'Rapor yazmamak', 'Alarmı kapatmak'], a: 1, e: 'Kişi değil süreç.' },
    { q: 'RED metrikleri neyi ifade eder?', o: ['Rate, Errors, Duration', 'Read, Edit, Delete', 'Redis, Event, Docker', 'Rank, Elapsed, Debug'], a: 0, e: 'İstek hızı, hata, süre.' },
    { q: 'Kök neden analizinde ilk sorulacak soru?', o: ['Kim yaptı?', 'Ne değişti?', 'Hangi renk?', 'Kaç kişi var?'], a: 1, e: 'Değişiklikler çoğu olayın tetikleyicisidir.' },
    { q: 'Logs, metrics ve traces\'in birlikte amacı?', o: ['Disk doldurmak', 'Olayı farklı açılardan gözlemleyip teşhis etmek', 'Sadece fatura', 'Şifre saklamak'], a: 1, e: 'Observability\'nin üç sütunu.' }
  ]
},

docker: {
  module: 'm7', level: 2, title: 'Docker & Containerization', en: 'Docker & Containerization',
  purpose: 'Uygulamayı bağımlılıklarıyla birlikte taşınabilir, tekrarlanabilir bir pakete (container) koyar.',
  simple: 'Yemeği her mutfakta aynı tadı vermesi için malzemeleri ve kabıyla birlikte hazır kutuya koymak gibi: "Benim bilgisayarımda çalışıyordu" problemi biter, kutu nerede açılırsa aynı çalışır.',
  technical: `• Container, host işletim sisteminin çekirdeğini paylaşan, namespace ve cgroup ile izole edilmiş süreçtir; sanal makineden (VM) hafiftir çünkü ayrı bir OS çekirdeği çalıştırmaz.
• Image: salt okunur şablon (katmanlı). Container: image'ın çalışan örneği. Dockerfile: image tarifi. Registry: image deposu.
• Docker Compose: birden çok container'ı (uygulama + DB + Redis) tek YAML ile tanımlar; geliştirme/test için idealdir. Üretimde orkestrasyon için Kubernetes gibi araçlar kullanılır.
• Veri: container dosya sistemi geçicidir; kalıcı veri için volume kullan.
• Konfigürasyon: environment variable ile ver; image'a gizli bilgi (secret) gömme.
• İyi pratikler: küçük/resmî base image, çok aşamalı (multi-stage) build, root olmayan kullanıcı, sabit etiketler (latest'ten kaçın), .dockerignore, image güvenlik taraması.
• Kubernetes temel kavramlar: Pod, Deployment, Service, Ingress, ConfigMap/Secret, rolling update.`,
  example: 'Mobil API için aynı Docker image geliştirme, test ve üretimde çalışır; yeni sürüm sorun çıkarırsa önceki image etiketine dönmek dakikalar sürer.',
  diagram: null,
  code: { lang: 'dockerfile', caption: 'Dockerfile + Compose örneği', text: `# --- Dockerfile (multi-stage) ---
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .

FROM node:22-alpine
WORKDIR /app
COPY --from=build /app /app
USER node                      # root olarak çalıştırma
EXPOSE 3000
HEALTHCHECK CMD wget -qO- http://localhost:3000/healthz || exit 1
CMD ["node", "server.js"]

# --- docker-compose.yml ---
# services:
#   app:
#     build: .
#     ports: ["3000:3000"]
#     environment:
#       DATABASE_URL: postgres://app:\${DB_PASS}@db:5432/obis
#     depends_on: [db, redis]
#   db:
#     image: postgres:16
#     environment: { POSTGRES_PASSWORD: \${DB_PASS} }
#     volumes: ["pgdata:/var/lib/postgresql/data"]
#   redis:
#     image: redis:7
# volumes: { pgdata: {} }` },
  why: 'Modern deployment ve tekrarlanabilir ortamların temelidir. Docker bilmek, CI/CD ve altyapı konuşmalarının girişidir.',
  question: 'Container ile sanal makine (VM) arasındaki fark nedir?',
  answer: 'VM tam bir işletim sistemi çalıştırır ve hypervisor üzerinde donanımı sanallaştırır; güçlü izolasyon sağlar ama ağır ve yavaş başlar. Container host çekirdeğini paylaşır, namespace ve cgroup ile süreçleri izole eder; hafiftir, saniyeler içinde başlar ve taşınabilirdir. Ancak çekirdek paylaşıldığı için izolasyon VM kadar güçlü değildir. Veri kalıcılığı için volume kullanırım ve gizli bilgileri image\'a gömmem. Üretimde çok sayıda container\'ı yönetmek için Kubernetes gibi bir orkestratör kullanılır.',
  pitfalls: ['Container\'ı "küçük VM" sanmak.', 'Veriyi container içinde tutup kaybetmek.', 'Secret\'ları image veya Git\'e koymak.', 'latest etiketine güvenmek.', 'Root olarak çalıştırmak.'],
  related: ['compose', 'containers', 'virtualization', 'k8s', 'cicd', 'envvars', 'secrets'],
  quiz: [
    { q: 'Container ile VM arasındaki temel fark nedir?', o: ['Container host çekirdeğini paylaşır, VM ayrı OS çalıştırır', 'Aynıdır', 'VM daha hafiftir', 'Container donanım sanallaştırır'], a: 0, e: 'Bu yüzden container daha hafif başlar.' },
    { q: 'Container silinince içindeki veri ne olur?', o: ['Kalıcıdır', 'Volume kullanılmadıysa kaybolur', 'Buluta yedeklenir', 'Şifrelenir'], a: 1, e: 'Kalıcı veri için volume.' },
    { q: 'Image ile container arasındaki ilişki?', o: ['Image çalışan örnek, container şablondur', 'Image şablon, container çalışan örneğidir', 'Aynı şey', 'İlgisizdir'], a: 1, e: 'Sınıf-nesne benzetmesi.' },
    { q: 'Veritabanı şifresini nereye koymamalısın?', o: ['Secret manager / ortam değişkeni', 'Image içine / Git deposuna', '.env (git\'e girmeyen)', 'Secret mekanizması'], a: 1, e: 'Image ve repo katmanlarında kalıcı sızıntı olur.' },
    { q: 'Docker Compose ne için kullanılır?', o: ['Birden çok container\'ı tek dosyayla tanımlayıp çalıştırmak', 'Disk biçimlendirmek', 'DNS yönetmek', 'Sertifika üretmek'], a: 0, e: 'Çoklu servis tanımı.' }
  ]
},

solid: {
  module: 'm9', level: 2, title: 'SOLID & Temiz Kod İlkeleri', en: 'SOLID Principles, DRY, KISS, YAGNI',
  purpose: 'Kodun zamanla okunabilir, test edilebilir ve değişime dayanıklı kalmasını sağlayan tasarım ilkeleridir.',
  simple: 'İyi düzenlenmiş bir alet çantası: her aletin tek işi vardır, yeni alet eklemek için çantayı baştan düzenlemezsin. SOLID, kodun böyle düzenli kalmasını sağlayan beş kuraldır.',
  technical: `• S – Single Responsibility: bir sınıfın/modülün değişmek için tek sebebi olmalı (ör. notu hesaplayan kod ile e-posta gönderen kod ayrı).
• O – Open/Closed: yeni davranış mevcut kodu değiştirmeden eklenebilmeli (ör. yeni bir ödeme/bildirim kanalı).
• L – Liskov Substitution: alt tip, üst tipin yerine beklenmedik davranış olmadan kullanılabilmeli.
• I – Interface Segregation: istemciyi kullanmadığı metodlara bağımlı kılma; küçük, odaklı arayüzler.
• D – Dependency Inversion: üst seviye modül somut sınıfa değil soyutlamaya bağlı olmalı; Dependency Injection ile uygulanır ve test için taklit (mock) kullanımını kolaylaştırır.
• DRY (tekrar etme) — ama yanlış soyutlama tekrardan pahalıdır; KISS (basit tut); YAGNI (şimdi gerekmeyeni yazma).
• Teknik borç: bugünkü kısa yolun yarının faizi. Bilinçli ve görünür olmalı. Refactoring: davranışı değiştirmeden iç yapıyı iyileştirmek; testler olmadan riskli.
• Test piramidi: çok unit test, daha az integration, az sayıda uçtan uca (E2E).
• Aşırı mühendislik de bir hatadır: ilkeler ihtiyaca göre uygulanır, dogma değil.`,
  example: 'Bildirim modülü: önce sadece e-posta. SMS eklenince NotificationSender arayüzü ve EmailSender/SmsSender gerçeklemeleri ile mevcut kod değişmeden yeni kanal eklenir; testte sahte sender enjekte edilir.',
  diagram: null,
  code: { lang: 'js', caption: 'Dependency Inversion + Injection', text: `// Soyutlama: "gönderebilen bir şey"
class GradeNotifier {
  constructor(sender) { this.sender = sender; }         // injection
  async notify(student, course, grade) {
    await this.sender.send(student.contact, \`\${course}: \${grade}\`);
  }
}
class EmailSender { async send(to, msg) { /* SMTP */ } }
class SmsSender   { async send(to, msg) { /* SMS gateway */ } }

// Üretim
const notifier = new GradeNotifier(new EmailSender());

// Test: gerçek e-posta göndermeden
const sent = [];
const fake = { send: async (to, msg) => sent.push([to, msg]) };
await new GradeNotifier(fake).notify({ contact: 'a@x.edu.tr' }, 'BM101', 'AA');
console.assert(sent.length === 1);` },
  why: 'Junior\'dan kod yazmaktan çok "bakımı kolay kod yazma bilinci" beklenir. Gerçek deneyimini bu ilkelerle ilişkilendirerek anlatabilmek güçlü bir cevaptır.',
  question: 'SOLID nedir? Gerçek bir projeden örnek verebilir misin?',
  answer: 'SOLID, beş tasarım ilkesidir: tek sorumluluk, açık-kapalı, Liskov yerine geçme, arayüz ayrımı ve bağımlılığın tersine çevrilmesi. Amaç kodu değişime dayanıklı ve test edilebilir yapmaktır. Örneğin bir bildirim modülünde gönderme işini bir arayüzün arkasına alarak yeni kanal (SMS) eklemeyi mevcut kodu değiştirmeden yapabilir, testte sahte gönderici enjekte edebilirim. Ancak ilkeleri dogma gibi değil ihtiyaca göre uygularım; erken soyutlama da karmaşıklık ve teknik borç yaratır. (Burada kendi projenden gerçek bir örnek kullan.)',
  pitfalls: ['Sadece harflerin açılımını ezberlemek.', 'Her şeyi soyutlayıp aşırı mühendislik yapmak.', 'Gerçek örnek veremeyip teori anlatmak.', 'DRY adına yanlış soyutlama yapmak.', 'Refactoring\'i testsiz yapmak.'],
  related: ['di', 'patterns', 'cleanarch', 'techdebt', 'refactoring', 'unittest'],
  quiz: [
    { q: 'Single Responsibility ilkesi ne der?', o: ['Bir sınıfın değişmek için tek sebebi olmalı', 'Her sınıf tek metodlu olmalı', 'Tek dosya yeterli', 'Tek geliştirici çalışmalı'], a: 0, e: 'Sorumlulukları ayır.' },
    { q: 'Dependency Injection\'ın test açısından faydası?', o: ['Testleri yavaşlatır', 'Bağımlılıkları sahte (mock) nesnelerle değiştirmeyi kolaylaştırır', 'Test gerektirmez', 'Sadece UI içindir'], a: 1, e: 'Bağımlılık dışarıdan verildiği için.' },
    { q: 'YAGNI ne anlama gelir?', o: ['Şimdi gerekmeyen özelliği yazma', 'Her şeyi yaz', 'Test yazma', 'Dokümantasyon yazma'], a: 0, e: 'You Aren\'t Gonna Need It.' },
    { q: 'Refactoring nedir?', o: ['Yeni özellik eklemek', 'Davranışı değiştirmeden iç yapıyı iyileştirmek', 'Veritabanı silmek', 'Sunucu değiştirmek'], a: 1, e: 'Testlerle desteklenmelidir.' },
    { q: 'Test piramidine göre en çok hangi tür test olmalıdır?', o: ['E2E', 'Unit', 'Manuel', 'Yük testi'], a: 1, e: 'Hızlı ve ucuz oldukları için tabanda.' }
  ]
}

});
// Konu kimliği → ders eşlemesi (aynı dersi paylaşan konular)
window.LESSON_ALIAS = { rto: 'rpo', spof: 'rpo', ha: 'rpo', failover: 'rpo', dr: 'rpo', bcp: 'rpo', incident: 'rca', incidentmgmt: 'rca', compose: 'docker', containers: 'docker', di: 'solid', dry: 'solid', kiss: 'solid', yagni: 'solid', techdebt: 'solid', refactoring: 'solid', redis: 'caching', cacheinval: 'caching', ttl: 'caching', hscale: 'loadbalancing', vscale: 'loadbalancing', https2: 'http', tls: 'http', ip: 'subnetting', explain: 'indexing', btree: 'indexing', queryopt: 'indexing', transactions: 'acid', isolation: 'acid', deadlock: 'acid', session: 'jwt', cookies: 'jwt', authn: 'jwt', sis: 'obis', traffic: 'obis', examperf: 'obis', registration: 'obis', courseselect: 'obis', httpmethods: 'rest', statuscodes: 'rest', reqres: 'rest', crud: 'sql_', sso: 'obis' };
delete window.LESSON_ALIAS.crud;
