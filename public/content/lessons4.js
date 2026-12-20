(function(){
const Q=(q,o,a,e)=>({q,o,a,e});
const T=(intro,...b)=>[intro,...b.map(x=>'• '+x)].join('\n');
const C=(lang,caption,text)=>({lang,caption,text});
const mk=(module,level,title,en,purpose,simple,technical,example,code,why,question,answer,pitfalls,related,quiz)=>({module,level,title,en,purpose,simple,technical,example,diagram:null,code,why,question,answer,pitfalls,related,quiz});
Object.assign(window.LESSONS,{

sql: mk('m3',1,`SQL Temelleri, JOIN ve İlişkisel Veritabanları`,`Relational Databases, SQL, CRUD, JOIN, PostgreSQL & MySQL`,
`Verileri tablolar ve ilişkilerle saklamayı, SQL ile sorgulamayı ve değiştirmeyi öğretir.`,
`Excel sayfaları gibi düşün: öğrenciler sayfası, dersler sayfası, kayıtlar sayfası. İlişkisel veritabanı bu sayfaları anahtarlarla bağlar. SQL, "şu öğrencinin derslerini getir" diye sorduğun dildir.`,
T(`Tablo (satır/sütun), PRIMARY KEY (satırı tekil tanımlar), FOREIGN KEY (başka tabloya referans, bütünlüğü korur), UNIQUE, NOT NULL, CHECK kısıtları.`,
`CRUD: SELECT (oku), INSERT (ekle), UPDATE (güncelle), DELETE (sil). UPDATE/DELETE'te WHERE unutmak tüm tabloyu etkiler; önce SELECT ile dene, transaction içinde çalış.`,
`JOIN: INNER (eşleşenler), LEFT (soldakilerin hepsi + eşleşenler, yoksa NULL), RIGHT, FULL. Hangi öğrencilerin hiç dersi yok? → LEFT JOIN ... WHERE e.student_id IS NULL.`,
`Gruplama: GROUP BY + COUNT/SUM/AVG, filtre: WHERE (satır), HAVING (grup). Sıralama ORDER BY, sayfalama LIMIT.`,
`NULL karşılaştırması = ile değil IS NULL ile yapılır.`,
`PostgreSQL ve MySQL ikisi de yaygın açık kaynak ilişkisel veritabanıdır. PostgreSQL zengin veri tipleri, gelişmiş SQL özellikleri ve eklentileriyle bilinir; MySQL (InnoDB) web uygulamalarında yaygındır. Temel SQL ikisinde de benzerdir, sözdizimi ve özellikleri farklılaşır.`),
`Danışman, bölümdeki ders kaydı olmayan öğrencilerin listesini ister; LEFT JOIN ile bulunur.`,
C(`sql`,`Öğrenci-ders sorguları`,`-- Bir öğrencinin dersleri
SELECT c.code, c.title, e.grade
FROM enrollments e
JOIN courses c ON c.id = e.course_id
WHERE e.student_id = 20240142 AND c.term = '2026-fall';

-- Hiç ders almamış öğrenciler
SELECT s.id, s.full_name
FROM students s
LEFT JOIN enrollments e ON e.student_id = s.id
WHERE e.student_id IS NULL;

-- Derse göre ortalama (en az 20 öğrencili dersler)
SELECT course_id, COUNT(*) AS n, AVG(grade) AS avg_grade
FROM enrollments GROUP BY course_id HAVING COUNT(*) >= 20 ORDER BY avg_grade DESC;

-- Güvenli güncelleme alışkanlığı
BEGIN;
UPDATE students SET status = 'graduated' WHERE id = 20240142;
-- etkilenen satır sayısı 1 mi? değilse ROLLBACK;
COMMIT;`),
`SQL, Bilgi İşlem rolünde veri sorgulama, raporlama ve sorun giderme için temel beceridir.`,
`INNER JOIN ile LEFT JOIN farkı nedir? WHERE ile HAVING farkı nedir?`,
`INNER JOIN yalnızca iki tabloda eşleşen satırları döndürür; LEFT JOIN soldaki tablonun tüm satırlarını döndürür ve sağda eşleşme yoksa sağ kolonlar NULL gelir. WHERE satırları gruplamadan önce, HAVING gruplamadan sonra grup sonuçlarına göre filtreler. Örneğin ders almamış öğrencileri bulmak için LEFT JOIN ile eşleşmeyenleri IS NULL ile filtrelerim.`,
[`UPDATE/DELETE'te WHERE unutmak.`,`NULL'ı = ile karşılaştırmak.`,`SELECT * kullanmak.`,`JOIN koşulunu unutup kartezyen çarpım üretmek.`],
[`indexing`,`normalization`,`acid`,`nplus1`],
[Q(`Eşleşmeyen satırları da getirmek için hangi JOIN?`,[`LEFT JOIN`,`INNER JOIN`,`CROSS JOIN`,`USING`],0,`Soldaki tablonun hepsi gelir.`),
Q(`Grup sonuçlarını filtreleyen yan tümce?`,[`HAVING`,`WHERE`,`ORDER BY`,`LIMIT`],0,`WHERE satır, HAVING grup.`),
Q(`NULL kontrolü nasıl yapılır?`,[`IS NULL`,`= NULL`,`== NULL`,`LIKE NULL`],0,`NULL karşılaştırması özel.`),
Q(`FOREIGN KEY ne sağlar?`,[`Tablolar arası referans bütünlüğü`,`Hız`,`Şifreleme`,`Yedekleme`],0,`Olmayan kayda referansı engeller.`),
Q(`UPDATE güvenliği için iyi pratik?`,[`Transaction içinde önce etkilenen satırı doğrulamak`,`WHERE koymamak`,`Canlıda denemek`,`Yedeksiz çalışmak`],0,`Yanlışsa ROLLBACK.`)]),

normalization: mk('m3',2,`Database Normalization`,`Database Normalization (1NF, 2NF, 3NF)`,
`Veri tekrarını ve güncelleme anomalilerini azaltmak için tabloların düzenli tasarlanmasını sağlar.`,
`Rehberde aynı kişinin adresini 10 yere yazarsan taşınınca 10 yeri güncellemen gerekir, birini unutursan tutarsızlık olur. Normalizasyon, her bilginin tek yerde yazılmasını sağlar.`,
T(`1NF: her hücrede tek değer (virgüllü liste yok), tekrar eden sütun grupları yok.`,
`2NF: bileşik anahtarda, anahtarın yalnızca bir kısmına bağlı sütun yok (kısmi bağımlılık yok).`,
`3NF: anahtar olmayan sütun başka bir anahtar olmayan sütuna bağlı değil (geçişli bağımlılık yok). Kısaca: her sütun "anahtara, tüm anahtara ve sadece anahtara" bağlıdır.`,
`Anomaliler: ekleme (bilgiyi kaydedememe), güncelleme (tutarsızlık), silme (istemeden bilgi kaybı).`,
`Denormalizasyon: okuma performansı için bilinçli tekrar (ör. rapor tablosu, sayaç sütunu). Maliyeti: tutarlılığı kod/tetikleyiciyle korumak. Önce normalize tasarla, ölçüm gösterirse denormalize et.`),
`enrollments tablosunda her satıra ders adı ve öğretim üyesi adı kopyalamak yerine courses ve instructors tablolarına referans verilir; öğretim üyesi adı değişince tek yerde güncellenir.`,
C(`sql`,`Normalize edilmemiş ve normalize hali`,`-- KÖTÜ: ders adı ve hoca adı her satırda tekrar
-- enrollments(student_id, course_code, course_title, instructor_name, grade)

-- İYİ
CREATE TABLE instructors (id BIGINT PRIMARY KEY, full_name TEXT NOT NULL);
CREATE TABLE courses (id BIGINT PRIMARY KEY, code TEXT NOT NULL, title TEXT NOT NULL,
                      instructor_id BIGINT REFERENCES instructors(id));
CREATE TABLE enrollments (student_id BIGINT REFERENCES students(id),
                          course_id BIGINT REFERENCES courses(id), grade NUMERIC(5,2),
                          PRIMARY KEY (student_id, course_id));`),
`Veri modelleme, veri tutarlılığı ve performans konularında temel beklentidir.`,
`Normalizasyon nedir? Ne zaman denormalize edersiniz?`,
`Normalizasyon, veriyi tekrarı ve anomalileri azaltacak şekilde tablolara bölme sürecidir; 3NF'de her sütun anahtara, tüm anahtara ve yalnızca anahtara bağlıdır. Bu, güncelleme tutarlılığını sağlar. Okuma performansı ölçülebilir şekilde sorun olduğunda (ör. yoğun raporlar), tutarlılığı nasıl koruyacağımı da planlayarak bilinçli denormalize ederim: özet tablo, sayaç sütunu veya cache.`,
[`Normalizasyonu ezberleyip nedenini anlatamamak.`,`Ölçmeden denormalize etmek.`,`Virgülle ayrılmış listeleri tek sütuna koymak.`,`Tutarlılığı sağlamadan tekrarlı veri tutmak.`],
[`sql`,`indexing`,`acid`,`reldb`],
[Q(`1NF neyi gerektirir?`,[`Her hücrede tek değer`,`Hiç anahtar yok`,`Tek tablo`,`Her şey metin`],0,`Atomik değerler.`),
Q(`3NF'de neyi önleriz?`,[`Geçişli bağımlılık`,`Primary key`,`İndeks`,`Foreign key`],0,`Anahtar olmayan sütunlar arası bağımlılık.`),
Q(`Güncelleme anomalisi nedir?`,[`Tekrarlı verinin bir kopyasının güncellenip diğerinin unutulması`,`Sunucu çökmesi`,`DNS hatası`,`İndeks artması`],0,`Tutarsızlık.`),
Q(`Denormalizasyon ne zaman mantıklı?`,[`Ölçülmüş okuma performansı sorunu varsa`,`Her zaman`,`Hiç`,`Tasarım yoksa`],0,`Bilinçli takas.`),
Q(`Normalizasyonun yan etkisi?`,[`Daha çok JOIN gerekebilir`,`Veri kaybı`,`Güvenlik açığı`,`Hiçbiri`],0,`Tablolar bölündüğü için.`)]),

replication: mk('m3',3,`Database Replication ve Read Replica`,`Database Replication & Read Replicas`,
`Veritabanı verisini birden çok sunucuya kopyalayarak okuma yükünü dağıtır ve arızaya karşı hazırlık sağlar.`,
`Önemli bir belgenin fotokopilerini farklı odalarda tutmak gibi: okuyanlar farklı odalara gider (yük dağılır), biri yanarsa diğeri durur. Ama fotokopi yeni çıkan değişikliği biraz geç görebilir.`,
T(`Primary (leader) yazmaları alır; replica'lar değişiklikleri alıp uygular. Okuma sorguları replica'lara gönderilebilir (read/write splitting).`,
`Asenkron replikasyon: primary beklemez, hızlıdır ama replication lag olabilir; primary çökerse son işlemler kaybolabilir (RPO > 0). Senkron: replica onaylayana kadar bekler, veri kaybı az/yok ama gecikme ve bağımlılık artar.`,
`Replication lag etkisi: kullanıcı notu güncelledi, hemen sayfayı yeniledi, replica'dan eski veri okudu ("read-your-writes" sorunu). Çözüm: kritik okumaları primary'den yap veya yazmadan sonra kısa süre primary'ye yönlendir.`,
`Replica'lar yedek değildir: yanlış DELETE replica'lara da yayılır.`,
`Failover: primary düşünce bir replica terfi ettirilir; otomasyon ve split-brain önlemi gerekir.`,
`Replica okuma ölçekler, yazma ölçeklemez (yazma hâlâ tek primary).`),
`Not görüntüleme okuma ağırlıklıdır: raporlar ve not sayfası replica'dan okur, not girişi primary'ye yazar. Not girişinden hemen sonra öğretim üyesi kendi sayfasında güncel veriyi görmelidir.`,
C(`sql`,`PostgreSQL'de replikasyon durumunu izleme`,`-- Primary üzerinde: replica'lar ve gecikme
SELECT client_addr, state, sent_lsn, replay_lsn,
       pg_wal_lsn_diff(sent_lsn, replay_lsn) AS lag_bytes
FROM pg_stat_replication;

-- Replica üzerinde: gecikme (zaman)
SELECT now() - pg_last_xact_replay_timestamp() AS replay_delay;

-- Uygulamada
// const db = isCriticalRead ? primary : replica;`),
`HA ve ölçekleme konularında "replikasyon yedek midir?" sorusu klasiktir.`,
`Read replica nedir, ne zaman kullanılır ve hangi sorunları getirir?`,
`Read replica, primary'nin verisini asenkron veya senkron kopyalayan ve yalnızca okuma sorgularını karşılayan sunucudur. Okuma ağırlıklı yüklerde primary'yi rahatlatır. Asenkron replikasyonda gecikme nedeniyle eski veri okunabilir; kullanıcının kendi yazdığını hemen görmesi gereken yerlerde primary'den okurum. Replika yazma kapasitesini artırmaz ve yedek yerine geçmez; yanlış silme replikaya da yansır.`,
[`Replikayı yedek sanmak.`,`Replication lag'i izlememek.`,`Her sorguyu körü körüne replikaya yönlendirmek.`,`Failover'ı hiç test etmemek.`],
[`backup`,`rpo`,`caching`,`connpool`,`acid`],
[Q(`Replica en çok neyi ölçekler?`,[`Okuma yükünü`,`Yazma yükünü`,`Disk boyutunu`,`DNS'i`],0,`Yazma hâlâ primary'de.`),
Q(`Replication lag nedir?`,[`Replikanın primary'nin gerisinde kalması`,`Sertifika süresi`,`Disk dolması`,`Parola süresi`],0,`Asenkronda olur.`),
Q(`Read-your-writes sorununa çözüm?`,[`Kritik okumayı primary'den yapmak`,`Daha çok replika`,`TTL artırmak`,`DNS değiştirmek`],0,`Güncel veri gerekiyorsa.`),
Q(`Replikasyon neden yedek değil?`,[`Yanlış değişiklikler de kopyalanır`,`Yavaş`,`Şifreli`,`Pahalı`],0,`Geçmişe dönüş sağlamaz.`),
Q(`Asenkron replikasyonda primary çökerse?`,[`Son işlemler kaybolabilir`,`Hiçbir şey olmaz`,`Replika silinir`,`Tüm veri silinir`],0,`RPO > 0 olabilir.`)]),

dbmigration: mk('m3',3,`Database Migration`,`Database Schema Migration`,
`Veritabanı şemasındaki değişiklikleri sürümlü, tekrarlanabilir ve güvenli biçimde canlıya taşır.`,
`Evi yaşanırken tadilat yapmak gibi: mutfağı yenilerken ailenin yemek yemeye devam edebilmesi lazım. Migration, değişikliği küçük, sıralı ve geri alınabilir adımlarla yapmaktır.`,
T(`Migration dosyaları sürümlü (V001, V002...) ve kodla birlikte Git'te tutulur; araçlar (Flyway, Liquibase, Prisma, Alembic, Knex vb.) hangi sürümde olunduğunu kayıt eder.`,
`Risk: uzun süren kilitler, tabloyu kilitleyen ALTER, geri dönüşü olmayan silmeler, kod-şema uyumsuzluğu.`,
`Expand / contract deseni (kesintisiz): 1) yeni sütunu/tabloyu ekle (geriye uyumlu), 2) kodu hem eski hem yeni ile çalışacak şekilde yayınla, 3) veriyi taşı (batch), 4) kodu yeniye geçir, 5) eski sütunu sonra kaldır.`,
`PostgreSQL'de CREATE INDEX CONCURRENTLY kilitsiz indeks sağlar; NOT NULL ve default ekleme davranışı sürüme göre değişir, sürüm belgelerine bak. Büyük tablolarda veri güncellemesini parçalı yap.`,
`Önce yedek, sonra staging'de gerçek veri boyutuna yakın denemeler, geri alma planı, düşük trafik penceresi.`),
`students tablosunda tek sütun olan "ad_soyad" ad ve soyad olarak ikiye bölünecek: önce first_name/last_name eklenir, arka planda doldurulur, kod ikisini de okur, sonra eski sütun kaldırılır. Deployment sırasında eski kod çalışmayı sürdürür.`,
C(`sql`,`Kesintisiz migration adımları (PostgreSQL)`,`-- V012: expand
ALTER TABLE students ADD COLUMN first_name TEXT, ADD COLUMN last_name TEXT;

-- Veri taşıma (parça parça, uzun kilit yok)
UPDATE students SET first_name = split_part(full_name,' ',1)
 WHERE id BETWEEN 1 AND 50000 AND first_name IS NULL;
-- ... aralıkları döngüyle ilerlet

-- Kilitsiz indeks
CREATE INDEX CONCURRENTLY idx_students_last_name ON students (last_name);

-- V015: contract (kod artık full_name'e dokunmuyor, haftalar sonra)
ALTER TABLE students DROP COLUMN full_name;`),
`"Deployment sonrası sistem çalışmazsa" senaryosunun en riskli parçası veritabanıdır.`,
`Üretimde kesintisiz şema değişikliği nasıl yaparsınız?`,
`Değişikliği expand/contract desenine bölerim: önce geriye uyumlu şekilde yeni sütun/tabloyu eklerim, uygulamayı hem eski hem yeni şemayla çalışacak şekilde yayınlarım, veriyi parça parça taşırım, sonra kodu yeniye geçirir ve eski yapıyı daha sonra kaldırırım. Kilit tutan işlemlerden (ör. kilitsiz indeks yerine bloklayan indeks) kaçınır, değişikliği önce staging'de gerçeğe yakın veriyle denerim ve öncesinde yedek ile geri dönüş planı hazırlarım.`,
[`Migration'ı elle prod'da çalıştırmak.`,`Tek adımda sütun silip eski kodu kırmak.`,`Büyük tabloda tek seferlik uzun UPDATE.`,`Yedek ve geri dönüş planı olmadan ilerlemek.`],
[`cicd`,`zerodowntime`,`backup`,`apiversion`,`indexing`],
[Q(`Kesintisiz migration deseni hangisi?`,[`Expand / contract`,`Drop and recreate`,`Restart`,`Cache clear`],0,`Önce ekle, sonra geçir, sonra kaldır.`),
Q(`Migration dosyaları nerede tutulmalı?`,[`Versiyon kontrolünde`,`Sadece sunucuda`,`E-postada`,`Hiçbir yerde`],0,`Tekrarlanabilirlik için.`),
Q(`PostgreSQL'de bloklamadan indeks için?`,[`CREATE INDEX CONCURRENTLY`,`DROP INDEX`,`VACUUM FULL`,`TRUNCATE`],0,`Yazmaları engellemez.`),
Q(`En riskli migration türü?`,[`Geri dönüşü olmayan silme/değiştirme`,`Yorum eklemek`,`Yeni opsiyonel sütun`,`Yeni indeks (kilitsiz)`],0,`Veri kaybı/uyumsuzluk.`),
Q(`Büyük tabloda veri güncellemesi nasıl yapılır?`,[`Parça parça`,`Tek devasa UPDATE`,`Elle`,`Sunucuyu kapatarak`],0,`Kilit süresini kısaltır.`)]),

connpool: mk('m3',2,`Connection Pooling`,`Database Connection Pooling`,
`Veritabanı bağlantılarını yeniden kullanarak bağlantı kurma maliyetini azaltır ve veritabanını aşırı yüke karşı korur.`,
`Taksi durağı: her yolcu için yeni araba üretmek yerine durakta bekleyen taksileri yolcular sırayla kullanır. Araç sayısı sınırlıdır; fazla yolcu sırada bekler.`,
T(`Her DB bağlantısı sunucuda bellek/süreç maliyeti taşır; PostgreSQL'de bağlantı başına bir süreç vardır, max_connections sınırlıdır. Bağlantıyı her istekte açıp kapamak yavaştır (TCP + TLS + auth).`,
`Havuz (pool): N bağlantı açık tutulur; istek alır, işi bitince iade eder. Havuz doluysa istek sırada bekler veya zaman aşımına düşer.`,
`Boyutlandırma: büyük havuz daha hızlı değildir; DB çekirdek/disk kapasitesinin ötesinde bağlantı kuyruklanmayı artırır. Toplam bağlantı = uygulama örnekleri × havuz boyutu < DB limiti. Ölçerek ayarla.`,
`Harici havuzlayıcı: PgBouncer (PostgreSQL), ProxySQL (MySQL) çok sayıda istemciyi az sayıda DB bağlantısına çoğullar.`,
`Sorun belirtileri: "too many connections", "timeout acquiring connection". Nedenler: N+1, uzun transaction, bağlantıyı iade etmeme (leak), yavaş sorgu.`,
`Her zaman try/finally ile bağlantıyı iade et.`),
`Kayıt günü 10 uygulama sunucusu × 50 bağlantı = 500 bağlantı, DB max_connections=200: sistem "too many connections" hatası verir. PgBouncer veya daha küçük havuz gerekir.`,
C(`js`,`node-postgres havuzu: kullanım ve ayar`,`const { Pool } = require('pg');
const pool = new Pool({
  host: 'db1', database: 'obis', max: 20,           // örnek başına en fazla 20
  idleTimeoutMillis: 30000, connectionTimeoutMillis: 3000
});
// Basit kullanım: pool.query otomatik alır-iade eder
const { rows } = await pool.query('SELECT 1');

// Transaction'da manuel: mutlaka iade et!
const client = await pool.connect();
try { await client.query('BEGIN'); /* ... */ await client.query('COMMIT'); }
catch (e) { await client.query('ROLLBACK'); throw e; }
finally { client.release(); }`),
`Yoğun trafikte sistemin DB bağlantısından çökmesi çok sık yaşanan bir olaydır.`,
`Connection pooling nedir ve havuz boyutunu nasıl belirlersiniz?`,
`Pooling, bağlantıları açık tutup yeniden kullanarak bağlantı kurma maliyetini düşürür ve DB'yi eşzamanlı bağlantı sayısına karşı korur. Havuzu büyütmek hızı artırmaz; toplam bağlantı sayısı (uygulama örnekleri × havuz) DB kapasitesini aşmamalıdır. Boyutu yük testi ve DB metrikleriyle ayarlarım; gerekirse PgBouncer gibi bir havuzlayıcı kullanırım. Bağlantı sızıntısı ve uzun transaction'ları da izlerim.`,
[`Havuzu "ne kadar büyükse o kadar iyi" sanmak.`,`Bağlantıyı iade etmemek.`,`Örnek sayısını havuz hesabına katmamak.`,`Uzun transaction açık bırakmak.`],
[`nplus1`,`acid`,`loadbalancing`,`bottleneck`,`postgres`],
[Q(`Havuz boyutunu çok büyütmek ne yapabilir?`,[`DB'yi aşırı yükleyip kuyruklanmayı artırabilir`,`Her zaman hızlandırır`,`Hiçbir şey`,`DNS'i bozar`],0,`DB kapasitesi sınırlıdır.`),
Q(`Bağlantı sızıntısı nedir?`,[`Bağlantının havuza iade edilmemesi`,`Ağ kopması`,`Disk dolması`,`Şifre sızması`],0,`Havuz tükenir.`),
Q(`PgBouncer ne yapar?`,[`Bağlantıları çoğullayan havuzlayıcıdır`,`Yedek alır`,`DNS çözer`,`TLS üretir`],0,`PostgreSQL için.`),
Q(`Toplam bağlantı hesabı?`,[`Örnek sayısı × havuz boyutu`,`Sadece havuz`,`Kullanıcı sayısı`,`RAM`],0,`DB limitini aşmamalı.`),
Q(`"Timeout acquiring connection" en olası neden?`,[`Havuz tükenmiş`,`Sertifika`,`DNS TTL`,`Kablo`],0,`Yavaş sorgu/N+1/leak.`)]),

cdn: mk('m4',1,`CDN`,`Content Delivery Network`,
`Statik içeriği kullanıcıya coğrafi olarak yakın kenar (edge) sunucularından sunarak gecikmeyi ve ana sunucu yükünü azaltır.`,
`İstanbul'daki kütüphanenin her kitabı İzmir'e göndermek yerine İzmir'de bir şube açıp sık okunan kitapları orada tutmak gibi.`,
T(`CDN, görseller, JS/CSS, dosyalar gibi içeriği edge'de cache'ler. İstek önce edge'e gider; hit olursa origin'e gitmez.`,
`Cache davranışı HTTP başlıklarıyla kontrol edilir: Cache-Control (max-age, s-maxage, public/private, no-store), ETag/Last-Modified ile koşullu istek (304).`,
`Cache busting: dosya adına hash koy (app.3f2a.js) → uzun max-age verip güncellemede yeni isim.`,
`Gizli/kişisel içerik (öğrenci notu) public CDN'de cache'lenmemeli: Cache-Control: private/no-store.`,
`Ek faydalar: TLS termination, DDoS emilimi, sıkıştırma, WAF. Origin shield origin'e giden istekleri azaltır.`,
`Geçersiz kılma (purge) pahalı/yavaş olabilir; versiyonlu dosya adı daha güvenilirdir.`),
`Mobil uygulamanın görselleri ve web arayüz dosyaları CDN'den gelir; sınav günü trafik artışında uygulama sunucuları yalnızca dinamik API isteklerini karşılar.`,
C(`text`,`Cache-Control örnekleri`,`# Hash'li statik dosya (uzun süre)
Cache-Control: public, max-age=31536000, immutable

# HTML (hep doğrula)
Cache-Control: no-cache

# Kişiye özel API cevabı: ASLA paylaşılan cache'te tutma
Cache-Control: private, no-store

# Kontrol
curl -I https://cdn.example.edu.tr/static/app.3f2a.js | grep -i -E "cache|age|etag"`),
`Performans ve yoğun trafik konularında "statik içeriği origin'den uzaklaştır" cevabı sık beklenir.`,
`CDN nasıl çalışır? Kişisel verileri cache'lemekten nasıl kaçınırsınız?`,
`CDN, içeriği kullanıcıya yakın edge sunucularında cache'ler; isteği edge karşılarsa origin yüklenmez ve gecikme düşer. Cache davranışını Cache-Control ve ETag gibi başlıklarla yönetirim; statik dosyalara hash'li isim verip uzun süre cache'lerim. Kişisel veri içeren cevaplarda private veya no-store kullanır, paylaşılan cache'e girmesini engellerim.`,
[`Kişisel cevabı public cache'e koymak.`,`Cache'i purge ile yönetmeye çalışmak (versiyon yerine).`,`CDN'nin dinamik yükü çözeceğini sanmak.`,`Cache başlıklarını ayarlamamak.`],
[`caching`,`proxy`,`http`,`loadbalancing`,`secheaders`],
[Q(`Hash'li dosya adı neden iyi?`,[`Yeni sürümde yeni ad, eski cache sorun çıkarmaz`,`Daha kısa`,`Şifreler`,`DNS hızlanır`],0,`Cache busting.`),
Q(`Kişisel not API cevabı için uygun başlık?`,[`private, no-store`,`public, max-age=1y`,`immutable`,`s-maxage=1y`],0,`Paylaşılan cache'e girmemeli.`),
Q(`304 ne demektir?`,[`Değişmedi, cache'i kullan`,`Bulunamadı`,`Yetki yok`,`Sunucu hatası`],0,`Koşullu istek.`),
Q(`CDN neyi azaltır?`,[`Gecikme ve origin yükü`,`Disk`,`Kod`,`DNS kayıtları`],0,`Edge cache sayesinde.`),
Q(`ETag ne içindir?`,[`Kaynağın sürüm işareti`,`Şifre`,`IP`,`Sertifika`],0,`Koşullu isteklerde.`)]),

queues: mk('m4',3,`Queue Systems, Message Brokers, RabbitMQ ve Kafka`,`Queue Systems, Message Brokers, RabbitMQ & Kafka`,
`Ağır veya yavaş işleri arka plana alıp servisleri birbirinden ayırarak ani yükü yumuşatır.`,
`Restoranda garson siparişi mutfağa fişle iletir; müşteri yemeğin hazırlanmasını masada beklemez. Fişler sıraya girer, aşçılar kendi hızında alır. Yoğunlukta sıra uzar ama sistem çökmez.`,
T(`Producer mesaj üretir, broker saklar/dağıtır, consumer işler. Faydalar: ayrıştırma, yük dengeleme (backpressure), ani yükü tamponlama, tekrar deneme.`,
`Teslimat garantileri: at-most-once, at-least-once (en yaygın; yinelenen mesaj olabilir → idempotent consumer), exactly-once (zor/özel koşullu).`,
`Ack: consumer işi bitirince onaylar, onaylanmazsa mesaj yeniden teslim edilir. Zehirli mesaj için dead-letter queue (DLQ) ve tekrar sayısı sınırı kullan.`,
`RabbitMQ: geleneksel mesaj aracı; exchange → queue yönlendirmesi, consumer ack, routing esnekliği, görev kuyrukları için uygundur.`,
`Kafka: dağıtık, kalıcı olay günlüğü (log); topic'ler partition'lara bölünür, consumer group ile paralel tüketim, offset ile okuma konumu, belirli süre/boyut boyunca saklama (replay mümkün). Sıralama garantisi partition içindedir. Yüksek hacimli olay akışları için uygundur.`,
`Hangisi? Basit görev kuyruğu/yönlendirme: RabbitMQ veya Redis tabanlı kuyruk; yüksek hacimli olay akışı/yeniden oynatma: Kafka.`),
`Not açıklanınca 20.000 öğrenciye e-posta/push gönderilecek: doğrudan döngüyle gönderme isteği kilitler. Notlar kaydedilirken mesajlar kuyruğa yazılır, işçi süreçler kendi hızında gönderir, başarısız olanlar yeniden denenir.`,
C(`js`,`İdempotent consumer (sözde kod)`,`// Mesaj iki kez gelebilir -> işlenmiş mi diye bak
consumer.on('message', async (msg) => {
  const { eventId, studentId } = JSON.parse(msg.body);
  const inserted = await db.query(
    'INSERT INTO processed_events(event_id) VALUES ($1) ON CONFLICT DO NOTHING RETURNING 1', [eventId]);
  if (inserted.rowCount === 0) return msg.ack();     // zaten işlendi
  try { await sendNotification(studentId); msg.ack(); }
  catch (e) { msg.retryLater(); /* N denemeden sonra DLQ */ }
});`),
`Yoğun dönemlerde sistemi ayakta tutan yapı taşı; "kuyruk neden?" mülakatta sık gelir.`,
`Message queue neden kullanılır? RabbitMQ ile Kafka arasındaki fark nedir?`,
`Kuyruk, yavaş veya ağır işleri asenkron hale getirip üretici ve tüketiciyi ayırır, ani yükü tamponlar ve yeniden denemeyi kolaylaştırır. Teslimat genelde at-least-once olduğu için consumer idempotent olmalı, başarısız mesajlar için DLQ gerekir. RabbitMQ esnek yönlendirmeli bir mesaj aracıdır ve görev kuyruğu için uygundur; Kafka ise partition'lı, kalıcı bir olay günlüğüdür ve yüksek hacimli akış ile mesajları yeniden oynatma gerektiren senaryolara uygundur.`,
[`Kuyruğu eklemek ama idempotency düşünmemek.`,`DLQ ve izleme olmaması.`,`Kuyruk uzunluğunu izlememek.`,`Her ihtiyaç için Kafka seçmek.`],
[`microservices`,`redis`,`concurrency`,`eda`,`traffic`],
[Q(`At-least-once teslimat ne gerektirir?`,[`İdempotent tüketici`,`Hiçbir şey`,`Daha çok disk`,`DNS`],0,`Yinelenen mesaj olabilir.`),
Q(`DLQ nedir?`,[`Tekrar denemelerden sonra işlenemeyen mesajların gittiği kuyruk`,`Hızlı kuyruk`,`DNS`,`Log`],0,`Dead-letter queue.`),
Q(`Kafka'da sıralama garantisi nerede?`,[`Partition içinde`,`Tüm topic'te`,`Hiçbir yerde`,`Consumer'da`],0,`Partition anahtarıyla sıra korunur.`),
Q(`Kuyruğun yoğunlukta faydası?`,[`Ani yükü tamponlar`,`Veritabanını siler`,`Şifreler`,`Hız limitsiz`],0,`Backpressure/tampon.`),
Q(`Zehirli mesaj nasıl ele alınır?`,[`Deneme sınırı + DLQ`,`Sonsuz döngü`,`Silmek`,`Yok saymak`],0,`Sistemi tıkamaz.`)]),

concurrency: mk('m4',3,`Concurrency`,`Concurrency, Race Conditions & Locking`,
`Aynı anda çalışan işlemlerin ortak veriye erişirken doğru ve hızlı kalmasını sağlayan kavramları açıklar.`,
`Bir banka hesabından iki kişi aynı anda para çekerse ne olur? Biri bakiyeyi 100 görür, diğeri de 100 görür, ikisi de 100 çeker. Eşzamanlılık, bu kazaları önleyecek kuralları bilmektir.`,
T(`Concurrency (eşzamanlılık): birçok işi aynı zaman diliminde ilerletmek; parallelism: gerçekten aynı anda çalıştırmak (çok çekirdek).`,
`Modeller: çok iş parçacığı (thread), çok süreç, asenkron olay döngüsü (Node.js: tek iş parçacığı, I/O non-blocking; CPU-yoğun iş döngüyü bloklar → worker thread/ayrı süreç).`,
`Race condition: sonuç işlerin zamanlamasına bağlı. Kritik bölüm kilit, atomik işlem veya veritabanı kısıtı ile korunur.`,
`Kilitleme: pessimistic (önce kilitle, SELECT FOR UPDATE), optimistic (sürüm numarasıyla çakışmayı yakala, çakışırsa tekrar dene). Çakışma azsa optimistic verimlidir.`,
`Deadlock: işlemler birbirinin kilidini bekler; kilitleri aynı sırada al, süreyi kısa tut, zaman aşımı ve tekrar deneme kullan.`,
`Dağıtık ortamda uygulama içi kilit yetmez; DB kilidi/kısıtı veya dağıtık kilit (dikkatle) gerekir. Çözümün temeli idempotency'dir.`),
`Aynı öğrenci "kayıt ol" butonuna iki kez basarsa veya iki sekmeden istek yollarsa çift kayıt olmamalı: UNIQUE kısıt + idempotency anahtarı.`,
C(`sql`,`Optimistic locking (sürüm sütunuyla)`,`-- Okurken version bilgisini al: version = 7
UPDATE courses
   SET quota_left = quota_left - 1, version = version + 1
 WHERE id = 7 AND version = 7;          -- başkası değiştirdiyse 0 satır etkilenir
-- rowcount = 0 ise: yeniden oku ve tekrar dene (veya hata dön)`),
`Yoğun trafikte hataların çoğu eşzamanlılıktan gelir; test ortamında görünmez.`,
`Race condition nedir? Nasıl önlersiniz?`,
`Race condition, sonucun işlemlerin zamanlamasına bağlı olduğu ve ortak veri üzerinde bir kontrol-sonra-işlem boşluğu bulunan durumdur; örneğin kontenjan kontrol edilip sonra düşürülürken iki işlemin araya girmesi. Önlemek için işlemi atomik yaparım (koşullu UPDATE, transaction), gerekirse satır kilidi veya optimistic locking kullanırım ve veritabanı kısıtlarını (UNIQUE) son savunma olarak koyarım. İstemci tekrarları için idempotency anahtarı kullanırım.`,
[`Kontrol-sonra-işlem desenini atomik yapmamak.`,`Uygulama içi kilidin çok sunuculu ortamda yeterli olduğunu sanmak.`,`Node.js'te CPU-yoğun işi ana döngüde çalıştırmak.`,`Kilit sırasını rastgele almak.`],
[`acid`,`deadlock`,`queues`,`courseselect`,`rest`],
[Q(`Race condition'ı önlemenin güvenilir yolu?`,[`Atomik işlem/DB kısıtı`,`Sleep koymak`,`Sunucuyu yeniden başlatmak`,`Daha çok log`],0,`Kontrol ve işlem tek adımda.`),
Q(`Optimistic locking neye dayanır?`,[`Sürüm numarası kontrolüne`,`Her zaman kilide`,`DNS'e`,`Cache'e`],0,`Çakışmada tekrar dener.`),
Q(`Node.js'te CPU-yoğun iş neden sorun?`,[`Olay döngüsünü bloklar`,`Disk dolar`,`DNS bozulur`,`Hiç sorun olmaz`],0,`Tek iş parçacıklı döngü.`),
Q(`Deadlock'ı azaltmanın yolu?`,[`Kilitleri aynı sırada almak`,`Rastgele sıra`,`Kilit tutmak`,`Uzun transaction`],0,`Döngüsel beklemeyi önler.`),
Q(`Concurrency ile parallelism farkı?`,[`Biri aynı anda ilerletme, diğeri gerçekten aynı anda çalıştırma`,`Fark yok`,`Biri sadece ağ`,`Biri sadece disk`],0,`Kavramlar farklıdır.`)]),

perftest: mk('m4',3,`Load Testing, Bottleneck Analizi ve Profiling`,`Load/Stress Testing, Bottleneck Analysis & Performance Profiling`,
`Sistemin gerçek kapasitesini ölçmeyi, darboğazı bulmayı ve kodun hangi kısmının yavaş olduğunu görmeyi sağlar.`,
`Köprünün dayanıklılığını denemek gibi: önce normal trafikle (load), sonra kırılana kadar (stress). Profiling ise arabanın motorunu açıp hangi parçanın fazla ısındığına bakmaktır.`,
T(`Test türleri: load (beklenen yük), stress (limitin ötesi, nerede ve nasıl bozulur), spike (ani sıçrama), soak/endurance (uzun süre; bellek sızıntısı).`,
`Metrikler: throughput (istek/sn), gecikme yüzdelikleri p50/p95/p99 (ortalama yanıltıcıdır), hata oranı, kaynak kullanımı (CPU, bellek, I/O, bağlantı havuzu).`,
`Araçlar: k6, JMeter, Locust, wrk. Gerçekçi senaryo (giriş → liste → detay) ve gerçekçi veri hacmi şart; boş DB ile test yanıltır. Üretimi değil staging'i test et (yetkisiz üretim testi yapma).`,
`Bottleneck yaklaşımı: ölç → en yavaş/en doygun kaynağı bul (USE: utilization, saturation, errors) → tek değişiklik yap → tekrar ölç. Sistem en yavaş halkası kadar hızlıdır.`,
`Profiling: CPU/bellek profili, flame graph; yavaş sorgu logu; trace. Önce tahmin değil ölçüm.`,
`Little yasası sezgisi: eşzamanlı istek ≈ istek hızı × ortalama yanıt süresi.`),
`Kayıt günü hedefi: 5.000 eşzamanlı kullanıcıda p95 < 800 ms, hata < %1. Yük testi DB bağlantı havuzunun 400 kullanıcıda tükendiğini gösterir; sorgular optimize edilip havuz ayarı değişir, test tekrarlanır.`,
C(`js`,`k6 yük testi senaryosu`,`import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '2m', target: 200 },   // yavaşça artır
    { duration: '5m', target: 200 },   // sabit yük
    { duration: '1m', target: 0 },
  ],
  thresholds: { http_req_duration: ['p(95)<800'], http_req_failed: ['rate<0.01'] },
};
export default function () {
  const r = http.get('https://staging.example.edu.tr/api/v1/courses?term=2026-fall');
  check(r, { 'status 200': (x) => x.status === 200 });
  sleep(1);
}`),
`"Sistem 10.000 kullanıcıya dayanır mı?" sorusuna iddia değil ölçümle cevap vermeyi gösterir.`,
`Bir sistemin kapasitesini nasıl ölçersiniz? Darboğazı nasıl bulursunuz?`,
`Staging'de gerçekçi veri ve kullanıcı senaryosuyla load ve stress testleri yaparım; throughput, p95/p99 gecikme ve hata oranını izlerim. Yük arttıkça hangi kaynak doyuyor diye CPU, bellek, disk, bağlantı havuzu ve DB sorgularına bakarım; profiling ve yavaş sorgu loglarıyla darboğazı kanıtlarım. Tek bir değişiklik yapıp testi tekrarlarım. Sonucu "şu yükte şu süre ve şu darboğaz" şeklinde raporlarım.`,
[`Ortalama süreye bakıp p95/p99'u görmemek.`,`Boş veritabanıyla test etmek.`,`Birden çok şeyi aynı anda değiştirmek.`,`İzinsiz canlı sistemi yüklemek.`],
[`loadbalancing`,`connpool`,`indexing`,`monitoring`,`rca`],
[Q(`Neden p95/p99 gecikme izlenir?`,[`Ortalama yavaş istekleri gizler`,`Daha kolay`,`Zorunlu`,`Disk için`],0,`Kuyruk uçları kullanıcı deneyimini belirler.`),
Q(`Stress test neyi amaçlar?`,[`Limitin ötesinde sistemin nasıl bozulduğunu görmek`,`Normal yük`,`Güvenlik`,`Yedek`],0,`Kırılma noktasını bulur.`),
Q(`Bottleneck analizinde doğru sıra?`,[`Ölç, bul, tek değişiklik, tekrar ölç`,`Tahmin et, sunucu ekle`,`Yeniden yaz`,`Bekle`],0,`Kanıta dayalı.`),
Q(`Soak testi neyi yakalar?`,[`Bellek sızıntısı gibi uzun vadeli sorunları`,`DNS`,`Parola`,`CSS hataları`],0,`Uzun süreli sabit yük.`),
Q(`Yük testinde veri hacmi neden önemli?`,[`Boş DB gerçeği yansıtmaz`,`Önemsiz`,`Sadece güvenlik`,`Yazı tipi`],0,`İndeks/plan davranışı değişir.`)]),

monitoring: mk('m5',2,`Logging, Metrics, Tracing, Health Check ve Alerting`,`Logging, Metrics, Distributed Tracing, Health Checks, Alerting & Resource Monitoring`,
`Sistemin ne yaptığını gözlemlemek, sorunu erken fark etmek ve doğru kişiyi doğru zamanda uyarmak için gereken temel pratikler.`,
`Arabanın göstergeleri: hız (metrik), kaza kaydı kamerası (log), yolculuğun hangi yolu izlediği (trace), kontak açılıyor mu (health check), kırmızı ışık yanması (alarm).`,
T(`Üç sütun: Logs (olay kaydı, ne oldu), Metrics (zaman serisi sayılar, ne kadar), Traces (bir isteğin servisler arası yolu).`,
`Yapılandırılmış (JSON) log, her istekte correlation/request ID, seviye (ERROR/WARN/INFO), parola/token/kişisel veri loglama. Log yönetimi: merkezi toplama, saklama süresi, döndürme (rotation).`,
`Metrik türleri: counter (sadece artar: istek sayısı), gauge (anlık: bellek), histogram (dağılım: gecikme).`,
`Health check: liveness (süreç yaşıyor mu → restart kararı), readiness (trafiğe hazır mı → LB kararı). Derin kontrol bağımlılıkları da sınar ama kaskad hatalarına dikkat.`,
`Kaynak izleme: CPU (load average vs kullanım, iowait), bellek (kullanılabilir bellek, swap), disk (doluluk, %util, gecikme, inode), ağ (bant genişliği, hata/drop).`,
`Alarm: kullanıcıyı etkileyen belirtilere (hata oranı, gecikme, erişilemezlik) alarm kur, her CPU artışına değil; eşik + süre; sahibi ve runbook'u olsun. Alarm yorgunluğu gerçek alarmları kaçırtır.`,
`Error tracking: istisnaları gruplayıp sürümle ilişkilendiren araçlar (örn. Sentry türü).`,
`Uptime monitoring: dışarıdan, gerçek kullanıcı yolundan sentetik kontrol.`),
`Gece 03:00 disk %95 dolu alarmı gelir; runbook "logları temizle + logrotate'i düzelt" der. Alarm sabah kullanıcılar etkilenmeden önce yakalanmıştır.`,
C(`js`,`Yapılandırılmış log ve health endpoint`,`function log(level, msg, extra = {}) {
  console.log(JSON.stringify({ ts: new Date().toISOString(), level, msg, ...extra }));
}
app.use((req, res, next) => {
  req.id = req.headers['x-request-id'] || crypto.randomUUID();
  res.on('finish', () => log('info', 'request', { id: req.id, path: req.path, status: res.statusCode }));
  next();
});
app.get('/healthz', (req, res) => res.sendStatus(200));         // liveness
app.get('/readyz', async (req, res) => {                          // readiness
  try { await db.query('SELECT 1'); res.sendStatus(200); } catch { res.sendStatus(503); }
});

// Linux hızlı bakış: vmstat 1 5 | iostat -x 1 3 | free -h | df -h | df -i`),
`İzleme, olay yönetiminin ve kök neden analizinin yakıtıdır; mülakatta "nasıl fark edersin?" sorusunun cevabıdır.`,
`Monitoring ve observability'yi nasıl kurarsınız? İyi bir alarm nasıl olmalı?`,
`Log, metrik ve trace'i birlikte kurarım: yapılandırılmış ve merkezi loglar (request ID ile), RED/USE metrikleri, kritik yolda dağıtık izleme. Liveness ve readiness kontrolleri ve dışarıdan uptime izleme eklerim. İyi alarm kullanıcıyı etkileyen bir belirtiye (hata oranı, gecikme, erişilemezlik) bağlıdır, eşik ve süreyle tanımlanır, sahibi ve runbook'u vardır, gürültü üretmez. Her alarm sonrası ayarlarım.`,
[`Her şeyi loglayıp hassas veriyi sızdırmak.`,`Sadece nedene (CPU) alarm kurup belirtiyi izlememek.`,`Alarm yorgunluğu.`,`Health check'in sadece 200 dönmesi (gerçekte bağımlılığı sınamıyor).`],
[`rca`,`prometheus`,`healthchecks`,`perftest`,`incident`],
[Q(`Counter metriği örneği?`,[`Toplam istek sayısı`,`Anlık bellek`,`Sıcaklık`,`Disk boyutu`],0,`Sadece artar.`),
Q(`Readiness probe neyi belirler?`,[`Trafiğe hazır olup olmadığını`,`Parolayı`,`DNS'i`,`Disk türünü`],0,`LB/K8s trafik yönlendirmesi.`),
Q(`İyi alarm neye bağlanmalı?`,[`Kullanıcıyı etkileyen belirtiye`,`Her CPU dalgalanmasına`,`Rastgele`,`Hiçbir şeye`],0,`Semptom bazlı.`),
Q(`Loglarda neyi YAZMAMALISIN?`,[`Parola/token/kişisel veri`,`Request ID`,`Zaman damgası`,`Seviye`],0,`KVKK ve güvenlik.`),
Q(`Distributed tracing ne gösterir?`,[`Bir isteğin servisler arası yolu ve süresi`,`Disk doluluğunu`,`Şifreyi`,`DNS kaydını`],0,`Yavaş halkayı bulur.`)]),

promgrafana: mk('m5',2,`Prometheus, Grafana ve ELK Stack`,`Prometheus, Grafana & ELK Stack`,
`Metrik toplama/uyarı (Prometheus), görselleştirme (Grafana) ve log arama/analizi (ELK) araçlarını tanıtır.`,
`Prometheus: sürekli nabız ölçen hemşire. Grafana: nabzı ekranda gösteren monitör. ELK: tüm hasta notlarını arayıp bulabildiğin dosya arşivi.`,
T(`Prometheus: çekme (pull) modelli zaman serisi veritabanı; hedeflerden /metrics uç noktasını periyodik scrape eder. Exporter'lar (node_exporter: sunucu metrikleri) ve uygulama kütüphaneleri metrik yayınlar. Sorgu dili PromQL; Alertmanager alarmları gruplar/yönlendirir.`,
`Etiket (label) kardinalitesi: user_id gibi sınırsız değerli etiketler bellek şişirir.`,
`Grafana: Prometheus, Loki, Elasticsearch ve birçok kaynaktan veri okuyan pano ve alarm aracı.`,
`ELK: Elasticsearch (arama/analiz motoru), Logstash (log işleme/aktarım), Kibana (görselleştirme); sıklıkla Beats (hafif toplayıcılar) ile birlikte "Elastic Stack". Log toplama, arama, hata analizi için.`,
`Metrik vs log: metrik ucuz ve trendler için, log ayrıntılı ve olay bazlıdır; ikisi birlikte kullanılır.`,
`Güvenlik: panolar ve log arşivleri hassas veri içerebilir; erişimi kısıtla.`),
`Grafana panosunda "5xx hata oranı", "p95 gecikme", "DB bağlantı havuzu doluluğu" ve "CPU" yan yana durur; sınav gününde kayıt başladığında anomali hemen görülür. Hata araştırması için Kibana'da request ID ile ilgili loglar aranır.`,
C(`yaml`,`Prometheus scrape ve PromQL örnekleri`,`# prometheus.yml
scrape_configs:
  - job_name: obis-app
    scrape_interval: 15s
    static_configs:
      - targets: ['10.20.1.11:3000', '10.20.1.12:3000']
  - job_name: node
    static_configs:
      - targets: ['10.20.1.11:9100']

# PromQL (örnek metrik adları uygulamaya göre değişir)
# 5xx oranı:       sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))
# p95 gecikme:     histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (le))
# CPU kullanımı:   1 - avg(rate(node_cpu_seconds_total{mode="idle"}[5m]))`),
`Bu araçlar sektörde yaygın; hiç kullanmadıysan bile ne işe yaradıklarını anlatabilmek beklenir.`,
`Prometheus ve Grafana ilişkisi nedir? ELK ne için kullanılır?`,
`Prometheus metrikleri düzenli aralıkla hedeflerden çekip zaman serisi olarak saklar, PromQL ile sorgulanır ve Alertmanager ile alarm üretir. Grafana bu verileri panolarda görselleştirir. ELK ise Elasticsearch, Logstash ve Kibana ile logları toplayıp aranabilir hale getirir; yani metrikler trend ve alarm için, loglar ise bir olayın ayrıntılarını bulmak için kullanılır. İkisini birlikte kullanırım.`,
[`Etiketlerde yüksek kardinalite.`,`Logları merkezileştirmeden sunucu sunucu dolaşmak.`,`Panoyu sadece süs olarak yapıp alarm kurmamak.`,`Hassas veriyi log arşivinde korumasız bırakmak.`],
[`monitoring`,`rca`,`logging`,`alerting`,`perftest`],
[Q(`Prometheus veri toplama modeli?`,[`Pull (scrape)`,`Sadece push`,`E-posta`,`Dosya kopyalama`],0,`/metrics uç noktasını çeker.`),
Q(`Grafana ne yapar?`,[`Verileri görselleştirir`,`DNS çözer`,`Yedek alır`,`Kod derler`],0,`Pano ve alarm.`),
Q(`ELK'deki K ne?`,[`Kibana`,`Kafka`,`Kerberos`,`Kubernetes`],0,`Görselleştirme/arama arayüzü.`),
Q(`Yüksek kardinalite etiket sorunu?`,[`Bellek/performans sorunu`,`Güvenlik duvarı`,`DNS`,`Hiçbiri`],0,`user_id gibi etiketler çok seri üretir.`),
Q(`Metrik ile log farkı?`,[`Metrik sayısal trend, log olay ayrıntısı`,`Aynıdır`,`Log sayısaldır`,`Metrik metindir`],0,`Birlikte kullanılır.`)])

});
Object.assign(window.LESSON_ALIAS,{postgres:'sql',mysql:'sql',reldb:'sql',crud:'sql',join:'sql',readreplica:'replication',migration:'dbmigration',backup:'rpo',backupstrat:'rpo',faulttol:'rpo',redundancy:'rpo',brokers:'queues',rabbitmq:'queues',kafka:'queues',bottleneck:'perftest',loadtest:'perftest',stresstest:'perftest',profiling:'perftest',logging:'monitoring',metrics:'monitoring',tracing:'monitoring',healthchecks:'monitoring',uptime:'monitoring',alerting:'monitoring',errortracking:'monitoring',cpuram:'monitoring',diskio:'monitoring',prometheus:'promgrafana',grafana:'promgrafana',elk:'promgrafana',virtualization:'docker'});
})();
