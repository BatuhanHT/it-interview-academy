(function(){
const Q=(q,o,a,e)=>({q,o,a,e});
const T=(intro,...b)=>[intro,...b.map(x=>'• '+x)].join('\n');
const C=(lang,caption,text)=>({lang,caption,text});
const mk=(module,level,title,en,purpose,simple,technical,example,code,why,question,answer,pitfalls,related,quiz)=>({module,level,title,en,purpose,simple,technical,example,diagram:null,code,why,question,answer,pitfalls,related,quiz});
Object.assign(window.LESSONS,{

tcpip: mk('m1',1,`TCP/IP, OSI Modeli ve Portlar`,`TCP/IP, OSI Model, Ports & Protocols`,
`Ağ iletişiminin katmanlara ayrılmış modelini ve servislerin hangi port/protokolle konuştuğunu açıklar.`,
`Mektup göndermek gibi: zarfa yazarsın (uygulama), posta kutusuna bırakırsın (taşıma), postane yönlendirir (ağ), kamyon yolda taşır (fiziksel). Her katman sadece kendi işine bakar. Port ise apartmandaki daire numarasıdır: IP adresi binayı, port ise o binadaki servisi bulur.`,
T(`OSI 7 katmanlı bir referans modeldir; internet pratiğinde TCP/IP (4 katman) kullanılır.`,
`OSI: 7 Application, 6 Presentation, 5 Session, 4 Transport, 3 Network, 2 Data Link, 1 Physical. TCP/IP: Application, Transport, Internet, Link.`,
`Katman eşlemesi: HTTP/DNS/SSH (L7), TCP/UDP (L4), IP/ICMP/yönlendirme (L3), Ethernet/MAC/switch/VLAN (L2), kablo/Wi-Fi sinyali (L1).`,
`TCP: bağlantı yönelimli, sıralı ve güvenilir (yeniden iletim, akış kontrolü). 3-way handshake: SYN → SYN-ACK → ACK. UDP: bağlantısız, hafif, garanti yok (DNS sorguları, video, QUIC altyapısı).`,
`Port 0-65535. Yaygın: 22 SSH, 25/587 SMTP, 53 DNS, 80 HTTP, 443 HTTPS, 389 LDAP / 636 LDAPS, 3306 MySQL, 5432 PostgreSQL, 6379 Redis, 3389 RDP.`,
`Encapsulation: veri aşağı inerken her katman kendi başlığını ekler; alıcıda tersine açılır.`,
`Sorun gidermede katman düşünmek aramayı daraltır: "ping çalışıyor (L3) ama web açılmıyor" → sorun L4-L7'dedir.`),
`Sunucu odasındaki PostgreSQL yalnızca uygulama sunucularının 5432 portuna erişmesine izin verecek şekilde güvenlik duvarında kapatılır; öğrenci ağından 5432'ye erişim olmamalıdır.`,
C(`bash`,`Dinleyen portları ve bağlantıları incele`,`# Bu makinede hangi servis hangi portta dinliyor?
ss -tulpn

# Uzak sunucuda port açık mı? (TCP)
nc -zv db1.example.edu.tr 5432

# 443 trafiğini yakala (yetkili ve izinli ortamda!)
sudo tcpdump -i eth0 -nn port 443 -c 20

# Handshake'i görmek için: Flags [S] -> [S.] -> [.]`),
`Mülakatta "bir istek nasıl gider?" ve "bu servis hangi portta?" sorularının zemini burasıdır.`,
`TCP ile UDP arasındaki fark nedir? OSI modeli pratikte neye yarar?`,
`TCP bağlantı yönelimli ve güvenilirdir: 3-way handshake ile bağlantı kurar, sıralama ve yeniden iletim sağlar. UDP bağlantısızdır, garanti vermez ama düşük gecikmelidir; DNS sorguları gibi küçük ve hızlı işlemlerde kullanılır. OSI modeli bir sorun gidermede alt katmandan üste sistematik ilerlememi sağlar: kablo/IP → yönlendirme → port/servis → uygulama. Örneğin ping başarılı ama curl başarısızsa sorunun L4-L7'de, yani port, firewall veya servis tarafında olduğunu düşünürüm.`,
[`OSI'yi ezberleyip pratik sorun gidermeyle bağlayamamak.`,`UDP'nin "kötü" olduğunu sanmak.`,`Ping'in başarılı olmasını servisin çalıştığı sanmak.`,`Portları ezberleyip hangi servisin dışarıya açılması gerektiğini düşünmemek.`],
[`dns`,`http`,`firewall`,`nettrouble`,`subnetting`],
[Q(`TCP bağlantısı kurulurken doğru sıra hangisidir?`,[`SYN, SYN-ACK, ACK`,`ACK, SYN, FIN`,`GET, POST, OK`,`DISCOVER, OFFER, REQUEST`],0,`3-way handshake.`),
Q(`HTTPS varsayılan portu nedir?`,[`80`,`22`,`443`,`8443`],2,`443/TCP.`),
Q(`Aşağıdakilerden hangisi L3 (Network) katmanı ile ilgilidir?`,[`IP adresleme ve yönlendirme`,`MAC adresi`,`HTTP`,`Kablo tipi`],0,`IP ve router L3'tür.`),
Q(`DNS sorguları genellikle hangi protokolle gönderilir?`,[`UDP/53`,`TCP/80`,`ICMP`,`SSH`],0,`Yanıt büyükse veya zone transfer için TCP/53.`),
Q(`ping çalışıyor ama uygulamaya bağlanılamıyor. En olası katman?`,[`L1 fiziksel`,`L3 IP erişimi yok`,`L4-L7: port/firewall/servis`,`DNS kökleri`],2,`IP erişimi var, servis katmanında sorun aranır.`)]),

dhcp: mk('m1',1,`DHCP`,`Dynamic Host Configuration Protocol`,
`Cihazlara IP adresi, subnet maskesi, gateway ve DNS bilgilerini otomatik dağıtır.`,
`Otele girince resepsiyon sana oda numarası verir. DHCP de ağa bağlanan cihaza "senin adresin bu, çıkış kapısı şu, rehber şu" der. Elle tek tek ayarlamak zorunda kalmazsın.`,
T(`DHCP, UDP üzerinde (sunucu 67, istemci 68) çalışır.`,
`DORA: Discover (istemci broadcast), Offer, Request, Acknowledge.`,
`Kiralama (lease): adres süreli verilir, süre dolmadan yenilenir. Havuz tükenirse yeni cihaz adres alamaz.`,
`Verilen seçenekler: IP, maske, default gateway, DNS sunucuları, domain adı.`,
`Reservation: belirli MAC'e hep aynı IP (yazıcılar, kameralar). Sunucular için genelde statik IP.`,
`DHCP relay: istemci ve sunucu farklı subnet'teyse router broadcast'i sunucuya iletir.`,
`Riskler: sahte (rogue) DHCP sunucusu, havuz tükenmesi. Switch'te DHCP snooping ile güvenilmeyen portlardaki DHCP cevapları engellenir.`,
`169.254.x.x adresi (APIPA/link-local) → cihaz DHCP'den adres alamadı demektir.`),
`Derslik Wi-Fi'ında lease süresi uzun ve havuz küçükse, öğrenciler bağlanamaz: telefonlar eski lease'leri tutar. Kısa lease ve büyük havuz (/22 gibi) çözer.`,
C(`bash`,`Lease durumu ve sorun giderme`,`# Linux
ip addr show eth0
sudo dhclient -r eth0 && sudo dhclient -v eth0     # bırak ve yeniden al

# Windows
# ipconfig /release
# ipconfig /renew
# ipconfig /all   (DHCP sunucusu, lease başlangıç/bitiş)

# ISC dhcpd örnek scope
# subnet 10.20.16.0 netmask 255.255.240.0 {
#   range 10.20.16.50 10.20.31.200;
#   option routers 10.20.16.1;
#   option domain-name-servers 10.0.0.53, 10.0.0.54;
#   default-lease-time 3600;
# }`),
`"İnternete bağlanamıyorum" şikâyetlerinin ilk kontrol noktalarından biridir.`,
`Bir kullanıcı ağa bağlanıyor ama 169.254.x.x adresi alıyor. Ne düşünürsünüz?`,
`169.254.x.x, cihazın DHCP'den adres alamadığı ve kendi kendine link-local adres atadığı anlamına gelir. Önce kablo/Wi-Fi bağlantısını ve doğru VLAN'da olduğunu kontrol ederim. Sonra DHCP sunucusunun çalıştığına, havuzda boş adres kalıp kalmadığına ve farklı subnet ise DHCP relay yapılandırmasına bakarım. DHCP snooping veya sahte DHCP şüphesi varsa switch loglarını incelerim. Başka cihazlar adres alabiliyorsa sorun muhtemelen o porta/cihaza özgüdür.`,
[`DORA'yı bilip lease ve relay konusunu bilmemek.`,`Sunucuları DHCP ile dinamik IP'ye bırakmak.`,`Rogue DHCP riskini düşünmemek.`,`Havuz boyutunu kullanıcı yoğunluğuna göre planlamamak.`],
[`dns`,`gateway`,`subnetting`,`vlan`,`nettrouble`],
[Q(`DORA ne anlama gelir?`,[`Discover, Offer, Request, Acknowledge`,`Domain, Origin, Route, Address`,`Deny, Open, Reject, Allow`,`Data, Order, Retry, Ack`],0,`DHCP adres alma adımları.`),
Q(`169.254.x.x adresi neyi gösterir?`,[`DHCP'den adres alınamadı`,`Sunucu adresi`,`Public IP`,`VPN`],0,`APIPA/link-local.`),
Q(`DHCP relay neden gerekir?`,[`İstemci ve DHCP sunucusu farklı subnet'teyse broadcast'i iletmek için`,`DNS hızlandırmak için`,`Şifrelemek için`,`Port açmak için`],0,`Broadcast router'ı geçmez.`),
Q(`Rogue DHCP'ye karşı switch özelliği hangisidir?`,[`DHCP snooping`,`Port mirroring`,`STP`,`NAT`],0,`Güvenilmeyen portlardan gelen DHCP cevapları engellenir.`),
Q(`DHCP hangi bilgileri dağıtmaz?`,[`Gateway`,`DNS sunucusu`,`Kullanıcı parolası`,`Subnet maskesi`],2,`Parola DHCP'nin işi değil.`)]),

l2l3: mk('m1',2,`Switching, VLAN, Routing ve Default Gateway`,`Switching, VLAN, Routing & Default Gateway`,
`Aynı ağ içindeki (L2) ve ağlar arasındaki (L3) paket akışını ve ağ izolasyonunu açıklar.`,
`Switch bir apartmanın içindeki kapıcıdır: aynı bina içinde kim hangi dairede biliyor. Router mahalleleri birbirine bağlayan yol tabelalarıdır. VLAN, aynı binada sanki ayrı binalarmış gibi bölümler yapmaktır. Default gateway ise "bilmediğin adres için çıkış kapısı"dır.`,
T(`Switch (L2): MAC adres tablosuna bakarak çerçeveyi yalnızca ilgili porta yollar; bilinmeyen/broadcast ise tüm porta. ARP, IP'den MAC bulmak için kullanılır.`,
`VLAN (802.1Q): fiziksel switch'i mantıksal ağlara böler; her VLAN ayrı broadcast domain'dir. Access port tek VLAN, trunk port birden çok VLAN taşır (etiketli).`,
`VLAN'lar arası konuşma router veya L3 switch ile (inter-VLAN routing) ve genelde firewall/ACL kontrolüyle olur.`,
`Routing (L3): yönlendirme tablosunda en uzun prefix eşleşmesi (longest prefix match) kazanır. 0.0.0.0/0 default route'tur.`,
`Statik rota basit ve öngörülebilir; dinamik protokoller (OSPF kurum içi, BGP internet/ISP) rota değişimini otomatik öğrenir.`,
`Default gateway: istemcinin kendi subnet'i dışındaki hedefler için paketi verdiği router IP'si.`,
`Döngüler: yedekli switch bağlantılarında STP döngüyü (broadcast storm) önler.`,
`TTL her router'da bir azalır, sıfırlanınca paket düşer (traceroute bunu kullanır).`),
`Kampüste öğrenci, personel, sunucu ve kamera ağları ayrı VLAN'lardadır. Öğrenci VLAN'ından sunucu VLAN'ına yalnızca 443 izinlidir; yönetim VLAN'ına hiç yoktur.`,
C(`bash`,`Linux'ta L2/L3 durumuna bakmak`,`ip route                 # yönlendirme tablosu, default via ...
ip neigh                 # ARP tablosu (IP -> MAC)
ip -d link show          # VLAN arayüzleri (eth0.20 gibi)
traceroute 10.20.1.10    # hangi router'lardan geçiyor
ping -c3 <default-gateway>

# Örnek VLAN arayüzü oluşturma
sudo ip link add link eth0 name eth0.20 type vlan id 20
sudo ip addr add 10.20.20.5/24 dev eth0.20 && sudo ip link set eth0.20 up`),
`Ağ planlama, izolasyon ve "neden erişemiyoruz" analizlerinin temelidir.`,
`VLAN nedir ve neden kullanılır? Farklı VLAN'daki iki cihaz nasıl konuşur?`,
`VLAN, fiziksel bir switch altyapısını mantıksal, birbirinden izole broadcast domain'lerine bölmektir. Güvenlik izolasyonu, broadcast'i küçültme ve yönetim kolaylığı için kullanılır. Farklı VLAN'daki cihazlar doğrudan konuşamaz; trafik router veya L3 switch üzerinden (inter-VLAN routing) geçer ve bu noktada firewall/ACL kurallarıyla kontrol edilir. İstemci hedef kendi subnet'inde değilse paketi default gateway'e gönderir.`,
[`VLAN'ı ayrı fiziksel ağ sanmak.`,`VLAN'ın tek başına güvenlik duvarı yerine geçtiğini düşünmek.`,`Default gateway'in yanlış girilmesini (ve sonuçlarını) bilmemek.`,`Trunk ve access port farkını karıştırmak.`],
[`subnetting`,`routing`,`firewall`,`nat`,`tcpip`],
[Q(`Her VLAN neyi temsil eder?`,[`Ayrı bir broadcast domain`,`Ayrı bir DNS`,`Ayrı bir DHCP sunucusu zorunlu`,`Ayrı bir kablo`],0,`Mantıksal L2 ayrımı.`),
Q(`Birden çok VLAN'ı tek bağlantıda taşıyan port türü?`,[`Access`,`Trunk`,`Console`,`Loopback`],1,`802.1Q etiketli.`),
Q(`Yönlendirme tablosunda hangi rota seçilir?`,[`En uzun prefix eşleşen`,`En kısa prefix`,`Rastgele`,`En eski`],0,`Longest prefix match.`),
Q(`Hedef kendi subnet'inde değilse istemci paketi kime gönderir?`,[`DNS`,`Default gateway`,`DHCP`,`Broadcast`],1,`Çıkış kapısı gateway'dir.`),
Q(`ARP ne yapar?`,[`IP'den MAC adresi bulur`,`Alan adını çözer`,`Şifreler`,`Adres dağıtır`],0,`Aynı L2 ağında.`)]),

nat: mk('m1',2,`NAT, Firewall ve VPN`,`NAT, Firewall Rules & VPN`,
`Özel ağın internetle konuşmasını, trafiğin kurallarla filtrelenmesini ve uzaktan güvenli erişimi sağlar.`,
`NAT: şirketin santral numarası gibi, dışarıya tek numara görünür, içeride herkesin dahili numarası vardır. Firewall: kapıdaki güvenlik görevlisi, listede olmayan geçemez. VPN: evden okulun ağına şifreli bir tünel açmak.`,
T(`NAT (SNAT/PAT): özel IP'leri tek veya birkaç public IP'ye çevirir, durum tablosuyla cevapları doğru cihaza yollar. DNAT/port forwarding: dışarıdan gelen isteği içerideki sunucuya yönlendirir. NAT bir güvenlik önlemi değil, adres tasarrufudur.`,
`Firewall: stateless (paket bazlı) ve stateful (bağlantı durumunu izler). Kurallar yukarıdan aşağı işlenir, ilk eşleşme geçerlidir; temel politika: varsayılan reddet (default deny), gereken izni ver.`,
`DMZ: dışarıya açık servislerin iç ağdan ayrı konumlandığı bölge.`,
`VPN: remote access (kullanıcı-ağ) ve site-to-site (ağ-ağ). Protokoller: IPsec, OpenVPN, WireGuard. Split tunnel: yalnızca kurumsal trafik tünelden gider.`,
`VPN erişimi MFA ve en az yetkiyle verilmeli; VPN'e girmek her yere erişim anlamına gelmemeli.`,
`Kural yönetimi: gerekçe/sahip yazılı olsun, süreli istisnalar tarihle kapatılsın, eski kurallar temizlensin.`),
`Uzaktan çalışan Bilgi İşlem personeli VPN + MFA ile bağlanır, ama yalnızca yönetim ağındaki belirli sunuculara SSH yapabilir. Öğrenci ağından yönetim paneline erişim firewall'da kapalıdır.`,
C(`bash`,`ufw ve nftables ile temel kurallar`,`# ufw: varsayılan reddet, gerekeni aç
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow from 10.20.2.0/24 to any port 22 proto tcp   # sadece personel ağından SSH
sudo ufw allow 443/tcp
sudo ufw enable && sudo ufw status numbered

# DNAT (port yönlendirme) örneği - iptables
# iptables -t nat -A PREROUTING -p tcp --dport 443 -j DNAT --to-destination 10.20.1.11:443`),
`Altyapı güvenliğinin ilk katmanıdır; kural mantığı mülakatta sıkça senaryo olarak sorulur.`,
`NAT nedir? Stateful firewall'ın stateless'tan farkı nedir?`,
`NAT, özel IP adreslerini public adreslere çevirerek birçok cihazın az sayıda public IP ile internete çıkmasını sağlar; durum tablosu ile cevapları doğru cihaza döndürür. Güvenlik amacı değil adres tasarrufudur. Stateless firewall her paketi tek başına kurala göre değerlendirir; stateful firewall bağlantı durumunu izler, yani içeriden başlatılmış bir bağlantının cevabını otomatik kabul eder. Kural tasarımında varsayılan reddet, minimum izin ve her kuralın sahibini/gerekçesini yazmayı tercih ederim.`,
[`NAT'ı güvenlik duvarı sanmak.`,`"Any-any" kuralını geçici diye ekleyip unutmak.`,`Kural sırasının önemini bilmemek.`,`VPN ile içeri giren herkese tam erişim vermek.`],
[`vlan`,`vpn`,`ssh`,`leastpriv`,`fwrules`],
[Q(`Firewall için en güvenli temel politika?`,[`Default allow`,`Default deny`,`Sadece gelen allow`,`Kural yok`],1,`Gereken açıkça izinlenir.`),
Q(`PAT/SNAT ne yapar?`,[`Özel IP'leri public IP'ye çevirir`,`Şifreler`,`Alan adı çözer`,`Yedek alır`],0,`İç ağdan çıkış için.`),
Q(`Site-to-site VPN neyi bağlar?`,[`İki ağı`,`Bir kullanıcı ile bir telefonu`,`İki DNS'i`,`İki diski`],0,`Örn. iki kampüs.`),
Q(`Stateful firewall'ın özelliği?`,[`Bağlantı durumunu izler`,`Hiç kural tutmaz`,`Sadece UDP`,`İçerik şifreler`],0,`Dönüş trafiğini otomatik kabul eder.`),
Q(`Split tunnel ne demektir?`,[`Yalnızca kurumsal trafiğin VPN'den geçmesi`,`VPN'in ikiye bölünmesi`,`İki şifre`,`Çift firewall`],0,`Diğer trafik doğrudan internete.`)]),

ssh: mk('m1',2,`SSH, Linux Sunucu ve Bash`,`SSH, Linux Server, Linux Commands & Bash Scripting`,
`Uzak sunucuları güvenli yönetmeyi ve Linux'ta temel işletim/otomasyon becerilerini kapsar.`,
`SSH, uzaktaki bilgisayarın terminaline şifreli bir kapıdan girmektir. Linux komutları o odadaki aletlerdir; bash script ise aynı işleri tek tek yazmak yerine bir kez yazıp tekrar çalıştırmak.`,
T(`SSH (port 22): şifreli uzak kabuk, dosya aktarımı (scp/sftp) ve port yönlendirme. Anahtar tabanlı kimlik doğrulama parolaya tercih edilir: ssh-keygen -t ed25519, açık anahtar sunucudaki ~/.ssh/authorized_keys içine.`,
`Sertleştirme (sshd_config): PasswordAuthentication no, PermitRootLogin no, yalnızca gerekli kullanıcılar, fail2ban/rate limit, mümkünse bastion/jump host (ssh -J) ve VPN arkasında.`,
`Temel komutlar: ls, cd, cat, grep, find, tail -f, ps, top/htop, df -h, du -sh, free -h, chmod/chown, systemctl, journalctl.`,
`İzinler: rwx kullanıcı/grup/diğer; chmod 600 özel anahtar; sudo ile en az yetki.`,
`Servis yönetimi: systemctl status|restart|enable, loglar journalctl -u servis.`,
`Bash script: set -euo pipefail ile hatada dur, değişkenleri tırnakla, çıkış kodlarını kontrol et, cron/systemd timer ile zamanla.`,
`Dağıtımlar: Debian/Ubuntu (apt) ve RHEL ailesi (dnf/yum) paket yöneticileri farklıdır.`),
`Gece yarısı yedek betiği diski doluluk kontrolünden sonra veritabanı dump'ını alır, 14 günden eski dosyaları siler ve başarısız olursa e-posta gönderir.`,
C(`bash`,`SSH anahtarı ve güvenli bash şablonu`,`ssh-keygen -t ed25519 -C "isim@example.edu.tr"
ssh-copy-id kullanici@sunucu
ssh -J bastion.example.edu.tr kullanici@10.20.1.11     # jump host üzerinden

#!/usr/bin/env bash
set -euo pipefail
BACKUP_DIR=/backup
THRESHOLD=90
used=$(df --output=pcent "$BACKUP_DIR" | tail -1 | tr -dc '0-9')
if [ "$used" -ge "$THRESHOLD" ]; then
  echo "Disk %$used dolu, yedek alinmadi" >&2
  exit 1
fi
pg_dump -Fc obis > "$BACKUP_DIR/obis_$(date +%F).dump"
find "$BACKUP_DIR" -name '*.dump' -mtime +14 -delete`),
`Bilgi İşlem rolünde Linux sunucu ile çalışmak varsayılan beklentidir.`,
`SSH güvenliğini nasıl artırırsınız?`,
`Parola yerine anahtar tabanlı kimlik doğrulama kullanırım ve sshd_config'te PasswordAuthentication ile root girişini kapatırım. Erişimi VPN veya bastion host arkasına alırım, firewall'da yalnızca yönetim ağından 22'ye izin veririm. Brute force için fail2ban veya benzeri hız sınırlama ve MFA eklerim. Özel anahtarları 600 izinle saklar, kullanılmayan anahtarları sunuculardan kaldırır ve giriş loglarını izlerim.`,
[`Özel anahtarı paylaşmak veya parola korumasız bırakmak.`,`Root ile doğrudan SSH.`,`Betikte set -e olmadan hata yutmak.`,`rm -rf içinde değişkenleri tırnaksız kullanmak.`],
[`firewall`,`vpn`,`leastpriv`,`secrets`,`cicd`],
[Q(`SSH varsayılan portu?`,[`22`,`23`,`80`,`3389`],0,`TCP/22.`),
Q(`Anahtar tabanlı SSH'in avantajı?`,[`Parola tahminine (brute force) dayanıklı`,`Daha yavaş`,`Şifresiz`,`Sadece Windows`],0,`Parola yerine kriptografik anahtar.`),
Q(`Bash'te hata olursa betiğin durması için ne kullanılır?`,[`set -e`,`set +e`,`echo`,`cd`],0,`set -euo pipefail önerilir.`),
Q(`Özel anahtar dosyası için uygun izin?`,[`600`,`777`,`666`,`755`],0,`Sadece sahibi okuyup yazabilmeli.`),
Q(`Servisin loglarını systemd'de nasıl görürsün?`,[`journalctl -u servis`,`ls -l`,`ping servis`,`dig servis`],0,`journald logları.`)]),

proxy: mk('m1',2,`Proxy, Reverse Proxy, Nginx ve Apache`,`Forward Proxy, Reverse Proxy, Nginx & Apache`,
`İstemci ile sunucu arasına girerek trafiği yönlendiren, filtreleyen, önbellekleyen ve koruyan ara katmanlardır.`,
`Forward proxy: sekreterin senin adına dışarıyı aramasıdır (istemci tarafı). Reverse proxy: şirketin resepsiyonudur; dışarıdan gelen herkes önce resepsiyona uğrar, o doğru ofise yönlendirir (sunucu tarafı).`,
T(`Forward proxy: kullanıcıların internete çıkışını filtreler/loglar (kurumsal web filtresi).`,
`Reverse proxy: sunucuların önünde durur; TLS termination, yük dağıtımı, cache, sıkıştırma, rate limit, statik içerik, gerçek sunucuyu gizleme yapar.`,
`Başlıklar: X-Forwarded-For (istemci IP), X-Forwarded-Proto; uygulama doğru IP/şemayı bu başlıklardan okur (yalnızca güvenilen proxy'den gelirse!).`,
`Nginx: olay tabanlı (event-driven), az bellekle çok eşzamanlı bağlantı; reverse proxy/LB/statik içerikte yaygın.`,
`Apache HTTP Server: modüler; MPM seçenekleri prefork, worker, event. .htaccess dizin bazlı yapılandırma esnekliği sağlar ama performans maliyeti vardır.`,
`İkisi de birlikte kullanılabilir: Nginx önde (proxy), Apache veya uygulama sunucusu arkada.`,
`Proxy SPOF olabilir; HA ve izleme gerekir. Hatalı timeout ayarları 502/504 üretir.`),
`OBİS önünde Nginx: TLS'i sonlandırır, statik dosyaları cache'ler, uygulama sunucuları arasında dağıtır, saniyedeki istek sayısını sınırlar.`,
C(`nginx`,`Reverse proxy + cache + rate limit`,`limit_req_zone $binary_remote_addr zone=perip:10m rate=10r/s;
proxy_cache_path /var/cache/nginx keys_zone=static:10m max_size=1g inactive=10m;

server {
  listen 443 ssl;
  server_name obis.example.edu.tr;

  location /static/ {
    proxy_cache static;
    proxy_cache_valid 200 10m;
    proxy_pass http://obis_app;
  }
  location /api/ {
    limit_req zone=perip burst=20 nodelay;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_pass http://obis_app;
  }
}`),
`Her web altyapısında proxy katmanı vardır; 502/504 gibi hatalar bu katmanda anlaşılır.`,
`Forward proxy ile reverse proxy arasındaki fark nedir? 502 hatasını nasıl yorumlarsınız?`,
`Forward proxy istemcileri temsil eder ve onların çıkışını yönetir; reverse proxy sunucuları temsil eder ve gelen istekleri onlara dağıtır. 502 Bad Gateway, proxy'nin arkadaki sunucudan geçersiz veya hiç cevap alamadığını gösterir: uygulama çökmüş, port yanlış veya sunucu kapalı olabilir. 504 ise arka sunucunun zaman aşımına uğradığını gösterir. Önce proxy ve uygulama loglarına, upstream sağlığına ve timeout ayarlarına bakarım.`,
[`X-Forwarded-For başlığına körü körüne güvenmek.`,`Proxy zaman aşımlarını ayarlamamak.`,`Cache'e kişiye özel içerik koymak.`,`Proxy'nin kendisinin SPOF olabileceğini unutmak.`],
[`loadbalancing`,`http`,`ratelimit`,`cdn`,`tls`],
[Q(`TLS termination en sık nerede yapılır?`,[`Reverse proxy / load balancer`,`DNS sunucusu`,`DHCP`,`Switch`],0,`Şifre çözme yükü proxy'ye alınır.`),
Q(`502 hatası ne anlama gelir?`,[`Proxy arka sunucudan geçerli cevap alamadı`,`Sayfa yok`,`Yetki yok`,`Çok istek`],0,`Bad Gateway.`),
Q(`Nginx'in öne çıkan mimarisi?`,[`Olay tabanlı`,`İşlem başına bir istek`,`Sadece Windows`,`Veritabanı`],0,`Çok eşzamanlı bağlantı için verimli.`),
Q(`Forward proxy kimi temsil eder?`,[`İstemciyi`,`Sunucuyu`,`DNS'i`,`Veritabanını`],0,`Çıkış trafiğini yönetir.`),
Q(`X-Forwarded-For neyi taşır?`,[`Orijinal istemci IP'sini`,`Sertifikayı`,`Parolayı`,`Oturumu`],0,`Arkadaki uygulama gerçek IP'yi buradan görür.`)]),

ad: mk('m1',2,`Active Directory, LDAP ve Kullanıcı Yönetimi`,`Active Directory, LDAP, Windows Server & User Management`,
`Kurumdaki kullanıcı, grup ve bilgisayarların merkezi kimlik ve yetki dizinini yönetir.`,
`Okulun merkezi kimlik defteri: kim öğrenci, kim akademisyen, hangi bilgisayar kuruma ait, kim hangi kapıdan girebilir hepsi bir yerde yazılıdır. LDAP bu defterde arama yapmak için konuşulan dildir.`,
T(`Active Directory (AD DS): Microsoft'un dizin servisi. Domain, Domain Controller (DC), OU (organizational unit), kullanıcı/grup/bilgisayar nesneleri, Group Policy (GPO) ile merkezi yapılandırma.`,
`Kimlik doğrulama genelde Kerberos (bilet tabanlı), yedek olarak NTLM. AD, DNS'e sıkı bağlıdır: istemciler DC'leri DNS SRV kayıtlarından bulur; DNS bozulursa oturum açma bozulur.`,
`LDAP: dizin servislerine erişim protokolü (389, TLS ile 636 LDAPS/StartTLS). Bind = kimlik doğrulama, search = arama. Uygulamalar (LMS, VPN) kimlik doğrulamasını LDAP ile AD'ye yaptırabilir. Girdi filtrelerinde LDAP injection riski vardır.`,
`En az iki DC bulundurulur (HA); DC'ler birbirine replike olur.`,
`Yönetim: yetkiyi gruplara ver (kullanıcılara tek tek değil), admin hesapları ayrı ve minimum, parola/kilit politikası, işe giriş-taşınma-ayrılış (joiner-mover-leaver) sürecinde hesapları zamanında aç/değiştir/kapat.`,
`Windows Server rolleri: AD DS, DNS, DHCP, dosya sunucusu, IIS vb. Linux istemciler de AD'ye katılabilir.`),
`Mezun olan öğrencinin hesabı otomatik süreçle devre dışı bırakılır; akademisyen bölüm değiştirince grup üyeliği güncellenir; yönetici hesapları günlük kullanım hesabından ayrıdır.`,
C(`bash`,`LDAP sorgusu ve PowerShell yönetimi`,`# LDAP: bir kullanıcıyı ara (örnek)
ldapsearch -H ldaps://dc1.example.edu.tr -D "svc-ldap@example.edu.tr" -W \\
  -b "OU=Students,DC=example,DC=edu,DC=tr" "(sAMAccountName=20240142)" cn mail memberOf

# PowerShell (ActiveDirectory modülü)
# Get-ADUser -Identity 20240142 -Properties Enabled,LastLogonDate
# Disable-ADAccount -Identity 20240142
# Get-ADGroupMember -Identity "Akademisyenler" | Select Name`),
`Kurumsal BT'nin merkezi kimlik tabanı olduğu için Bilgi İşlem mülakatlarında çok sorulur.`,
`Active Directory ile LDAP arasındaki fark nedir? Bir kullanıcı oturum açamıyorsa nasıl bakarsınız?`,
`Active Directory Microsoft'un dizin servisidir; LDAP ise dizinlere erişmek için kullanılan bir protokoldür, AD da LDAP'ı destekler. Kullanıcı oturum açamıyorsa önce hesabın durumuna bakarım: kilitli, devre dışı, parola süresi dolmuş mu? Sonra istemcinin DNS'i ve saat senkronizasyonunu (Kerberos saate duyarlıdır) kontrol ederim, DC'ye erişimi ve DC sağlığını doğrularım. Sorun tek kullanıcıda mı yoksa çoğunda mı olduğuna göre kapsamı daraltırım.`,
[`AD ve LDAP'ı aynı şey sanmak.`,`Yetkiyi kullanıcıya tek tek vermek.`,`Tek DC ile çalışmak.`,`Ayrılan kişilerin hesaplarını kapatmamak.`,`LDAP'ı şifresiz (389, TLS'siz) kullanmak.`],
[`dns`,`rbac`,`leastpriv`,`oauth`,`kerberos`],
[Q(`AD ile DNS ilişkisi nasıldır?`,[`İstemciler DC'leri DNS ile bulur; DNS bozulursa oturum açma bozulur`,`İlgisizdir`,`DNS sadece e-posta içindir`,`AD DNS'i kapatır`],0,`SRV kayıtları kullanılır.`),
Q(`LDAPS portu?`,[`636`,`389`,`22`,`53`],0,`389 düz/StartTLS, 636 LDAPS.`),
Q(`Kerberos hangi unsura duyarlıdır?`,[`Saat farkına`,`Renk`,`Dosya boyutuna`,`Kablo uzunluğuna`],0,`Genelde ±5 dk tolerans.`),
Q(`GPO ne işe yarar?`,[`Merkezi yapılandırma ve politika dağıtımı`,`Yedek alma`,`DNS çözümleme`,`Sertifika üretme`],0,`Group Policy Object.`),
Q(`Yetki yönetiminde en iyi pratik?`,[`Yetkiyi gruplara vermek`,`Herkese admin`,`Ortak parola`,`Yetki hiç vermemek`],0,`Gruplar kolay yönetilir ve denetlenir.`)]),

nettrouble: mk('m1',2,`Network Troubleshooting ve Ağ İzleme`,`Network Troubleshooting & Network Monitoring`,
`Ağ sorunlarını sistematik şekilde daraltıp kanıtla bulmayı ve ağ sağlığını sürekli izlemeyi öğretir.`,
`Doktor gibi: önce belirtiyi dinle, sonra basit testlerden karmaşığa ilerle. "Hasta kim, ne zamandan beri, başka kimde var?" Ağ izleme ise hasta olmadan önce nabzı ölçmektir.`,
T(`Yöntem: kapsamı belirle (tek kullanıcı/hepsi/tek servis) → ne değişti? → alttan üste test et → hipotezi tek değişkenle sına → belgele.`,
`Sıra: bağlantı/IP (ip a) → gateway ping → harici IP ping → DNS (dig) → port (nc/curl) → firewall/ACL → servis ve loglar.`,
`Araçlar: ping (erişim, gecikme, kayıp), traceroute/mtr (yolda nerede), dig/nslookup (DNS), curl -v (HTTP/TLS), ss/netstat, tcpdump/Wireshark (paket düzeyi).`,
`Tipik nedenler: yanlış gateway/DNS, DHCP sorunu, VLAN/port yapılandırması, firewall kuralı, MTU uyuşmazlığı, duplex/kablo, DNS, sertifika.`,
`İzleme: SNMP ile cihaz metrikleri, NetFlow/sFlow ile trafik akışı, bant genişliği, hata/drop sayaçları, gecikme ve paket kaybı, uptime. Eşik ve trend alarmı kurulur.`,
`Taban çizgisi (baseline) olmadan "normal"i bilemezsin.`),
`Sabah öğrenci Wi-Fi'ında yavaşlık var: kapsam tüm Wi-Fi'a mı, tek binaya mı? Ağ izleme AP başına kullanıcı sayısı ve uplink doluluğunu gösterir; bir uplink %100 ise sorun kapasitedir.`,
C(`bash`,`Katman katman test`,`ip a && ip route                         # IP ve gateway doğru mu
ping -c3 $(ip route | awk '/default/ {print $3}')   # gateway
ping -c3 8.8.8.8                          # harici IP (DNS'siz)
dig obis.example.edu.tr +short            # DNS
curl -v --max-time 5 https://obis.example.edu.tr 2>&1 | head -30   # TCP+TLS+HTTP
mtr -rwc 20 obis.example.edu.tr           # yolda kayıp/gecikme
nc -zv 10.20.1.11 443                     # port`),
`Bilgi İşlem'in günlük işi; yaklaşımın mülakatta ölçülür.`,
`Bir kullanıcı internete bağlanamıyor. Nasıl ilerlersiniz?`,
`Önce kapsamı sorarım: sadece o kullanıcı mı, hepsi mi, ne zamandan beri, ne değişti? Sonra alttan üste test ederim: fiziksel bağlantı ve IP/DHCP ayarı, gateway'e ping, harici IP'ye ping, ardından isim çözümleme (DNS). IP ile erişip isimle erişemiyorsa DNS; ikisi de yoksa gateway/VLAN/firewall. Servis özelinde ise port testi ve loglara bakarım. Her adımda bulgumu not alır, tek seferde tek değişiklik yaparım.`,
[`Tahminle rastgele ayar değiştirmek.`,`Kapsamı sormadan tek cihaza odaklanmak.`,`Yalnızca ping'e bakmak.`,`Baseline ve izleme olmadan "yavaş" şikâyetini incelemek.`],
[`dns`,`dhcp`,`tcpip`,`l2l3`,`rca`],
[Q(`Ağ sorun gidermede ilk adım?`,[`Kapsamı belirlemek`,`Sunucuyu yeniden başlatmak`,`Firewall'u kapatmak`,`DNS değiştirmek`],0,`Kim etkileniyor, ne değişti.`),
Q(`IP'ye ping başarılı, alan adına başarısız ise?`,[`DNS sorunu`,`Kablo kopuk`,`Gateway yok`,`Disk dolu`],0,`İsim çözümleme çalışmıyor.`),
Q(`mtr/traceroute ne gösterir?`,[`Paketin yolu ve her adımdaki gecikme`,`Disk durumu`,`CPU`,`Parola`],0,`Sorunun hangi noktada başladığını bulmaya yarar.`),
Q(`SNMP ne için kullanılır?`,[`Ağ cihazlarından metrik toplamak`,`Dosya şifrelemek`,`Alan adı almak`,`Kod derlemek`],0,`İzleme protokolü.`),
Q(`Baseline neden önemli?`,[`Normal davranışı bilip sapmayı fark etmek için`,`Daha yavaş yapar`,`Gereksiz`,`Sadece güvenlik`],0,`Karşılaştırma noktası verir.`)]),

oauth: mk('m2',3,`OAuth 2.0, OIDC ve SSO`,`OAuth 2.0, OpenID Connect, SSO & Central Authentication`,
`Kullanıcının parolasını uygulamalarla paylaşmadan yetki devri yapmayı ve tek giriş (SSO) ile merkezi kimlik doğrulamayı sağlar.`,
`Vale servisi gibi: arabanın anahtarını değil, sadece park etme yetkisini veren bir kart verirsin. SSO ise tek bir kimlikle (öğrenci numarası + şifre) OBİS, LMS ve e-postaya ayrı ayrı giriş yapmadan geçmektir.`,
T(`OAuth 2.0 bir yetkilendirme (authorization) çerçevesidir; kimlik doğrulama için OpenID Connect (OIDC) OAuth üzerine kimlik katmanı (ID token) ekler. Kurumlarda ayrıca SAML 2.0 yaygındır.`,
`Roller: Resource Owner (kullanıcı), Client (uygulama), Authorization Server (IdP), Resource Server (API).`,
`Authorization Code akışı + PKCE: web ve mobil için önerilen akış. Kısa ömürlü kod access token ile değiştirilir; PKCE, kodun çalınmasına karşı korur. Implicit akış önerilmez.`,
`Scope: uygulamanın hangi izne sahip olduğu (ör. grades:read). Access token kısa ömürlü, refresh token korumalı.`,
`SSO: merkezi bir Identity Provider kimliği doğrular; uygulamalar ona güvenir. Faydası: tek parola, merkezi MFA, merkezi hesap kapatma. Riski: IdP'nin kesintisi tüm sistemlere girişi durdurur → HA ve kapasite planlanmalı.`,
`IdP genelde AD/LDAP gibi bir dizine bağlanır.`,
`Doğrulamada redirect_uri tam eşleşmeli, state parametresi CSRF'e karşı kullanılmalı.`),
`Öğrenci mobil uygulamada "Üniversite hesabıyla giriş" der; tarayıcıda IdP ekranında şifre + MFA girer; uygulama yalnızca notları okuma izni olan kısa ömürlü token alır, şifreyi hiç görmez.`,
C(`text`,`Authorization Code + PKCE akışı (özet)`,`1) Uygulama code_verifier üretir, code_challenge = BASE64URL(SHA256(verifier))
2) Tarayıcı yönlendirilir:
   GET https://sso.example.edu.tr/authorize?response_type=code
       &client_id=mobile-app&redirect_uri=app://callback
       &scope=openid%20profile%20grades:read&state=RASTGELE
       &code_challenge=...&code_challenge_method=S256
3) Kullanıcı giriş yapar (+MFA) ve onay verir -> redirect_uri?code=...&state=...
4) Uygulama (state'i doğrular) token endpoint'e: code + code_verifier gönderir
5) Cevap: access_token (kısa ömür), id_token (OIDC), refresh_token
6) API çağrısı: Authorization: Bearer <access_token>`),
`Üniversite sistemlerinde SSO ve merkezi kimlik doğrulama sürekli konuşulan konudur.`,
`OAuth 2.0 ile OIDC arasındaki fark nedir? SSO'nun riski nedir?`,
`OAuth 2.0 yetki devri içindir: bir uygulamaya parolayı vermeden sınırlı erişim sağlar. OIDC ise OAuth üzerine kimlik doğrulama ekler ve kullanıcının kim olduğunu ID token ile bildirir. SSO ile kullanıcı tek girişle birçok sisteme erişir, MFA ve hesap kapatma merkezileşir. Riski, kimlik sağlayıcının tek arıza noktası olabilmesi ve ele geçirilirse etkinin geniş olmasıdır; bu yüzden HA, MFA, izleme ve kısa ömürlü token'lar gerekir.`,
[`OAuth'u kimlik doğrulama protokolü sanmak.`,`Implicit akışı mobil/SPA'de kullanmak.`,`redirect_uri'yi gevşek doğrulamak.`,`IdP'yi tek ve yedeksiz bırakmak.`,`Token'ları loglamak.`],
[`jwt`,`authn`,`authz`,`ldap`,`rbac`,`mfa`],
[Q(`OAuth 2.0 öncelikle neyle ilgilidir?`,[`Yetki devri (authorization)`,`Disk şifreleme`,`DNS`,`Yedekleme`],0,`Kimlik için OIDC eklenir.`),
Q(`PKCE neyi korur?`,[`Yetkilendirme kodunun çalınıp kullanılmasını`,`DNS'i`,`Diski`,`Switch'i`],0,`Code verifier ile bağlanır.`),
Q(`SSO'nun ana riski?`,[`IdP kesintisi/ele geçirilmesinin geniş etkisi`,`Daha çok parola`,`Daha yavaş ağ`,`Hiçbir risk yok`],0,`Merkezi bileşen kritik olur.`),
Q(`ID token hangi katmana aittir?`,[`OIDC`,`DHCP`,`TLS`,`SMTP`],0,`Kullanıcı kimliğini taşır.`),
Q(`state parametresi neden kullanılır?`,[`CSRF'i önlemek için`,`Daha hızlı olmak için`,`Şifrelemek için`,`Cache için`],0,`İsteği/cevabı eşleştirir.`)]),

apigw: mk('m2',2,`API Gateway, Rate Limiting, Middleware ve CORS`,`API Gateway, Rate Limiting, Middleware & CORS`,
`API'lere gelen trafiğin tek giriş noktasından yönetilmesini, sınırlanmasını ve tarayıcı güvenlik kurallarının doğru yapılandırılmasını sağlar.`,
`API Gateway sitenin resepsiyonudur: kimlik kontrol eder, ziyaretçi sayısını sınırlar, doğru kata yönlendirir. Middleware her isteğin geçtiği kontrol istasyonlarıdır. CORS ise tarayıcının "başka sitenin sayfası bu API'yi çağırabilir mi?" kuralıdır.`,
T(`API Gateway: kimlik doğrulama, rate limiting, yönlendirme, loglama/metrik, sürüm yönetimi, cache gibi ortak işleri servislerden alır.`,
`Rate limiting algoritmaları: fixed window, sliding window, token bucket (kısa patlamaya izin verir), leaky bucket. Aşımda 429 Too Many Requests ve Retry-After başlığı. Sayaç Redis'te (INCR + EXPIRE) tutulursa birden çok sunucu ortak sayar. Anahtar: IP, kullanıcı veya API anahtarı.`,
`Middleware: istek-cevap zincirinde sırayla çalışan fonksiyonlar (loglama, auth, doğrulama, hata yakalama). Sıra önemlidir.`,
`CORS: tarayıcının same-origin politikasının kontrollü gevşetilmesi. Basit olmayan isteklerde tarayıcı önce OPTIONS (preflight) yollar; sunucu Access-Control-Allow-Origin/Methods/Headers ile cevaplar. Yalnızca tarayıcıyı bağlar; sunucuyu korumaz (curl ile çağrılır).`,
`Credentials (cookie) ile Allow-Origin: * kullanılamaz; güvenilen origin'leri açıkça listele.`),
`Not açıklama günü bir öğrenci scriptiyle saniyede yüzlerce istek atıyor; gateway IP/kullanıcı bazlı limit uygular, diğer öğrenciler etkilenmez.`,
C(`js`,`Redis ile basit sabit pencere rate limit + CORS`,`async function rateLimit(req, res, next) {
  const key = 'rl:' + req.user.id + ':' + Math.floor(Date.now() / 60000); // dakika penceresi
  const n = await redis.incr(key);
  if (n === 1) await redis.expire(key, 60);
  if (n > 100) {
    res.set('Retry-After', '30');
    return res.status(429).json({ error: 'too_many_requests' });
  }
  next();
}
const allowed = new Set(['https://obis.example.edu.tr']);
app.use((req, res, next) => {
  const o = req.headers.origin;
  if (allowed.has(o)) { res.set('Access-Control-Allow-Origin', o); res.set('Vary', 'Origin'); }
  if (req.method === 'OPTIONS') { res.set('Access-Control-Allow-Methods', 'GET,POST'); return res.sendStatus(204); }
  next();
});`),
`Yoğun trafik ve mobil/web entegrasyonlarında standart bileşenler; CORS hataları geliştiricilerin en sık karşılaştığı sorundur.`,
`CORS nedir? Sunucuyu korur mu? Rate limiting nasıl uygulanır?`,
`CORS, tarayıcının farklı origin'e yapılan isteklere uyguladığı kısıtın sunucu başlıklarıyla kontrollü gevşetilmesidir. Yalnızca tarayıcıda uygulanır; curl veya başka bir sunucu bunu aşar, bu yüzden güvenlik kontrolü yerine geçmez; yetkilendirme sunucuda yapılmalıdır. Rate limiting için kullanıcı/IP bazlı sayaçları Redis'te tutar, token bucket veya pencere algoritması uygular, aşımda 429 ve Retry-After döndürürüm.`,
[`CORS'u güvenlik mekanizması sanmak.`,`Allow-Origin: * ile credentials kullanmaya çalışmak.`,`Sadece IP bazlı limit (NAT arkasındaki herkes engellenir).`,`Gateway'i SPOF bırakmak.`],
[`rest`,`jwt`,`redis`,`reverseproxy`,`secapi`],
[Q(`Rate limit aşımında hangi status döner?`,[`429`,`401`,`404`,`502`],0,`Too Many Requests.`),
Q(`CORS kontrolü nerede uygulanır?`,[`Tarayıcıda`,`Sadece veritabanında`,`DNS'te`,`Switch'te`],0,`Sunucu başlıklarıyla karar verir.`),
Q(`Preflight isteği hangi methodla yapılır?`,[`OPTIONS`,`GET`,`DELETE`,`TRACE`],0,`Basit olmayan çapraz origin istekleri için.`),
Q(`Birden çok sunucuda ortak rate limit sayacı için uygun yer?`,[`Redis`,`Her sunucunun belleği`,`Tarayıcı`,`DNS`],0,`Atomik INCR ile.`),
Q(`API Gateway'in görevi DEĞİLDİR?`,[`Veritabanı indeksi oluşturmak`,`Kimlik doğrulama`,`Yönlendirme`,`Rate limit`],0,`DB iç işidir.`)]),

graphql: mk('m2',2,`GraphQL ve WebSockets`,`GraphQL & WebSockets`,
`İstemcinin tam istediği veriyi tek sorguyla almasını (GraphQL) ve sunucu ile istemci arasında gerçek zamanlı çift yönlü iletişimi (WebSocket) sağlar.`,
`REST'te menüden hazır set menü alırsın; GraphQL'de tam istediğin yemekleri tek siparişte seçersin. WebSocket ise telefonu açık tutmak gibidir: her seferinde yeniden aramak yerine iki taraf istediği an konuşur.`,
T(`GraphQL: tek endpoint, şema (type system), query (okuma), mutation (yazma), subscription. Avantaj: over-fetching/under-fetching'i azaltır, mobilde birden çok çağrıyı tek yapar.`,
`Riskler: N+1 (resolver başına sorgu) → DataLoader ile toplu yükleme; ağır/derin sorgular → derinlik/maliyet limiti, zaman aşımı; introspection'ı prod'da kısıtlama; her alanda yetkilendirme; HTTP cache'i REST kadar kolay değil.`,
`WebSocket: HTTP Upgrade (101 Switching Protocols) ile kurulan kalıcı, tam çift yönlü TCP bağlantısı (ws/wss). Kullanım: canlı bildirim, sohbet, canlı pano.`,
`Ölçekleme: bağlantılar durumludur; çok sunucuda mesaj dağıtımı için pub/sub (ör. Redis) gerekir; heartbeat/ping ile ölü bağlantılar temizlenir; wss (TLS) ve kimlik doğrulama el sıkışmada yapılır.`,
`Alternatifler: Server-Sent Events (tek yönlü), polling.`),
`Mobil uygulama ana ekranı için öğrencinin dersleri, duyuruları ve ilk notu tek GraphQL sorgusuyla gelir. Sınav sonucu açıklandığında canlı bildirim WebSocket ile ya da push notification ile iletilir.`,
C(`text`,`GraphQL sorgusu ve WebSocket el sıkışması`,`# GraphQL (tek POST /graphql)
query {
  me {
    fullName
    enrollments(term: "2026-fall") {
      course { code title }
      grade
    }
  }
}

# WebSocket el sıkışması (HTTP)
GET /ws HTTP/1.1
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Key: ...
# -> HTTP/1.1 101 Switching Protocols`),
`Modern istemci geliştirmede sık geçen konular; trade-off bilgisi seni ayırır.`,
`GraphQL ile REST arasında nasıl seçim yaparsınız? WebSocket'i nerede kullanırsınız?`,
`REST basit, cache dostu ve yaygındır; GraphQL farklı istemcilerin farklı veri şekilleri istediği, çok çağrının tek sorguya indirilmesi gereken durumlarda faydalıdır ama N+1, sorgu maliyeti ve yetkilendirme gibi ek sorumluluklar getirir. WebSocket sunucunun istemciye anında veri itmesi gereken canlı senaryolarda kullanılır; çok sunuculu ortamda mesaj dağıtımı için pub/sub, bağlantı sağlığı için heartbeat gerekir. Tek yönlü basit bildirimlerde SSE veya push de yeterli olabilir.`,
[`GraphQL'in her zaman REST'ten iyi olduğunu söylemek.`,`Sorgu derinliği/maliyeti sınırlamamak.`,`Alan bazlı yetkilendirmeyi unutmak.`,`WebSocket ölçeklemesini düşünmemek.`],
[`rest`,`nplus1`,`jwt`,`eda`,`redis`],
[Q(`WebSocket el sıkışmasında hangi status döner?`,[`101`,`200`,`301`,`204`],0,`Switching Protocols.`),
Q(`GraphQL'de N+1 çözümü?`,[`DataLoader ile toplu yükleme`,`Daha çok alan`,`WebSocket`,`DNS`],0,`Resolver sorgularını batch'ler.`),
Q(`GraphQL'in avantajı?`,[`İstemci tam istediği alanları ister`,`Hiç şema yok`,`Her zaman daha hızlı`,`Cache gerektirmez`],0,`Over/under-fetching azalır.`),
Q(`WebSocket nasıl bir iletişim sağlar?`,[`Kalıcı çift yönlü`,`Tek seferlik`,`Sadece UDP`,`Sadece GET`],0,`Tam çift yönlü bağlantı.`),
Q(`Çok sunuculu WebSocket'te mesajı tüm bağlantılara iletmek için?`,[`Pub/sub (örn. Redis)`,`Yeniden başlatma`,`DHCP`,`NAT`],0,`Sunucular arası dağıtım.`)]),

apiversion: mk('m2',2,`API Versioning ve Geriye Dönük Uyumluluk`,`API Versioning & Backward Compatibility`,
`API değiştiğinde mevcut istemcilerin (özellikle eski mobil sürümler) bozulmamasını sağlar.`,
`Yol haritasını güncellerken eski tabelaları bir süre bırakmak gibi: yeni yolu açarsın ama eski yolu kullanan şoförler hemen yolda kalmasın.`,
T(`Geriye uyumlu (non-breaking) değişiklikler: yeni opsiyonel alan/endpoint ekleme. Kırıcı (breaking): alan silme/yeniden adlandırma, tip değiştirme, zorunlu parametre ekleme, anlam değiştirme.`,
`Sürümleme yöntemleri: URL (/v1/), header (Accept/özel), query parametresi. URL en basit ve görünürdür.`,
`İstemciler "tolerant reader" olmalı: bilmediği alanı yok saymalı.`,
`Mobil uygulamalarda eski sürümler aylarca kullanıcıda kalır; sunucu en az iki sürümü desteklemeli, zorunlu güncelleme (min version) mekanizması olmalı.`,
`Deprecation süreci: duyuru, Deprecation/Sunset başlıkları, kullanım metriğiyle kimin hâlâ v1 kullandığını izle, sonra kapat.`,
`Sözleşme testleri (contract tests) ve OpenAPI şeması kırıcı değişikliği CI'da yakalar.`),
`Notlar API'sinde "grade" alanı sayıdan harf notuna dönüşüyor. v1 sayı döndürmeye devam eder, v2 harf notu ve ağırlık alanı ekler; eski mobil sürüm bozulmaz.`,
C(`text`,`Sürüm geçişi örneği`,`GET /v1/students/me/grades
{ "data": [ { "course": "BM101", "grade": 85 } ] }

GET /v2/students/me/grades
{ "data": [ { "course": "BM101", "letter": "AA", "score": 85, "credits": 4 } ] }

# Cevap başlıkları (v1 kullanımdan kalkıyor):
Deprecation: true
Sunset: Wed, 01 Jul 2027 00:00:00 GMT`),
`Mobil + API entegrasyonunda zorunlu bir olgunluk göstergesi.`,
`API'yi değiştirirken eski mobil uygulamaları bozmamak için ne yaparsınız?`,
`Önce değişikliğin kırıcı olup olmadığını belirlerim. Geriye uyumluysa (yeni opsiyonel alan) mevcut sürümde yayınlarım. Kırıcıysa yeni bir sürüm (v2) açarım ve eski sürümü bir geçiş süresince desteklerim. Kullanım metrikleriyle hangi istemcilerin v1'de kaldığını izlerim, deprecation duyurusu yaparım ve gerekirse mobilde zorunlu güncelleme uyarısı gösteririm. Şema ve sözleşme testlerini CI'a koyarım.`,
[`Alanı sessizce silmek veya tipini değiştirmek.`,`Her küçük değişiklik için yeni sürüm çıkarmak.`,`Eski sürümü kullanım ölçmeden kapatmak.`,`Mobilde zorunlu güncelleme yolunu hazırlamamak.`],
[`rest`,`apigw`,`mobileapps`,`unittest`,`cicd`],
[Q(`Hangisi kırıcı (breaking) değişikliktir?`,[`Alan adını değiştirmek`,`Yeni opsiyonel alan eklemek`,`Yeni endpoint eklemek`,`Dokümantasyon güncellemek`],0,`Eski istemci beklediği alanı bulamaz.`),
Q(`Mobilde sürüm uyumluluğu neden kritik?`,[`Eski uygulama sürümleri uzun süre kullanımda kalır`,`Mobil hızlıdır`,`Mobil DNS kullanmaz`,`Hiç önemsiz`],0,`Güncelleme zorlanamaz.`),
Q(`Sunset başlığı ne belirtir?`,[`Kaynağın kapanış tarihi`,`Sertifika süresi`,`Cache süresi`,`Oturum süresi`],0,`Deprecation sürecinde bildirir.`),
Q(`Tolerant reader ne demektir?`,[`İstemci bilmediği alanı yok sayar`,`Sunucu her şeyi kabul eder`,`Şifreleme türü`,`Yedek`],0,`Alan eklemek istemciyi bozmasın.`),
Q(`URL ile sürümleme örneği?`,[`/v2/students`,`/students?cache=1`,`/students#v2`,`ftp://students`],0,`En yaygın ve görünür yöntem.`)]),

microservices: mk('m2',3,`Monolit, Microservices ve Event-Driven Mimari`,`Monolithic, Modular, Microservices & Event-Driven Architecture`,
`Uygulamanın nasıl parçalanacağı ve parçaların nasıl haberleşeceği konusundaki temel mimari seçenekleri karşılaştırır.`,
`Monolit tek büyük bir restoran mutfağıdır; mikroservis her yemeğin kendi mutfağı olduğu yemek mahallesidir. Mutfaklar arasında sipariş taşımak ekstra iş çıkarır. Event-driven ise "sipariş hazır" zili çalmaktır: ilgili herkes duyar ve kendi işini yapar.`,
T(`Monolit: tek dağıtım birimi; basit geliştirme, test, işlem tutarlılığı; ama büyüdükçe dağıtım ve ölçekleme zorlaşır.`,
`Modüler monolit: tek dağıtım ama iç sınırları net modüller. Çoğu ekip için en iyi başlangıç noktasıdır.`,
`Microservices: bağımsız dağıtılabilen, kendi verisine sahip küçük servisler. Faydası bağımsız ölçekleme/dağıtım ve ekip özerkliği; bedeli ağ gecikmesi, dağıtık işlem/tutarlılık, gözlemlenebilirlik, sürümleme, operasyon karmaşıklığıdır.`,
`Servisler arası: senkron (REST/gRPC) veya asenkron (olay/kuyruk). Zincirleme senkron çağrılar hata ve gecikmeyi çoğaltır; timeout, retry (jitter'lı), circuit breaker gerekir.`,
`Event-driven: üreticiler olay yayınlar, tüketiciler abone olur; gevşek bağlılık, nihai tutarlılık (eventual consistency). Tüketiciler idempotent olmalı (olay iki kez gelebilir); outbox deseni "DB yazımı + olay yayını" tutarlılığını sağlar.`,
`Servis başına veritabanı: ortak DB paylaşmak bağımlılığı geri getirir.`,
`Kural: ihtiyaç kanıtlanmadan mikroservise geçme.`),
`Ders kaydı tamamlanınca "KayitYapildi" olayı yayınlanır: LMS ders sayfasına öğrenciyi ekler, e-posta servisi mesaj yollar, harç servisi borç oluşturur. Kayıt servisi bu servislerin hızını beklemez.`,
C(`json`,`Olay örneği (idempotency için id)`,`{
  "eventId": "a3f9c1e2-0b7d-4c21-9f3e-5d1c8a7b2e10",
  "type": "EnrollmentCreated",
  "occurredAt": "2026-12-19T09:00:01Z",
  "data": { "studentId": 20240142, "courseId": 7, "term": "2026-fall" }
}
// Tüketici: eventId daha önce işlendiyse tekrar işleme (tabloda UNIQUE(eventId)).`),
`"Mikroservis mi monolit mi?" klasik bir mimari muhakeme sorusudur; denge kurabilmen beklenir.`,
`Mikroservis mimarisinin avantajları ve dezavantajları nelerdir? Ne zaman geçersiniz?`,
`Avantajları bağımsız dağıtım, bağımsız ölçekleme, teknoloji ve ekip özerkliğidir. Dezavantajları ağ gecikmesi, dağıtık veri tutarlılığı, daha zor test ve gözlemlenebilirlik ve operasyonel yüktür. Küçük ekip ve henüz net sınırları olmayan bir üründe modüler monoliti tercih ederim; ölçek, ekip büyüklüğü veya farklı ölçekleme ihtiyacı net ortaya çıkınca ilgili modülü ayırırım. Servisler arası asenkron olay kullanıyorsam idempotent tüketici ve outbox ile tutarlılığı korurum.`,
[`Mikroservisi "modern" olduğu için seçmek.`,`Servisler arasında ortak veritabanı kullanmak.`,`Zincirleme senkron çağrıların hatayı yaydığını unutmak.`,`Olayların iki kez gelebileceğini düşünmemek.`],
[`queues`,`rest`,`apigw`,`modular`,`solid`],
[Q(`Çoğu yeni proje için mantıklı başlangıç?`,[`Modüler monolit`,`Yüzlerce mikroservis`,`Her işlev ayrı sunucu`,`Hiçbiri`],0,`Karmaşıklığı ihtiyaç doğunca artır.`),
Q(`Event-driven mimaride tüketici neden idempotent olmalı?`,[`Olay iki kez teslim edilebilir`,`Daha çok log için`,`Zorunluluk yok`,`DNS yüzünden`],0,`At-least-once teslimat yaygındır.`),
Q(`Outbox deseni neyi çözer?`,[`DB yazımı ile olay yayını tutarlılığını`,`DNS`,`Rate limit`,`TLS`],0,`Aynı transaction'da outbox tablosuna yazılır.`),
Q(`Mikroservisin bedeli hangisi?`,[`Dağıtık sistem karmaşıklığı`,`Daha az esneklik`,`Tek dağıtım`,`Hiçbiri`],0,`Ağ, tutarlılık, operasyon.`),
Q(`Servis başına veritabanı neden önerilir?`,[`Bağımlılığı azaltmak için`,`Daha yavaş olması için`,`Lisans`,`Moda`],0,`Ortak DB sıkı bağ oluşturur.`)])

});
Object.assign(window.LESSON_ALIAS,{osi:'tcpip',ports:'tcpip',gateway:'l2l3',vlan:'l2l3',routing:'l2l3',switching:'l2l3',firewall:'nat',fwrules:'nat',vpn:'nat',linuxserver:'ssh',linuxcmds:'ssh',bash:'ssh',revproxy:'proxy',revproxy2:'proxy',nginx:'proxy',apache:'proxy',proxy:'proxy',ldap:'ad',winserver:'ad',adadmin:'ad',usermgmt:'ad',netmon:'nettrouble',sso:'oauth',centralauth:'oauth',ratelimit:'apigw',ratelimit2:'apigw',middleware:'apigw',cors:'apigw',websockets:'graphql',monolith:'microservices',eda:'microservices',modular:'microservices',json:'rest'});
})();
