/* OBİS Case Study Lab – UI. Sunucu deneyleri gerçek ölçüm yapar (lab.js); kapasite ve load balancer deneyleri tarayıcıda çalışan MODELLERDİR. */
'use strict';
const LABUI = { status: null, last: {}, busy: {}, hyp: {}, p: { n: 200, students: 100, rtt: 1, reads: 20000, users: 500, cache: false, cap: { users: 10000, think: 30, servers: 2, rps: 150, pool: 20, dbms: 8, hit: 0.5 }, lb: { algo: 'rr', health: false } } };
const labApi = async (op, body) => { const r = await fetch('/api/lab/' + op, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Lab hatası'); return j; };
async function labRefresh() { try { LABUI.status = await labApi('status'); } catch (e) { LABUI.status = { error: e.message }; } if (location.hash.startsWith('#/casestudy')) render(); }

/* ---- modeller (tarayıcıda) ---- */
function capacityModel(c) {
  const lam = c.users / c.think;                                  // istek/sn
  const muApp = c.servers * c.rps;
  const dbQps = c.pool * 1000 / c.dbms;                           // havuzun taşıyabildiği sorgu/sn
  const muDb = c.hit >= 1 ? Infinity : dbQps / (1 - c.hit);       // cache'i geçen istekler DB'ye gider
  const stage = (name, mu) => { const rho = lam / mu; const w = rho < 1 ? 1000 / (mu - lam) : Infinity; return { name, mu: Math.round(mu), rho, p95: w * 3 }; };
  const st = [stage('Uygulama sunucuları', muApp), stage('Veritabanı (havuz)', muDb)];
  const worst = st.reduce((a, b) => a.rho > b.rho ? a : b);
  return { lam: Math.round(lam), stages: st, bottleneck: worst.name, saturated: worst.rho >= 1, p95: st.reduce((s, x) => s + x.p95, 0) };
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function lbSim({ algo, health }) {
  const rnd = mulberry(42), cap = [120, 120, 60], failAt = 30, detect = 5, rps = 240, T = 60;
  const served = [0, 0, 0]; let errors = 0, overload = 0, rr = 0;
  for (let t = 0; t < T; t++) {
    const load = [0, 0, 0];
    for (let i = 0; i < rps; i++) {
      const alive = [0, 1, 2].filter(s => !(health && t >= failAt + detect && s === 1));        // health check: arıza fark edilince havuzdan çıkar
      let s;
      if (algo === 'rr') s = alive[rr++ % alive.length];
      else if (algo === 'random') s = alive[Math.floor(rnd() * alive.length)];
      else s = alive.reduce((a, b) => (load[a] / cap[a] <= load[b] / cap[b] ? a : b));        // least-connections benzeri
      if (t >= failAt && s === 1) { errors++; continue; }                                        // 2. sunucu çökmüş
      if (load[s] >= cap[s]) { overload++; continue; }                                          // kapasite aşımı
      load[s]++; served[s]++;
    }
  }
  const total = rps * T; return { total, served, errors, overload, successRate: (total - errors - overload) / total };
}

/* ---- sonuç görünümleri ---- */
const kv = o => `<table>${Object.entries(o).map(([k, v]) => `<tr><td class="muted" style="width:46%">${esc(k)}</td><td><b>${esc(typeof v === 'object' ? JSON.stringify(v) : v)}</b></td></tr>`).join('')}</table>`;
const R = {
  sql: r => `<p class="tiny muted">İndeks: ${r.hasIndex ? 'VAR' : 'YOK'} · ${r.n} sorgu</p><div class="code"><pre>${esc(r.plan.join('\n'))}</pre></div>${kv({ 'Ortalama (ms)': r.avgMs, 'p95 (ms)': r.p95Ms, 'Maks (ms)': r.maxMs })}`,
  n1: r => kv({ 'N+1: sorgu sayısı': r.nPlusOne.queries, 'N+1: yerel süre (ms)': r.nPlusOne.ms, [`N+1: ağ gecikmesi dahil tahmin (ms, RTT=${r.rttMs})`]: r.nPlusOne.projectedMsWithNetwork, 'JOIN: sorgu sayısı': r.join.queries, 'JOIN: yerel süre (ms)': r.join.ms, 'JOIN: ağ dahil tahmin (ms)': r.join.projectedMsWithNetwork, 'Tahmini hızlanma': r.speedupProjected + '×' }) + `<p class="tiny muted">Yerel SQLite'ta sorgu başına gecikme neredeyse sıfırdır; ağ üzerinden bir DB'de her sorgu bir gidiş-dönüş (RTT) öder. “Tahmin” = yerel süre + sorgu sayısı × RTT (ölçüm değil, hesap).</p>`,
  cache: r => kv({ 'Okuma sayısı': r.reads, 'İndeks': r.hasIndex ? 'var' : 'yok', 'Cache\'siz toplam (ms)': r.noCacheMs, 'Cache\'li toplam (ms)': r.cacheMs, 'Hit oranı': r.hitRatio, 'Hızlanma': r.speedup + '×' }) + `<div class="callout mt">Bayat veri (stale) denemesi: DB'deki not <b>${r.staleDemo.dbValue}</b>. Invalidation olmadan cache <b>${r.staleDemo.readWithoutInvalidation}</b> (eski) gösterdi; anahtar silinince <b>${r.staleDemo.readAfterInvalidation}</b> (güncel).</div>`,
  load: r => kv({ 'Eşzamanlı sanal kullanıcı': r.users, 'Toplam istek': r.totalRequests, 'İndeks': r.hasIndex ? 'var' : 'yok', 'Cache': r.cache ? 'açık' : 'kapalı', 'Süre (ms)': r.wallMs, 'Throughput (istek/sn)': r.throughputRps, 'p50 (ms)': r.p50Ms, 'p95 (ms)': r.p95Ms, 'p99 (ms)': r.p99Ms, 'Hata': r.errors }),
  cap: r => `<p><b>Gelen yük:</b> ~${r.lam} istek/sn</p><table><tr><th>Katman</th><th>Kapasite (istek/sn)</th><th>Kullanım</th><th>Tahmini p95</th></tr>${r.stages.map(s => `<tr><td>${esc(s.name)}</td><td>${s.mu}</td><td>${s.rho >= 1 ? '<span style="color:var(--bad)">%' + Math.round(s.rho * 100) + ' (doymuş)</span>' : '%' + Math.round(s.rho * 100)}</td><td>${isFinite(s.p95) ? Math.round(s.p95) + ' ms' : '∞ (kuyruk büyür)'}</td></tr>`).join('')}</table><div class="callout ${r.saturated ? 'bad' : 'info'} mt">${r.saturated ? `Darboğaz: <b>${esc(r.bottleneck)}</b>. Kullanım %100'ü aşıyor: kuyruk büyür, zaman aşımı/5xx beklenir. Bu katmanı büyüt (ya da cache/indeksle yükü azalt), diğerini değil.` : `En sıkışık katman: <b>${esc(r.bottleneck)}</b>. Sistem bu yükü taşır; marj için kullanımı %70 altında tutmak sağlıklıdır.`}</div><p class="tiny muted">M/M/1 türü basitleştirilmiş kuyruk modeli (p95 ≈ 3 × ortalama bekleme). Gerçek ölçümün yerine geçmez; hangi parametrenin sonucu nasıl değiştirdiğini düşünmek içindir.</p>`,
  lb: r => kv({ 'Toplam istek': r.total, 'Sunucu 1 / 2 / 3 işledi': r.served.join(' / '), 'Çöken sunucuya giden (hata)': r.errors, 'Kapasite aşımı (düşen)': r.overload, 'Başarı oranı': (r.successRate * 100).toFixed(1) + '%' }),
  backup: r => kv({ 'Dönem': r.term, 'Yedek anındaki kayıt': r.rowsAtBackup, 'Felaket öncesi kayıt': r.rowsBeforeDisaster, 'Felaket sonrası (yanlış DELETE)': r.rowsAfterDisaster, 'Geri yüklenen': r.rowsRestored, 'KAYBOLAN kayıt (RPO)': r.lostRows, 'Yedek süresi (ms)': r.backupMs, 'Geri yükleme süresi (ms) ≈ RTO': r.restoreMs }) + `<div class="callout mt">${esc(r.note)}</div>`
};

/* ---- sayfa ---- */
function expCard(id, title, why, body, resHTML, runLabel) {
  return `<div class="card mt" id="exp-${id}"><h2>${title}</h2><p class="muted">${why}</p>
  <details style="margin-bottom:8px"><summary class="tiny muted" style="cursor:pointer">Önce hipotezini yaz (isteğe bağlı, rapora girer)</summary><textarea data-lab="hyp" data-e="${id}" style="min-height:70px;margin-top:6px" placeholder="Ne olacağını düşünüyorsun ve neden?">${esc(LABUI.hyp[id] || '')}</textarea></details>
  ${body}<div class="row gap mt"><button class="btn primary" data-lab="run" data-e="${id}" ${LABUI.busy[id] ? 'disabled' : ''}>${LABUI.busy[id] ? 'Çalışıyor…' : runLabel}</button></div>
  ${resHTML ? `<div class="mt">${resHTML}</div>` : ''}</div>`;
}
const num = (k, label, v, step = 1) => `<label class="tiny muted">${label}<input type="text" inputmode="decimal" data-lab="p" data-k="${k}" value="${v}" style="width:90px;margin-left:6px;padding:4px 8px"></label>`;
function vCaseStudy() {
  const S = LABUI.status, P = LABUI.p, L = LABUI.last; D.lab ||= { runs: [] };
  const ready = S?.seeded, off = !ready ? 'disabled' : '';
  const res = id => L[id] ? R[id](L[id]) : '';
  const runs = D.lab.runs;
  return `<h1>OBİS Case Study Lab</h1><p class="muted">Üniversite sistemini örnek alan sanal bir altyapıda <b>ölç → değiştir → tekrar ölç</b> yaparsın. Deney 1–4 ve 7 <b>gerçek ölçümdür</b> (bu bilgisayardaki SQLite + gerçek HTTP yükü); 5 ve 6 tarayıcıda çalışan <b>basit modellerdir</b> ve öyle etiketlenmiştir. Sonuçlar “Rapor” bölümünde mülakatta anlatabileceğin bir çalışmaya dönüşür.</p>
  <div class="callout mt">Mutlak süreler üretim PostgreSQL/MySQL'inkiyle aynı olmaz. Öğrenilecek şey sayı değil, <b>önce/sonra oranı ve nedeni</b>. Mülakatta da böyle anlat: “yerel ölçümde şu fark çıktı, ağ üzerindeki DB'de etkisi şu yüzden daha büyük/küçük olur.”</div>
  <div class="card mt"><h2>0 · Kurulum</h2>${S?.error ? `<div class="callout bad">${esc(S.error)}</div>` : S ? (ready ? `<p>Veri seti hazır: <b>${S.students.toLocaleString('tr')}</b> öğrenci, <b>${S.enrollments.toLocaleString('tr')}</b> ders kaydı · indeks: <b>${S.hasIndex ? 'var' : 'yok'}</b></p>` : '<p class="muted">Henüz oluşturulmadı.</p>') : '<p class="muted">Yükleniyor…</p>'}
  <button class="btn ${ready ? '' : 'primary'}" data-lab="seed" ${LABUI.busy.seed ? 'disabled' : ''}>${LABUI.busy.seed ? 'Oluşturuluyor…' : ready ? 'Veri setini sıfırla' : 'Veri setini oluştur'}</button> <span class="tiny muted">Başlangıçta indeks yoktur (bilerek): önce “yavaş” durumu ölçeceksin.</span></div>
  ${expCard('sql', '1 · SQL sorgu optimizasyonu', 'Bir öğrencinin dönem derslerini getiren sorgu not açıklama günü saniyede binlerce kez çalışır. İndeks yokken ve varken planı ve süreyi karşılaştır.',
    `<div class="row gap wrap">${num('n', 'Sorgu sayısı', P.n)}<button class="btn sm" data-lab="idx" data-on="0" ${off}>İndeksi kaldır</button><button class="btn sm" data-lab="idx" data-on="1" ${off}>İndeks ekle</button><span class="tiny muted">Şu an: ${ready ? (S.hasIndex ? 'indeks VAR' : 'indeks YOK') : '—'}</span></div>`, res('sql'), 'Sorguyu ölç')}
  ${expCard('n1', '2 · API performans problemi: N+1', '“Öğrencilerin dersleri başlıklarıyla” ucu önce her ders için ayrı sorgu atıyor, sonra JOIN ile yazılıyor.', `<div class="row gap wrap">${num('students', 'Öğrenci', P.students)}${num('rtt', 'Ağ gecikmesi RTT (ms)', P.rtt)}</div>`, res('n1'), 'Karşılaştır')}
  ${expCard('cache', '3 · Cache uygulaması', 'Trafiğin %80\'i 1000 “sıcak” öğrencide. Cache-aside (TTL 60 sn) ile okuma sürelerini ve hit oranını ölç; ardından invalidation olmadığında bayat veriyi gör. Gözlem: DB indeksliyken cache kazancı küçüktür; indeksi kaldırıp Deney 4 üzerinde cache açık/kapalı yük testini karşılaştır, kazanç çok daha belirgindir (indeks yokken deney boyutu sunucuyu kilitlememek için sınırlandırılır).', `<div class="row gap wrap">${num('reads', 'Okuma sayısı', P.reads)}</div>`, res('cache'), 'Cache deneyini çalıştır')}
  ${expCard('load', '4 · Eşzamanlı kullanıcı yük testi (gerçek HTTP)', 'Ayrı bir iş parçacığındaki yük üreteci, sunucuya aynı anda N sanal kullanıcıyla gerçek HTTP istekleri atar. Üretim için 10.000 hedefi bu makinede ölçülmez: 10.000 kullanıcıyı kapasite modelinde (5) düşün; burada 2.000\'e kadar ölçersin. Yük üreteci ile sunucu aynı makinede olduğu için sayılar göreceli kıyas içindir.',
    `<div class="row gap wrap"><label class="tiny muted">Kullanıcı<select data-lab="p" data-k="users" style="margin-left:6px">${[50, 200, 500, 1000, 2000].map(u => `<option ${P.users == u ? 'selected' : ''}>${u}</option>`).join('')}</select></label><label class="tiny muted"><input type="checkbox" data-lab="p" data-k="cache" ${P.cache ? 'checked' : ''}> Cache açık</label><span class="tiny muted">Her kullanıcı 20 istek atar. İndeks: ${ready ? (S.hasIndex ? 'var' : 'yok') : '—'}</span></div>`, res('load'), 'Yük testini başlat')}
  ${expCard('cap', '5 · 10.000 eşzamanlı kullanıcı: kapasite modeli', 'Not açıklama sabahı: kaç sunucu, havuz ve cache oranıyla sistem dayanır? Parametreleri değiştir, darboğazın nereye kaydığını gör. (Model, ölçüm değil.)',
    `<div class="row gap wrap">${num('cap.users', 'Kullanıcı', P.cap.users)}${num('cap.think', 'İstekler arası süre (sn)', P.cap.think)}${num('cap.servers', 'Uygulama sunucusu', P.cap.servers)}${num('cap.rps', 'İstek/sn / sunucu', P.cap.rps)}${num('cap.pool', 'DB havuzu', P.cap.pool)}${num('cap.dbms', 'Sorgu süresi (ms)', P.cap.dbms)}${num('cap.hit', 'Cache hit oranı (0-1)', P.cap.hit)}</div>`, L.cap ? R.cap(L.cap) : '', 'Modeli hesapla')}
  ${expCard('lb', '6 · Load balancer mantığı ve sunucu çökmesi', '3 sunucu (kapasiteler 120/120/60 istek/sn), 240 istek/sn trafik. 30. saniyede 2. sunucu çöker. Algoritmayı ve health check\'i değiştir: round robin eşit olmayan kapasitede neden zorlanır, health check ne kazandırır? (Model.)',
    `<div class="row gap wrap"><label class="tiny muted">Algoritma<select data-lab="p" data-k="lb.algo" style="margin-left:6px">${[['rr', 'Round robin'], ['random', 'Rastgele'], ['lc', 'Least connections']].map(([v, n]) => `<option value="${v}" ${P.lb.algo === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="tiny muted"><input type="checkbox" data-lab="p" data-k="lb.health" ${P.lb.health ? 'checked' : ''}> Health check (5 sn'de fark eder)</label></div>`, L.lb ? R.lb(L.lb) : '', 'Simüle et')}
  ${expCard('backup', '7 · Çökme ve kurtarma: yedek / geri yükleme tatbikatı (gerçek)', 'Yedek alınır, sonra yeni kayıtlar gelir, sonra biri yanlışlıkla bir dönemin tüm kayıtlarını siler. Yedekten geri yükle ve neyin kaybolduğuna bak: RPO ve RTO soyut kavram olmaktan çıkar.', '', res('backup'), 'Tatbikatı çalıştır')}
  <div class="card mt" id="report"><div class="row between"><h2 style="margin:0">Rapor</h2><div class="row gap"><button class="btn sm" data-lab="copy" ${runs.length ? '' : 'disabled'}>Markdown kopyala</button><button class="btn sm ghost danger" data-lab="clear" ${runs.length ? '' : 'disabled'}>Temizle</button></div></div>
  ${runs.length ? `<p class="muted">Kaydedilen ${runs.length} çalışma. Her deney için son sonucun mülakatta anlatılacak özete dönüşür.</p>${labReportHTML()}` : '<p class="muted">Henüz deney çalıştırmadın.</p>'}</div>`;
}
const EXPN = { sql: 'SQL sorgu optimizasyonu', n1: 'N+1 sorgu problemi', cache: 'Cache uygulaması', load: 'Eşzamanlı kullanıcı yük testi', cap: 'Kapasite modeli (10.000 kullanıcı)', lb: 'Load balancer ve sunucu çökmesi', backup: 'Yedek/geri yükleme tatbikatı' };
const SKIP = new Set(['stages', 'note', 'plan']);
const fmtv = v => typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 1000) / 1000 : v;
const flat = r => Object.entries(r).filter(([k, v]) => v !== undefined && typeof v !== 'object' && !SKIP.has(k)).map(([k, v]) => `${k}=${fmtv(v)}`).join(', ');
const cond = r => r.exp === 'sql' || r.exp === 'cache' ? (r.result.hasIndex ? ' · indeks VAR' : ' · indeks YOK') : r.exp === 'load' ? ` · indeks ${r.result.hasIndex ? 'VAR' : 'YOK'}, cache ${r.result.cache ? 'AÇIK' : 'KAPALI'}` : '';
function lastRuns() { const m = new Map(); D.lab.runs.forEach(r => m.set(r.exp + cond(r), r)); return [...m.values()]; }   // koşul başına son sonuç => önce/sonra kıyası
function labReportHTML() {
  return lastRuns().map(r => `<div class="item" style="align-items:flex-start"><span><b>${esc(EXPN[r.exp])}</b><span class="tiny muted">${esc(cond(r))} · ${esc(r.date)} · ${r.engine === 'model' ? 'model' : 'ölçüm'}</span><br><span class="tiny">${esc(flat(r.result))}</span>${r.hyp ? `<br><span class="tiny muted">Hipotez: ${esc(r.hyp)}</span>` : ''}</span></div>`).join('');
}
function labMarkdown() {
  const L = lastRuns().map(r => `### ${EXPN[r.exp]}${cond(r)} (${r.engine === 'model' ? 'model' : 'ölçüm'}, ${r.date})\n${r.hyp ? `- Hipotez: ${r.hyp}\n` : ''}- Sonuç: ${flat(r.result)}\n${r.exp === 'sql' && r.result.plan ? `- Plan: ${r.result.plan.join(' | ')}\n` : ''}`);
  return `# OBİS Case Study Lab – Çalışma Raporu\n\nOrtam: yerel SQLite (${LABUI.status?.enrollments?.toLocaleString('tr') || '?'} ders kaydı), Node.js. Mutlak süreler üretim DB'sini temsil etmez; önce/sonra oranları ve nedenleri önemlidir.\n\n${L.join('\n')}\n## Çıkarımlarım\n- (kendi cümlelerinle yaz)\n`;
}
async function labRun(e) {
  const P = LABUI.p, n = k => Math.max(0, parseFloat(String(k).replace(',', '.')) || 0);
  LABUI.busy[e] = true; render();
  try {
    let r, engine = 'measured';
    if (e === 'sql') r = await labApi('sql', { n: n(P.n) || 200 });
    else if (e === 'n1') r = await labApi('nplus1', { students: n(P.students) || 100, rttMs: n(P.rtt) });
    else if (e === 'cache') r = await labApi('cache', { reads: n(P.reads) || 20000 });
    else if (e === 'load') r = await labApi('load', { users: +P.users, req: 20, cache: P.cache });
    else if (e === 'backup') r = await labApi('backup', {});
    else if (e === 'cap') { const c = P.cap; r = capacityModel({ users: n(c.users), think: Math.max(1, n(c.think)), servers: Math.max(1, n(c.servers)), rps: Math.max(1, n(c.rps)), pool: Math.max(1, n(c.pool)), dbms: Math.max(.1, n(c.dbms)), hit: Math.min(1, n(c.hit)) }); engine = 'model'; }
    else if (e === 'lb') { r = lbSim(P.lb); engine = 'model'; }
    LABUI.last[e] = r;
    D.lab.runs.push({ exp: e, date: localDate(), engine, hyp: LABUI.hyp[e] || '', result: e === 'cap' ? { ...r, stages: undefined } : r }); D.lab.runs = D.lab.runs.slice(-60); save();
  } catch (err) { LABUI.last[e] = null; alert('Deney başarısız: ' + err.message); }
  LABUI.busy[e] = false; await labRefresh(); render();
}
document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-lab]'); if (!b || b.tagName === 'SELECT' || b.type === 'checkbox' || b.tagName === 'TEXTAREA' || b.tagName === 'INPUT') return;
  const a = b.dataset.lab;
  if (a === 'seed') { if (LABUI.status?.seeded && !confirm('Veri seti sıfırlanacak (indeks de kalkar). Devam?')) return; LABUI.busy.seed = true; render(); try { await labApi('seed', {}); LABUI.last = {}; } catch (e) { alert(e.message); } LABUI.busy.seed = false; await labRefresh(); }
  else if (a === 'idx') { try { await labApi('index', { on: b.dataset.on === '1' }); } catch (e) { alert(e.message); } await labRefresh(); }
  else if (a === 'run') labRun(b.dataset.e);
  else if (a === 'copy') { await navigator.clipboard?.writeText(labMarkdown()); b.textContent = 'Kopyalandı'; setTimeout(() => b.textContent = 'Markdown kopyala', 1200); }
  else if (a === 'clear') { if (confirm('Rapor kayıtları silinsin mi?')) { D.lab.runs = []; save(); render(); } }
});
document.addEventListener('input', ev => {
  const t = ev.target; if (t.dataset?.lab === 'hyp') LABUI.hyp[t.dataset.e] = t.value;
  else if (t.dataset?.lab === 'p' && t.type !== 'checkbox' && t.tagName !== 'SELECT') setP(t.dataset.k, t.value);
});
document.addEventListener('change', ev => {
  const t = ev.target; if (t.dataset?.lab !== 'p') return;
  setP(t.dataset.k, t.type === 'checkbox' ? t.checked : t.value);
});
function setP(k, v) { const [a, b] = k.split('.'); if (b) LABUI.p[a][b] = v; else LABUI.p[a] = v; }
