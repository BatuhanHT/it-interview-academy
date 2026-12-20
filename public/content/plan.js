(function(){
// 14 günlük program. L = tam dersi olan konu; "kavram" = konu haritasında çalışılacak başlıklar (ders içeriği sonraki aşamada).
window.PLAN = [
 { day: 1, title: 'Temeller: Ağ ve DNS', lessons: ['dns'], concepts: ['TCP/IP', 'OSI Model', 'DHCP'], scenario: 's7', mode: 'networking', glossary: [0, 1, 2] },
 { day: 2, title: 'HTTP/HTTPS ve TLS', lessons: ['http'], concepts: ['Ports & Protocols', 'Proxy / Reverse Proxy'], scenario: null, mode: 'networking', glossary: [3, 4] },
 { day: 3, title: 'IP, Subnet ve Güvenli Erişim', lessons: ['subnetting'], concepts: ['NAT', 'VLAN', 'Firewall', 'VPN', 'SSH'], scenario: null, mode: 'networking', glossary: [] },
 { day: 4, title: 'Backend ve REST API', lessons: ['rest'], concepts: ['HTTP Methods', 'Status Codes', 'JSON'], scenario: 's13', mode: 'technical', glossary: [5, 6] },
 { day: 5, title: 'Kimlik, Oturum ve JWT', lessons: ['jwt'], concepts: ['OAuth 2.0', 'CORS', 'Cookies'], scenario: 's11', mode: 'technical', glossary: [13] },
 { day: 6, title: 'SQL Temelleri ve İndeks', lessons: ['indexing'], concepts: ['SQL / JOIN', 'EXPLAIN'], scenario: 's3', mode: 'database', glossary: [5, 6] },
 { day: 7, title: 'N+1 ve Havuz', lessons: ['nplus1'], concepts: ['Connection Pooling', 'Normalization'], scenario: 's2', mode: 'database', glossary: [11] },
 { day: 8, title: 'Transaction ve ACID', lessons: ['acid'], concepts: ['Isolation Levels', 'Deadlock'], scenario: 's12', mode: 'database', glossary: [12] },
 { day: 9, title: 'Cache ve Redis', lessons: ['caching'], concepts: ['TTL', 'CDN'], scenario: 's6', mode: 'system', glossary: [7] },
 { day: 10, title: 'Load Balancing ve Ölçekleme', lessons: ['loadbalancing'], concepts: ['Nginx', 'Queue Systems', 'Load Testing'], scenario: 's1', mode: 'system', glossary: [8, 9, 10] },
 { day: 11, title: 'Güvenlik', lessons: ['sqli'], concepts: ['XSS', 'CSRF', 'RBAC', 'Password Security', 'KVKK'], scenario: 's9', mode: 'technical', glossary: [14] },
 { day: 12, title: 'Operasyon: RPO/RTO, HA, Olay Yönetimi', lessons: ['rpo', 'rca'], concepts: ['ITIL', 'SLA', 'Escalation'], scenario: 's4', mode: 'infra', glossary: [0, 1, 2, 3, 15, 16, 21, 22, 23, 24, 25] },
 { day: 13, title: 'DevOps ve Yazılım Mimarisi', lessons: ['docker', 'solid'], concepts: ['Git', 'CI/CD', 'Deployment Strategies'], scenario: 's10', mode: 'infra', glossary: [17, 18, 19, 20] },
 { day: 14, title: 'Üniversite BS + Kapsamlı Deneme Mülakatı', lessons: ['obis'], concepts: ['SSO', 'LMS', 'Entegrasyonlar'], scenario: 's14', mode: 'mixed', glossary: [], final: true }
];
})();
