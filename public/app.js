/* IT Interview Academy – client. State persisted via /api/state (data/db.json) with localStorage mirror. */
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ST = { not_started: 'Not Started', learning: 'Learning', practicing: 'Practicing', completed: 'Completed', needs_revision: 'Needs Revision' };
const CRIT = { technical: 'Teknik doğruluk', conceptual: 'Kavramsal bilgi', problemSolving: 'Problem çözme', communication: 'Profesyonel iletişim', completeness: 'Cevabın yeterliliği', realWorld: 'Gerçek hayat ilişkisi' };
const DOCS = {
  dns: [['RFC 1035 – Domain Names: Implementation and Specification', 'https://www.rfc-editor.org/rfc/rfc1035']],
  http: [['MDN – HTTP', 'https://developer.mozilla.org/en-US/docs/Web/HTTP'], ['RFC 9110 – HTTP Semantics', 'https://www.rfc-editor.org/rfc/rfc9110'], ['RFC 8446 – TLS 1.3', 'https://www.rfc-editor.org/rfc/rfc8446']],
  subnetting: [['RFC 1918 – Private Address Space', 'https://www.rfc-editor.org/rfc/rfc1918'], ['RFC 4632 – CIDR', 'https://www.rfc-editor.org/rfc/rfc4632']],
  rest: [['RFC 9110 – HTTP Semantics (methods, status codes)', 'https://www.rfc-editor.org/rfc/rfc9110'], ['MDN – HTTP request methods', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods']],
  jwt: [['RFC 7519 – JSON Web Token', 'https://www.rfc-editor.org/rfc/rfc7519'], ['OWASP Cheat Sheet Series', 'https://cheatsheetseries.owasp.org/']],
  indexing: [['PostgreSQL – Indexes', 'https://www.postgresql.org/docs/current/indexes.html'], ['PostgreSQL – Using EXPLAIN', 'https://www.postgresql.org/docs/current/using-explain.html']],
  acid: [['PostgreSQL – Transaction Isolation', 'https://www.postgresql.org/docs/current/transaction-iso.html']],
  caching: [['Redis documentation', 'https://redis.io/docs/']],
  loadbalancing: [['nginx – HTTP load balancing', 'https://nginx.org/en/docs/http/load_balancing.html']],
  sqli: [['OWASP – SQL Injection', 'https://owasp.org/www-community/attacks/SQL_Injection'], ['OWASP – SQL Injection Prevention Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html']],
  rpo: [['PostgreSQL – Backup and Restore', 'https://www.postgresql.org/docs/current/backup.html']],
  obis: [['KVKK – Kişisel Verileri Koruma Kurumu', 'https://www.kvkk.gov.tr/']],
  rca: [['Google SRE Book', 'https://sre.google/sre-book/table-of-contents/']],
  docker: [['Docker documentation', 'https://docs.docker.com/']]
};

/* ---------- state ---------- */
const emptyState = () => ({ version: 1, topics: {}, interviews: [], glossary: {}, scenarios: {}, studyLog: {}, plan: {}, settings: {}, updatedAt: 0 });
let D = emptyState(), AI = { ai: false }, syncOK = null;
const localDate = (d = new Date()) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
async function load() {
  let srv = null; const loc = JSON.parse(localStorage.getItem('iia') || 'null');
  try { srv = await (await fetch('/api/state')).json(); syncOK = true; } catch { syncOK = false; }
  const pick = !srv ? loc : (!loc ? srv : ((loc.updatedAt || 0) > (srv.updatedAt || 0) ? loc : srv));
  D = Object.assign(emptyState(), pick || {});
  try { AI = await (await fetch('/api/status')).json(); } catch { }
}
let saveT;
function save() {
  D.updatedAt = Date.now();
  localStorage.setItem('iia', JSON.stringify(D));
  clearTimeout(saveT);
  saveT = setTimeout(async () => {
    try { const r = await fetch('/api/state', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(D) }); syncOK = r.ok; } catch { syncOK = false; }
    renderFoot();
  }, 400);
}
/* ---------- helpers ---------- */
const lessonOf = id => window.LESSONS[id] ? id : (window.LESSON_ALIAS[id] || null);
const allTopics = () => MODULES.flatMap(m => m.topics.map(t => ({ ...t, mod: m })));
function tstate(key) { return D.topics[key] ||= { status: 'not_started', quiz: [], opened: null, last: null }; }
function topicStatus(id) { const l = lessonOf(id); return (D.topics[l || 't:' + id]?.status) || 'not_started'; }
function setStatus(key, st) { tstate(key).status = st; tstate(key).last = localDate(); save(); }
const chip = st => `<span class="chip s-${st}"><i class="dot"></i>${ST[st]}</span>`;
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
const cls = v => v >= 70 ? 'ok' : v >= 50 ? 'warn' : 'bad';
const bar = (v, c) => `<div class="bar ${c ?? ''}"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></div>`;
const fmtMin = s => s >= 3600 ? `${Math.floor(s / 3600)}s ${Math.round(s % 3600 / 60)}dk` : `${Math.round(s / 60)} dk`;
const modOfLesson = id => MODULES.find(m => m.id === window.LESSONS[id].module);
function rich(t) {
  let out = '', ul = false;
  for (const l of String(t).split('\n')) {
    if (l.startsWith('• ')) { if (!ul) { out += '<ul>'; ul = true; } out += `<li>${esc(l.slice(2))}</li>`; }
    else { if (ul) { out += '</ul>'; ul = false; } if (l.trim()) out += `<p>${esc(l)}</p>`; }
  }
  return out + (ul ? '</ul>' : '');
}
function codeBlock(c) {
  const body = c.text.split('\n').map(l => { const e = esc(l); const m = e.match(/^(\s*)(#|--|\/\/)(.*)$/); return m ? `${m[1]}<span class="c">${m[2]}${m[3]}</span>` : e; }).join('\n');
  return `<div class="code"><div class="cap"><span>${esc(c.caption || c.lang)} · <span class="mono">${esc(c.lang)}</span></span><button class="btn ghost sm" data-a="copy">Kopyala</button></div><pre>${body}</pre></div>`;
}
function seqSVG(d) {
  const n = d.actors.length, W = 960, pad = 80, col = (W - 2 * pad) / (n - 1), top = 44, row = 38, H = top + d.msgs.length * row + 24, x = i => pad + i * col;
  let s = `<svg viewBox="0 0 ${W} ${H}" class="seq" role="img" aria-label="${esc(d.title)}"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8b95ff"/></marker></defs>`;
  d.actors.forEach((a, i) => { s += `<line x1="${x(i)}" y1="32" x2="${x(i)}" y2="${H - 8}" class="life"/><rect x="${x(i) - 66}" y="6" width="132" height="26" rx="6" class="actor"/><text x="${x(i)}" y="23" class="atext">${esc(a)}</text>`; });
  d.msgs.forEach((m, k) => { const y = top + 16 + k * row, x1 = x(m[0]), x2 = x(m[1]), dir = x2 > x1 ? 1 : -1; s += `<line x1="${x1}" y1="${y}" x2="${x2 - dir * 4}" y2="${y}" class="arrow" marker-end="url(#ah)"/><text x="${(x1 + x2) / 2}" y="${y - 6}" class="mtext">${esc(m[2])}</text>`; });
  return s + '</svg>';
}
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- metrics ---------- */
function calc() {
  const L = Object.keys(LESSONS);
  const w = { not_started: 0, learning: .3, needs_revision: .3, practicing: .6, completed: 1 };
  const lessonProg = avg(L.map(id => w[tstate(id).status]));
  const lastQuiz = id => { const q = D.topics[id]?.quiz; return q?.length ? q[q.length - 1].score / 5 * 100 : null; };
  const quizAvg = avg(L.map(id => lastQuiz(id) ?? 0));
  const items = D.interviews.flatMap(s => s.items.map(i => ({ ...i, mode: s.mode, date: s.date })));
  const recent = items.slice(-10);
  const ivAvg = avg(recent.map(i => i.overall));
  const gl = Object.values(D.glossary).filter(Boolean).length;
  const scAvg = avg(SCENARIOS.map(s => D.scenarios[s.id]?.best ?? 0));
  const comp = [['Dersler', lessonProg * 100, .30], ['Mini testler', quizAvg, .20], ['Mülakat cevapları (son 10)', ivAvg, .25], ['Senaryo lab', scAvg, .15], ['Sözlük', pct(gl, GLOSSARY.length), .10]];
  const readiness = Math.round(comp.reduce((s, c) => s + c[1] * c[2], 0));
  const topics = allTopics(); const cnt = Object.fromEntries(Object.keys(ST).map(k => [k, 0]));
  topics.forEach(t => cnt[topicStatus(t.id)]++);
  const success = items.length ? pct(items.filter(i => i.overall >= 60).length, items.length) : null;
  const modScore = MODULES.map(m => {
    const v = [];
    L.filter(id => LESSONS[id].module === m.id).forEach(id => { const q = lastQuiz(id); if (q != null) v.push(q); });
    items.forEach(i => { const q = QUESTIONS.find(q => q.id === i.qid); const l = q?.lesson && lessonOf(q.lesson); if (l && LESSONS[l].module === m.id) v.push(i.overall); });
    return { m, score: v.length ? Math.round(avg(v)) : null, n: v.length };
  });
  const dates = Object.keys(D.studyLog).sort();
  return { readiness, comp, cnt, total: topics.length, success, items, modScore, gl, lastDate: dates[dates.length - 1] || null, lessonProg };
}
function recommendations() {
  const rec = []; const L = Object.keys(LESSONS);
  L.filter(id => tstate(id).status === 'needs_revision').forEach(id => rec.push({ t: `Tekrar: ${LESSONS[id].title}`, why: 'Son testte/mülakatta zayıf çıktı', href: `#/lesson/${id}` }));
  const wk = { ...D.topics };
  L.filter(id => tstate(id).status === 'completed' && tstate(id).last && (Date.now() - new Date(tstate(id).last)) / 864e5 > 7).forEach(id => rec.push({ t: `Tazele: ${LESSONS[id].title}`, why: '7+ gündür tekrar edilmedi — 5 soruluk hızlı test', href: `#/lesson/${id}` }));
  const day = currentDay(); if (day) rec.push({ t: `Gün ${day.day}: ${day.title}`, why: '14 günlük programdaki sıradaki gün', href: `#/plan/${day.day}` });
  const un = Object.keys(D.glossary).filter(k => D.glossary[k]).length < GLOSSARY.length;
  if (un) rec.push({ t: 'Sözlükten 5 yeni terim öğren', why: 'Mülakat dili için', href: '#/glossary' });
  const pend = SCENARIOS.find(s => !D.scenarios[s.id]); if (pend) rec.push({ t: `Senaryo: ${pend.title}`, why: 'Henüz denenmedi', href: `#/lab/${pend.id}` });
  return rec.slice(0, 5);
}
const dayDone = d => { const p = D.plan[d.day]; return p && ['theory', 'example', 'practice', 'interview', 'quiz', 'review'].every(k => p.done?.[k]); };
const currentDay = () => PLAN.find(d => !dayDone(d));

/* ---------- study timer ---------- */
let lastAct = Date.now();
['pointerdown', 'keydown', 'scroll', 'mousemove'].forEach(e => addEventListener(e, () => lastAct = Date.now(), { passive: true }));
setInterval(() => { if (document.visibilityState === 'visible' && Date.now() - lastAct < 60000) { const k = localDate(); D.studyLog[k] = (D.studyLog[k] || 0) + 15; save(); } }, 15000);

/* ---------- views ---------- */
const NAV = [['#/', 'Dashboard'], ['#/modules', 'Modüller'], ['#/interview', 'Mülakat Simülatörü'], ['#/lab', 'Senaryo Lab'], ['#/glossary', 'Sözlük'], ['#/plan', '14 Gün Planı'], ['#/casestudy', 'OBİS Case Study Lab'], ['#/settings', 'Ayarlar']];
function renderNav() {
  const h = location.hash || '#/'; const cur = NAV.reduce((b, n) => (h === n[0] || (n[0] !== '#/' && h.startsWith(n[0]))) ? n : b, NAV[0]);
  $('#nav').innerHTML = NAV.map(n => `<a href="${n[0]}" class="${n === cur ? 'on' : ''}">${n[1]}</a>`).join('');
}
function renderFoot() {
  $('#aiStatus').innerHTML = AI.ai ? `<i class="dot" style="background:var(--ok)"></i>AI değerlendirme: açık` : `<i class="dot" style="background:var(--warn)"></i>Kural tabanlı değerlendirme`;
  $('#aiStatus').title = AI.ai ? `Model: ${AI.model}` : 'ANTHROPIC_API_KEY tanımlı değil; cevaplar anahtar kavram eşleştirmesiyle değerlendirilir.';
  $('#syncStatus').textContent = syncOK === false ? 'Sunucuya kaydedilemiyor (yerel yedek aktif)' : 'Kayıtlı: data/db.json';
}

function vDashboard() {
  const c = calc(); const today = localDate(); const rec = recommendations();
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); const k = localDate(d); return { k, s: D.studyLog[k] || 0, l: ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'][d.getDay()] }; });
  const maxS = Math.max(...days.map(d => d.s), 600);
  const scored = c.modScore.filter(x => x.score != null).sort((a, b) => b.score - a.score);
  const strong = scored.slice(0, 3), weak = scored.slice().reverse().slice(0, 3);
  const need = Object.keys(LESSONS).filter(id => tstate(id).status !== 'completed').sort((a, b) => ['needs_revision', 'learning', 'practicing', 'not_started'].indexOf(tstate(a).status) - ['needs_revision', 'learning', 'practicing', 'not_started'].indexOf(tstate(b).status));
  const modRow = x => `<div class="item"><span>${esc(x.m.short)}</span><span style="width:50%">${bar(x.score, cls(x.score))}</span><span class="tiny muted">%${x.score}</span></div>`;
  return `<h1>Dashboard</h1><p class="muted">İlerlemen sunucuda kalıcı olarak saklanır. Hazırlık yüzdesi yalnızca <b>mevcut içerik</b> üzerinden hesaplanır (${Object.keys(LESSONS).length} ders, ${QUESTIONS.length} mülakat sorusu, ${SCENARIOS.length} senaryo).</p>
  <div class="card mt"><h3>Bugün için öneri</h3>${rec.length ? `<div class="list">${rec.map(r => `<div class="item"><span><a href="${r.href}">${esc(r.t)}</a><br><span class="tiny muted">${esc(r.why)}</span></span><a class="btn sm" href="${r.href}">Başla</a></div>`).join('')}</div>` : '<p class="muted">Harika, bekleyen öneri yok. Bir deneme mülakatı yap.</p>'}</div>
  <div class="grid g4 mt">
    <div class="card kpi"><div class="v">%${c.readiness}</div><div class="l">Genel hazırlık</div>${bar(c.readiness, cls(c.readiness))}</div>
    <div class="card kpi"><div class="v">${c.cnt.completed}<span class="muted" style="font-size:15px"> / ${c.total}</span></div><div class="l">Tamamlanan konu (konu haritası)</div>${bar(pct(c.cnt.completed, c.total))}</div>
    <div class="card kpi"><div class="v">${c.success == null ? '—' : '%' + c.success}</div><div class="l">Mülakat başarı oranı (≥60 puan)</div>${c.success == null ? '' : bar(c.success, cls(c.success))}</div>
    <div class="card kpi"><div class="v">${fmtMin(D.studyLog[today] || 0)}</div><div class="l">Bugünkü çalışma · öğrenilen terim: ${c.gl}/${GLOSSARY.length}</div>${bar(Math.min(100, (D.studyLog[today] || 0) / 36))}</div>
  </div>
  <div class="grid g2 mt">
    <div class="card"><h3>Hazırlık bileşenleri</h3>${c.comp.map(x => `<div class="item"><span>${x[0]} <span class="tiny muted">(ağırlık %${x[2] * 100})</span></span><span style="width:40%">${bar(x[1], cls(x[1]))}</span><span class="tiny muted">%${Math.round(x[1])}</span></div>`).join('')}<p class="tiny muted" style="margin-top:8px">Veri girilmeyen bileşen 0 sayılır: yüzde, gerçek hazırlığını abartmasın diye muhafazakâr hesaplanır.</p></div>
    <div class="card"><h3>Son 7 gün çalışma süresi</h3><div class="bars">${days.map(d => `<div><span class="tiny muted">${d.s ? Math.round(d.s / 60) : ''}</span><i class="${d.k === today ? 'today' : ''}" style="height:${Math.round(d.s / maxS * 70)}px"></i><span class="tiny muted">${d.l}</span></div>`).join('')}</div><p class="tiny muted" style="margin-top:8px">Son çalışma: ${c.lastDate ? esc(c.lastDate) : '—'} · dakika cinsinden, yalnızca aktif kullanım sayılır.</p></div>
  </div>
  <div class="grid g2 mt">
    <div class="card"><h3>En güçlü alanlar</h3>${strong.length ? strong.map(modRow).join('') : '<p class="muted">Henüz test/mülakat verisi yok.</p>'}<div class="hr"></div><h3>En zayıf alanlar</h3>${weak.length ? weak.map(modRow).join('') : '<p class="muted">Henüz veri yok.</p>'}</div>
    <div class="card"><h3>Deneme mülakatı puanları</h3>${D.interviews.length ? `<table><tr><th>Tarih</th><th>Mod</th><th>Soru</th><th>Puan</th></tr>${D.interviews.slice(-6).reverse().map(s => `<tr><td>${esc(s.date)}</td><td>${esc(s.modeName)}</td><td>${s.items.length}</td><td><b>${s.avg}</b></td></tr>`).join('')}</table>` : '<p class="muted">Henüz mülakat yapılmadı.</p>'}<p style="margin-top:10px"><a class="btn sm" href="#/interview">Mülakat başlat</a></p></div>
  </div>
  <div class="grid g2 mt">
    <div class="card"><h3>Konu durumları (${c.total} konu)</h3>${Object.keys(ST).map(k => `<div class="item"><span>${chip(k)}</span><span style="width:50%">${bar(pct(c.cnt[k], c.total))}</span><span class="tiny muted">${c.cnt[k]}</span></div>`).join('')}<p class="tiny muted" style="margin-top:8px">Tam ders içeriği olan konular: ${Object.keys(LESSONS).length} ders. Diğer konular konu haritasında kendin işaretleyebileceğin şekilde bekler.</p></div>
    <div class="card"><h3>Öğrenilmesi gereken dersler</h3><div class="list">${need.slice(0, 8).map(id => `<div class="item"><a href="#/lesson/${id}">${esc(LESSONS[id].title)}</a>${chip(tstate(id).status)}</div>`).join('') || '<p class="muted">Tüm mevcut dersler tamamlandı.</p>'}</div></div>
  </div>`;
}

function vModules() {
  return `<h1>Modüller</h1><p class="muted">10 modül, ${allTopics().length} konu. <span class="tag-ready">●</span> işaretli konuların tam dersi var; diğerleri kendi durumunu işaretleyebileceğin konu haritasıdır (ders içeriği sonraki aşamada).</p>
  <div class="mods mt">${MODULES.map(m => {
    const ts = m.topics, done = ts.filter(t => topicStatus(t.id) === 'completed').length, ready = ts.filter(t => lessonOf(t.id)).length;
    return `<div class="card"><div class="row between"><h2 style="margin:0">${esc(m.title)}</h2><span class="tiny muted">${done}/${ts.length} tamamlandı · ${ready} konuda ders var</span></div><div style="margin:8px 0 10px">${bar(pct(done, ts.length))}</div>
    <div>${ts.map(t => `<span class="topic"><a href="#/topic/${t.id}"><i class="dot s-${topicStatus(t.id)}" style="background:${{ completed: 'var(--ok)', practicing: 'var(--info)', learning: 'var(--warn)', needs_revision: 'var(--bad)', not_started: '#4a4a52' }[topicStatus(t.id)]}"></i>${esc(t.name)}${lessonOf(t.id) ? '<span class="tag-ready">●</span>' : ''}</a></span>`).join('')}</div></div>`;
  }).join('')}</div>`;
}

function vTopic(id) {
  const t = allTopics().find(x => x.id === id); if (!t) return '<h1>Konu bulunamadı</h1>';
  const l = lessonOf(id);
  if (l) { return `<div class="callout info">“${esc(t.name)}” konusu <b>${esc(LESSONS[l].title)}</b> dersi içinde işlenir.</div>` + vLesson(l, t.name); }
  const st = topicStatus(id);
  return `<p class="tiny muted"><a href="#/modules">Modüller</a> / ${esc(t.mod.title)}</p><h1>${esc(t.name)}</h1>
  <div class="card mt"><p>Bu konu için ayrıntılı ders henüz hazırlanmadı (MVP aşamasında ${Object.keys(LESSONS).length} çekirdek ders var). Şimdilik konu haritası olarak çalışır: konuyu resmî dokümantasyondan çalışıp kendi durumunu işaretleyebilirsin.</p>
  <div class="row gap"><span class="muted">Durumun:</span>${statusSelect('t:' + id, st)}</div></div>
  <div class="card mt"><h3>Aynı modülden dersler</h3>${Object.keys(LESSONS).filter(k => LESSONS[k].module === t.mod.id).map(k => `<p><a href="#/lesson/${k}">${esc(LESSONS[k].title)}</a></p>`).join('') || '<p class="muted">Bu modülde henüz ders yok.</p>'}</div>`;
}
const statusSelect = (key, st) => `<select data-a="setstatus" data-k="${esc(key)}" aria-label="Durum">${Object.keys(ST).map(k => `<option value="${k}" ${k === st ? 'selected' : ''}>${ST[k]}</option>`).join('')}</select>`;

let QZ = null, REVEAL = {};
function vLesson(id, aliasName) {
  const L = LESSONS[id]; if (!L) return '<h1>Ders bulunamadı</h1>';
  const s = tstate(id); if (s.status === 'not_started') { s.status = 'learning'; }
  s.opened = localDate(); s.last = localDate(); save();
  if (!QZ || QZ.id !== id) QZ = { id, order: L.quiz.map(q => shuffle(q.o.map((_, i) => i))), ans: [], done: false };
  const m = modOfLesson(id); const last = s.quiz[s.quiz.length - 1];
  const sec = (n, title, body) => `<div class="sec"><div class="card"><h2><span class="num">${n}</span>${title}</h2>${body}</div></div>`;
  const rel = L.related.map(r => { const t = allTopics().find(x => x.id === r); if (t) return `<span class="topic"><a href="#/topic/${r}">${esc(t.name)}</a></span>`; return LESSONS[r] ? `<span class="topic"><a href="#/lesson/${r}">${esc(LESSONS[r].title)}</a></span>` : ''; }).join('');
  return `<p class="tiny muted"><a href="#/modules">Modüller</a> / ${esc(m.title)}</p>
  <div class="row between wrap gap"><div><h1>${esc(L.title)}</h1><div class="muted">${esc(L.en)}</div></div><div class="row gap">${chip(s.status)}${statusSelect(id, s.status)}</div></div>
  <div class="card mt"><h3>Ne işe yarar?</h3><p style="margin:0">${esc(L.purpose)}</p><p class="tiny muted" style="margin:8px 0 0">Seviye: ${['Başlangıç', 'Orta', 'İleri'][L.level - 1]}${last ? ` · Son test: ${last.score}/5 (${esc(last.date)})` : ''}</p></div>
  ${sec(1, 'Basit anlatım', `<div class="prose"><p>${esc(L.simple)}</p></div>`)}
  ${sec(2, 'Teknik anlatım', `<div class="prose">${rich(L.technical)}</div>`)}
  ${sec(3, 'Gerçek hayat örneği (Üniversite Bilgi İşlem)', `<div class="prose"><p>${esc(L.example)}</p></div>${L.diagram ? `<h3 style="margin-top:12px">${esc(L.diagram.title)}</h3>${seqSVG(L.diagram)}` : ''}`)}
  ${sec(4, 'Teknik uygulama', codeBlock(L.code))}
  ${sec(5, 'Mülakat bilgisi: bu konu neden önemli?', `<div class="prose"><p>${esc(L.why)}</p></div>`)}
  ${sec(6, 'Örnek mülakat sorusu & güçlü cevap', `<p><b>${esc(L.question)}</b></p><textarea id="selfAns" placeholder="Önce kendi cevabını yaz (aktif hatırlama öğrenmeyi artırır)…" data-draft="self:${id}">${esc(REVEAL['d:' + id] || '')}</textarea><div class="row gap mt"><button class="btn" data-a="reveal" data-k="${id}">Örnek cevabı göster</button><span class="tiny muted">En az bir cümle yazmadan gösterilmez.</span></div><div id="ideal" class="${REVEAL[id] ? '' : 'hide'}"><div class="callout info mt"><b>Örnek güçlü cevap</b><br>${esc(L.answer)}</div></div>`)}
  ${sec(7, 'Kritik noktalar: sık yapılan hatalar', `<ul class="ul-plain">${L.pitfalls.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`)}
  ${sec(8, 'İlgili kavramlar', rel || '<span class="muted">—</span>')}
  ${sec(9, 'Mini test (5 soru)', quizHTML(id))}
  ${DOCS[id] ? `<div class="sec"><div class="card flat"><h3>Resmî / birincil kaynaklar</h3>${DOCS[id].map(d => `<p style="margin:3px 0"><a href="${d[1]}" target="_blank" rel="noopener noreferrer">${esc(d[0])}</a></p>`).join('')}<p class="tiny muted">Bağlantılar bu uygulama içinden doğrulanmadı; içerik zamanla güncellenebilir, kritik bilgiyi kaynaktan teyit et.</p></div></div>` : ''}`;
}
function quizHTML(id) {
  const L = LESSONS[id];
  return L.quiz.map((q, qi) => {
    const ord = QZ.order[qi];
    return `<div style="margin-bottom:14px"><p><b>${qi + 1}.</b> ${esc(q.q)}</p>${ord.map(oi => {
      const chosen = QZ.ans[qi] === oi, right = oi === q.a;
      const c = QZ.done ? (right ? 'right' : chosen ? 'wrong' : '') : '';
      return `<label class="opt ${c}"><input type="radio" name="q${qi}" ${chosen ? 'checked' : ''} ${QZ.done ? 'disabled' : ''} data-a="pick" data-q="${qi}" data-o="${oi}"><span>${esc(q.o[oi])}</span></label>`;
    }).join('')}${QZ.done ? `<p class="tiny muted">${QZ.ans[qi] === q.a ? '✓ Doğru. ' : '✗ Yanlış. '}${esc(q.e)}</p>` : ''}</div>`;
  }).join('') + (QZ.done ? `<div class="callout ${QZ.score >= 4 ? 'info' : 'bad'}"><b>Sonuç: ${QZ.score}/5</b> — ${QZ.score >= 4 ? 'Yeterli seviye: konu Completed olarak işaretlendi.' : QZ.score === 3 ? 'Orta: Practicing. Yanlışlarını gözden geçirip tekrar dene.' : 'Zayıf: Needs Revision. Teknik anlatım bölümünü tekrar oku; soru sırası ve şıklar yeniden karışacak.'}</div><p><button class="btn" data-a="retake" data-k="${id}">Testi tekrarla</button></p>` : `<button class="btn primary" data-a="submitquiz" data-k="${id}">Testi bitir</button>`);
}

/* ----- interview ----- */
let IV = null;
function pickQuestions(mode, n) {
  const byD = d => shuffle(QUESTIONS.filter(q => q.d === d));
  if (mode === 'mixed' || mode === 'final') { const cnt = mode === 'final' ? [3, 5, 4] : [3, 3, 2]; return [1, 2, 3].flatMap((d, i) => byD(d).slice(0, cnt[i])); }
  return QUESTIONS.filter(q => q.mode === mode).sort((a, b) => a.d - b.d);
}
function startInterview(mode) {
  const info = mode === 'final' ? { name: 'Kapsamlı Mülakat Simülasyonu (Gün 14)' } : INTERVIEW_MODES.find(m => m.id === mode);
  IV = { mode, modeName: info.name, qs: pickQuestions(mode), i: 0, draft: '', phase: 'answer', ev: null, results: [], err: '' };
  location.hash = '#/interview/run';
}
function vInterviewHome() {
  const past = D.interviews.slice(-5).reverse();
  return `<h1>Mülakat Simülatörü</h1><p class="muted">Sorular kolaydan zora ilerler. Her cevap 6 kritere göre puanlanır; ${AI.ai ? 'değerlendirme AI ile bağlam içinde yapılır.' : '<b>şu an kural tabanlı mod</b>: anahtar kavram eşleştirmesi + yapı kontrolü kullanılır. Bağlamsal AI değerlendirmesi için sunucuyu <span class="mono">ANTHROPIC_API_KEY</span> ile başlat.'}</p>
  <div class="grid g2 mt">${INTERVIEW_MODES.map(m => { const n = m.id === 'mixed' ? 8 : QUESTIONS.filter(q => q.mode === m.id).length; return `<div class="card"><h2>${esc(m.name)}</h2><p class="muted">${esc(m.desc)} · ${n} soru</p><button class="btn primary" data-a="startiv" data-k="${m.id}">Başlat</button></div>`; }).join('')}</div>
  <div class="card mt"><h2>Kapsamlı simülasyon (14. gün)</h2><p class="muted">Tüm modlardan 12 soru: 3 kolay, 5 orta, 4 zor. Programın sonunda gerçek sınav gibi çöz.</p><button class="btn" data-a="startiv" data-k="final">Kapsamlı simülasyonu başlat</button></div>
  ${past.length ? `<div class="card mt"><h3>Son mülakatlar</h3><table><tr><th>Tarih</th><th>Mod</th><th>Soru</th><th>Ortalama</th></tr>${past.map(s => `<tr><td>${esc(s.date)}</td><td>${esc(s.modeName)}</td><td>${s.items.length}</td><td><b>${s.avg}</b></td></tr>`).join('')}</table></div>` : ''}`;
}
function evalHTML(ev, ref) {
  const rows = Object.keys(CRIT).map(k => `<div class="crit"><span>${CRIT[k]}</span>${bar(ev.scores[k] * 10, cls(ev.scores[k] * 10))}<span class="tiny muted">${ev.scores[k]}/10</span></div>`).join('');
  const ul = (a, empty) => a?.length ? `<ul class="ul-plain">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p class="muted">${empty}</p>`;
  return `<div class="card mt"><div class="row between"><h2 style="margin:0">Değerlendirme</h2><span class="chip">${ev.engine === 'ai' ? 'AI · ' + esc(ev.model) : 'Kural tabanlı tahmin'}</span></div>
  <p style="font-size:22px;font-weight:600;margin:10px 0">${ev.overall}<span class="muted" style="font-size:14px"> / 100</span></p>${rows}
  ${ev.aiError ? `<div class="callout bad mt">AI çağrısı başarısız (${esc(ev.aiError)}); kural tabanlı değerlendirmeye düşüldü.</div>` : ''}
  <div class="grid g2 mt"><div><h3>Doğru yaptıkların</h3>${ul(ev.correct, 'Belirgin bir doğru nokta yok.')}</div><div><h3>Eksik noktalar</h3>${ul(ev.missing, 'Belirgin bir eksik yok.')}</div></div>
  ${ev.corrections?.length ? `<h3 class="mt">Düzeltmeler</h3>${ul(ev.corrections)}` : ''}${ev.notes ? `<div class="callout mt">${esc(ev.notes)}</div>` : ''}
  <h3 class="mt">${ev.strongerAnswer ? 'Daha güçlü cevap (AI)' : 'Daha güçlü örnek cevap'}</h3><div class="callout info">${esc(ev.strongerAnswer || ref.ideal || ref.ref)}</div>
  ${ev.strongerAnswer && (ref.ideal || ref.ref) ? `<h3 class="mt">Referans cevap</h3><div class="callout info">${esc(ref.ideal || ref.ref)}</div>` : ''}</div>`;
}
function vInterviewRun() {
  if (!IV) return vInterviewHome();
  if (IV.done) return vInterviewSummary();
  const q = IV.qs[IV.i];
  const les = q.lesson && lessonOf(q.lesson);
  return `<p class="tiny muted"><a href="#/interview">Mülakat Simülatörü</a> / ${esc(IV.modeName)}</p>
  <div class="row between"><h1>Soru ${IV.i + 1} / ${IV.qs.length}</h1><span class="chip">Seviye: ${['Kolay', 'Orta', 'Zor'][q.d - 1]}</span></div>${bar(IV.i / IV.qs.length * 100)}
  <div class="card mt"><p style="font-size:16px;margin:0"><b>${esc(q.q)}</b></p></div>
  ${IV.phase === 'answer' || IV.phase === 'loading' ? `<div class="mt"><textarea id="ivAns" data-draft="iv" placeholder="Cevabını mülakatta konuşur gibi yaz: tanım, mantık, gerçek hayat örneği…" ${IV.phase === 'loading' ? 'disabled' : ''}>${esc(IV.draft)}</textarea>${IV.err ? `<div class="callout bad mt">${esc(IV.err)}</div>` : ''}
  <div class="row gap mt"><button class="btn primary" data-a="submitiv" ${IV.phase === 'loading' ? 'disabled' : ''}>${IV.phase === 'loading' ? 'Değerlendiriliyor…' : 'Cevabı gönder'}</button><button class="btn ghost" data-a="skipiv" ${IV.phase === 'loading' ? 'disabled' : ''}>Bilmiyorum</button></div></div>`
    : `<div class="card mt"><h3>Senin cevabın</h3><p style="white-space:pre-wrap;margin:0">${esc(IV.draft) || '<span class="muted">(boş bırakıldı)</span>'}</p></div>${evalHTML(IV.ev, q)}
  ${les ? `<p class="mt">İlgili konu: <a href="#/lesson/${les}">${esc(LESSONS[les].title)}</a></p>` : ''}
  <p class="mt"><button class="btn primary" data-a="nextiv">${IV.i + 1 < IV.qs.length ? 'Sonraki soru' : 'Mülakatı bitir'}</button></p>`}`;
}
function vInterviewSummary() {
  const r = IV.results, a = Math.round(avg(r.map(x => x.overall)));
  const cr = Object.keys(CRIT).map(k => [CRIT[k], Math.round(avg(r.map(x => x.scores[k])) * 10)]);
  const weak = r.filter(x => x.overall < 60);
  return `<h1>Mülakat tamamlandı</h1><div class="card mt"><p style="font-size:26px;font-weight:600;margin:0">${a}<span class="muted" style="font-size:14px"> / 100 · ${esc(IV.modeName)}</span></p><p class="muted">${a >= 75 ? 'Güçlü sonuç; yine de zayıf cevaplarını gözden geçir.' : a >= 55 ? 'Orta seviye: temel var, derinlik ve örnek eksik.' : 'Henüz hazır değilsin; ilgili dersleri çalış ve tekrar dene — bu normal bir başlangıç.'}</p>
  ${cr.map(c => `<div class="crit"><span>${c[0]}</span>${bar(c[1], cls(c[1]))}<span class="tiny muted">${Math.round(c[1] / 10)}/10</span></div>`).join('')}</div>
  <div class="card mt"><h3>Soru bazında</h3><table>${r.map(x => { const q = QUESTIONS.find(q => q.id === x.qid), l = q.lesson && lessonOf(q.lesson); return `<tr><td>${esc(q.q)}</td><td><b>${x.overall}</b></td><td>${l ? `<a href="#/lesson/${l}">${esc(LESSONS[l].title)}</a>` : ''}</td></tr>`; }).join('')}</table></div>
  ${weak.length ? `<div class="callout mt">Tekrar etmen gereken konular otomatik işaretlendi (puan &lt; 40 ve konu daha önce çalışıldıysa Needs Revision).</div>` : ''}
  <p class="mt"><a class="btn primary" href="#/interview">Yeni mülakat</a> <a class="btn" href="#/">Dashboard</a></p>`;
}
async function evaluate(payload) {
  const r = await fetch('/api/evaluate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Sunucu hatası');
  return r.json();
}
function finishIV() {
  const a = Math.round(avg(IV.results.map(x => x.overall)));
  D.interviews.push({ id: Date.now(), date: localDate(), mode: IV.mode, modeName: IV.modeName, avg: a, items: IV.results.map(x => ({ qid: x.qid, overall: x.overall, scores: x.scores, skipped: !!x.skipped, engine: x.engine })) });
  IV.results.forEach(x => { const q = QUESTIONS.find(q => q.id === x.qid); const l = q.lesson && lessonOf(q.lesson); if (l && x.overall < 40 && ['learning', 'practicing', 'completed'].includes(tstate(l).status)) { tstate(l).status = 'needs_revision'; } });
  IV.done = true; save();
}

/* ----- lab ----- */
let LB = null;
function vLab() {
  return `<h1>Senaryo Laboratuvarı</h1><p class="muted">Bu bölümde çözüm baştan verilmez: önce yönlendirici sorularla düşünür, kendi cevabını yazarsın; <b>değerlendirme ve referans yaklaşım cevaptan sonra</b> açılır.</p>
  <div class="card mt"><div class="list">${SCENARIOS.map((s, i) => { const d = D.scenarios[s.id]; return `<div class="item"><span><span class="tiny muted">${i + 1}.</span> <a href="#/lab/${s.id}">${esc(s.title)}</a><br><span class="tiny muted">${esc(s.mod)}</span></span><span>${d ? `<span class="chip s-completed"><i class="dot"></i>En iyi ${d.best}</span>` : '<span class="chip s-not_started"><i class="dot"></i>Denenmedi</span>'}</span></div>`; }).join('')}</div></div>
  <div class="card mt"><h2>OBİS Case Study Lab</h2><p class="muted">Sanal üniversite altyapısında gerçek ölçüm yapan deneyler: indeks, N+1, cache, yük testi, yedek-geri yükleme ve kapasite/load balancer modelleri.</p><a class="btn primary" href="#/casestudy">Laboratuvara git</a></div>`;
}
function vScenario(id) {
  const s = SCENARIOS.find(x => x.id === id); if (!s) return '<h1>Senaryo bulunamadı</h1>';
  if (!LB || LB.id !== id) LB = { id, draft: '', phase: 'answer', ev: null, err: '' };
  const les = lessonOf(s.lesson); const d = D.scenarios[id];
  return `<p class="tiny muted"><a href="#/lab">Senaryo Lab</a> / ${esc(s.mod)}</p><h1>${esc(s.title)}</h1>
  <div class="card mt"><p style="margin:0">${esc(s.prompt)}</p></div>
  <div class="card mt"><h3>Önce düşün</h3><ul class="ul-plain">${s.think.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
  ${LB.phase !== 'done' ? `<div class="mt"><textarea data-draft="lb" id="lbAns" placeholder="Adım adım yaklaşımını yaz: önce ne yaparsın, neye bakarsın, hangi sırayla, neden…" ${LB.phase === 'loading' ? 'disabled' : ''}>${esc(LB.draft)}</textarea>${LB.err ? `<div class="callout bad mt">${esc(LB.err)}</div>` : ''}<div class="row gap mt"><button class="btn primary" data-a="submitlb" ${LB.phase === 'loading' ? 'disabled' : ''}>${LB.phase === 'loading' ? 'Değerlendiriliyor…' : 'Cevabı gönder'}</button></div></div>`
    : `<div class="card mt"><h3>Senin cevabın</h3><p style="white-space:pre-wrap;margin:0">${esc(LB.draft)}</p></div>${evalHTML(LB.ev, s)}<p class="mt"><button class="btn" data-a="retrylb">Yeniden dene</button> ${les ? `<a class="btn" href="#/lesson/${les}">İlgili ders: ${esc(LESSONS[les].title)}</a>` : ''}</p>`}
  ${d ? `<p class="tiny muted mt">Denemeler: ${d.attempts.map(a => a.overall).join(' → ')}</p>` : ''}`;
}

/* ----- glossary ----- */
let GF = { q: '', f: 'all' };
function vGlossary() {
  const known = Object.values(D.glossary).filter(Boolean).length;
  const list = GLOSSARY.map((g, i) => ({ ...g, i })).filter(g => (GF.f === 'all' || (GF.f === 'known' ? D.glossary[g.i] : !D.glossary[g.i])) && (g.en + g.tr + g.short).toLowerCase().includes(GF.q.toLowerCase()));
  return `<h1>Teknik Terimler Sözlüğü</h1><p class="muted">${known}/${GLOSSARY.length} terim öğrenildi. Terimi kendi cümlenle açıklayabiliyorsan “Öğrendim” olarak işaretle.</p>
  <div class="row gap wrap mt"><input type="search" id="gq" placeholder="Terim ara…" value="${esc(GF.q)}" style="max-width:300px" aria-label="Ara"><select data-a="gfilter" aria-label="Filtre"><option value="all" ${GF.f === 'all' ? 'selected' : ''}>Hepsi</option><option value="unknown" ${GF.f === 'unknown' ? 'selected' : ''}>Öğrenmediklerim</option><option value="known" ${GF.f === 'known' ? 'selected' : ''}>Öğrendiklerim</option></select></div>
  <div class="mods mt">${list.map(g => `<details class="card"><summary style="cursor:pointer;display:flex;justify-content:space-between;gap:10px"><span><b>${esc(g.en)}</b> <span class="muted">— ${esc(g.tr)}</span></span>${D.glossary[g.i] ? '<span class="chip s-completed"><i class="dot"></i>Öğrenildi</span>' : ''}</summary>
    <p style="margin-top:10px">${esc(g.short)}</p><h3>Teknik açıklama</h3><p>${esc(g.tech)}</p><h3>Örnek cümle</h3><p class="mono" style="font-size:12.5px">${esc(g.ex)}</p><h3>Mülakatta kullanımı</h3><p>${esc(g.intv)}</p>
    <label class="check"><input type="checkbox" data-a="gknown" data-k="${g.i}" ${D.glossary[g.i] ? 'checked' : ''}> Öğrendim</label></details>`).join('') || '<p class="muted">Sonuç yok.</p>'}</div>`;
}

/* ----- plan ----- */
const DAYKEYS = [['theory', 'Teorik eğitim'], ['example', 'Teknik örnek'], ['practice', 'Uygulama'], ['interview', 'Mülakat soruları'], ['quiz', 'Mini sınav'], ['review', 'Gün sonu değerlendirmesi']];
function vPlan(n) {
  const cur = currentDay(); const sel = PLAN.find(d => d.day === +n) || cur || PLAN[PLAN.length - 1];
  const p = D.plan[sel.day] ||= { done: {}, note: '' };
  const g = sel.glossary.map(i => GLOSSARY[i]?.en).filter(Boolean);
  return `<h1>14 Günlük Program</h1><p class="muted">${PLAN.filter(dayDone).length}/14 gün tamamlandı. Her gün: teori → örnek → uygulama → mülakat → mini sınav → gün sonu değerlendirmesi.</p>
  <div class="row gap wrap mt">${PLAN.map(d => `<a class="btn sm ${d.day === sel.day ? 'primary' : ''}" href="#/plan/${d.day}" ${dayDone(d) ? 'style="border-color:var(--ok)"' : ''}>${d.day}${dayDone(d) ? ' ✓' : ''}</a>`).join('')}</div>
  <div class="card mt"><div class="row between"><h2 style="margin:0">Gün ${sel.day}: ${esc(sel.title)}</h2>${cur && cur.day === sel.day ? '<span class="chip s-learning"><i class="dot"></i>Bugünün hedefi</span>' : ''}</div>
  ${DAYKEYS.map(([k, label]) => {
    let det = '';
    if (k === 'theory') det = sel.lessons.map(l => `<a href="#/lesson/${l}">${esc(LESSONS[l].title)}</a> ${chip(tstate(l).status)}`).join(' · ') + (sel.concepts.length ? `<br><span class="tiny muted">Konu haritasından (ders içeriği sonraki aşamada, resmî dokümantasyondan çalış): ${sel.concepts.map(esc).join(', ')}</span>` : '');
    if (k === 'example') det = `<span class="tiny muted">Derslerdeki “Teknik uygulama” kod bloğunu çalıştır/oku: ${sel.lessons.map(l => `<a href="#/lesson/${l}">${esc(LESSONS[l].title)}</a>`).join(', ')}</span>`;
    if (k === 'practice') det = sel.scenario ? `<a href="#/lab/${sel.scenario}">${esc(SCENARIOS.find(s => s.id === sel.scenario).title)}</a> ${D.scenarios[sel.scenario] ? chip('completed') : ''}` : '<span class="tiny muted">Bugünün dersindeki kod örneğini kendi makinende dene.</span>';
    if (k === 'interview') det = sel.final ? `<button class="btn sm primary" data-a="startiv" data-k="final">Kapsamlı simülasyonu başlat</button>` : `<button class="btn sm" data-a="startiv" data-k="${sel.mode}">${esc(INTERVIEW_MODES.find(m => m.id === sel.mode).name)} başlat</button>${g.length ? `<br><span class="tiny muted">Bugünün terimleri: ${g.map(esc).join(', ')} (<a href="#/glossary">Sözlük</a>)</span>` : ''}`;
    if (k === 'quiz') det = sel.lessons.map(l => `<a href="#/lesson/${l}">${esc(LESSONS[l].title)} testi</a>${D.topics[l]?.quiz?.length ? ` <span class="tiny muted">(son ${D.topics[l].quiz.at(-1).score}/5)</span>` : ''}`).join(' · ');
    if (k === 'review') det = `<textarea data-draft="plan:${sel.day}" placeholder="1) Bugün ne öğrendim? 2) Hangi nokta net değil? 3) Yarın neyi tekrar edeceğim?" style="min-height:90px;margin-top:6px">${esc(p.note)}</textarea>`;
    return `<div class="check" style="align-items:flex-start"><input type="checkbox" data-a="plantick" data-d="${sel.day}" data-k="${k}" ${p.done[k] ? 'checked' : ''} style="margin-top:4px"><div style="flex:1"><b>${label}</b><div>${det}</div></div></div>`;
  }).join('')}</div>
  ${sel.final ? `<div class="callout info mt">Gün 14: Kapsamlı simülasyon sonunda dashboard’daki mülakat puanlarına, zayıf alanlarına ve Needs Revision konularına bakarak sonraki çalışma planını belirle.</div>` : ''}`;
}

/* ---------- router ---------- */
function render() {
  const [, route, arg] = (location.hash || '#/').split('/');
  let html;
  switch (route) {
    case '': case undefined: html = vDashboard(); break;
    case 'modules': html = vModules(); break;
    case 'topic': html = vTopic(arg); break;
    case 'lesson': html = vLesson(arg); break;
    case 'interview': html = arg === 'run' ? vInterviewRun() : vInterviewHome(); break;
    case 'lab': html = arg ? vScenario(arg) : vLab(); break;
    case 'glossary': html = vGlossary(); break;
    case 'plan': html = vPlan(arg); break;
    case 'casestudy': html = vCaseStudy(); if (!LABUI.status) labRefresh(); break;
    case 'settings': html = vSettings(); break;
    default: html = '<h1>Sayfa bulunamadı</h1>';
  }
  $('#main').innerHTML = html; renderNav();
}
function vSettings() {
  const src = AI.keySource === 'env' ? 'ortam değişkeni (ANTHROPIC_API_KEY)' : AI.keySource === 'settings' ? 'uygulama ayarı' : null;
  return `<h1>Ayarlar</h1><div class="card"><h2 style="margin-top:0">AI değerlendirme (Anthropic API anahtarı)</h2>
  <p class="muted">Durum: <b>${AI.ai ? 'açık' : 'kapalı (kural tabanlı tahmin kullanılıyor)'}</b>${src ? ' · kaynak: ' + src : ''}. Anahtar yalnızca bu bilgisayarda saklanır${AI.encrypted ? ' (işletim sistemi anahtarlığıyla şifreli)' : ' (dosya izni 0600; şifreleme yok)'} ve sadece mülakat cevaplarını değerlendirmek için api.anthropic.com'a gönderilen isteklerde kullanılır; cevaplarının metni de bu isteklerle gider.</p>
  <p><input id="apikey" type="password" autocomplete="off" placeholder="sk-ant-…" style="width:100%;max-width:420px"> </p>
  <p><button class="btn primary" data-a="savekey">Kaydet</button> <button class="btn" data-a="clearkey">Anahtarı sil</button> <span id="keymsg" class="muted"></span></p></div>`;
}
addEventListener('hashchange', () => { QZ = (location.hash.startsWith('#/lesson/') || location.hash.startsWith('#/topic/')) ? QZ : null; render(); scrollTo(0, 0); });

/* ---------- events ---------- */
document.addEventListener('input', e => {
  const t = e.target; const k = t.dataset?.draft;
  if (k === 'iv') IV.draft = t.value; else if (k === 'lb') LB.draft = t.value;
  else if (k?.startsWith('self:')) REVEAL['d:' + k.slice(5)] = t.value;
  else if (k?.startsWith('plan:')) { (D.plan[+k.slice(5)] ||= { done: {}, note: '' }).note = t.value; save(); }
  else if (t.id === 'gq') { GF.q = t.value; const pos = t.selectionStart; render(); const n = $('#gq'); n.focus(); n.setSelectionRange(pos, pos); }
});
document.addEventListener('change', e => {
  const t = e.target, a = t.dataset?.a; if (!a) return;
  if (a === 'setstatus') { setStatus(t.dataset.k, t.value); render(); }
  if (a === 'gfilter') { GF.f = t.value; render(); }
  if (a === 'gknown') { D.glossary[t.dataset.k] = t.checked; save(); }
  if (a === 'plantick') { const p = D.plan[+t.dataset.d] ||= { done: {}, note: '' }; p.done[t.dataset.k] = t.checked; save(); }
  if (a === 'pick') { QZ.ans[+t.dataset.q] = +t.dataset.o; }
});
document.addEventListener('click', async e => {
  const sa = e.target.closest?.('[data-a=savekey],[data-a=clearkey]');
  if (sa) {
    const clear = sa.dataset.a === 'clearkey', msg = $('#keymsg');
    try {
      const r = await fetch('/api/settings', { method: 'POST', body: JSON.stringify({ apiKey: clear ? '' : $('#apikey').value }) });
      const j = await r.json(); if (!r.ok) { msg.textContent = j.error || 'Hata'; return; }
      AI = await (await fetch('/api/status')).json(); render();
      $('#keymsg').textContent = clear ? 'Silindi.' : 'Kaydedildi.';
    } catch { msg.textContent = 'Kaydedilemedi.'; }
    return;
  }
  const b = e.target.closest('[data-a]'); if (!b || b.tagName === 'SELECT' || b.type === 'checkbox' || b.type === 'radio') return;
  const a = b.dataset.a, k = b.dataset.k;
  if (a === 'copy') { await navigator.clipboard?.writeText(b.closest('.code').querySelector('pre').textContent); b.textContent = 'Kopyalandı'; setTimeout(() => b.textContent = 'Kopyala', 1200); }
  else if (a === 'reveal') { if ((REVEAL['d:' + k] || '').trim().length < 10) { alert('Önce kendi cevabını yaz (en az bir cümle).'); return; } REVEAL[k] = true; $('#ideal').classList.remove('hide'); }
  else if (a === 'submitquiz') {
    const L = LESSONS[k]; if (QZ.ans.filter(x => x != null).length < L.quiz.length) { alert('Tüm soruları cevapla.'); return; }
    QZ.score = L.quiz.reduce((s, q, i) => s + (QZ.ans[i] === q.a ? 1 : 0), 0); QZ.done = true;
    const s = tstate(k); s.quiz.push({ score: QZ.score, date: localDate() }); s.last = localDate();
    s.status = QZ.score >= 4 ? 'completed' : QZ.score === 3 ? 'practicing' : 'needs_revision'; save();
    const y = scrollY; render(); scrollTo(0, y);
  }
  else if (a === 'retake') { QZ = null; render(); const t = [...document.querySelectorAll('.sec')].pop(); t?.scrollIntoView(); }
  else if (a === 'startiv') startInterview(k);
  else if (a === 'skipiv') { const q = IV.qs[IV.i]; IV.ev = { engine: 'rule', scores: Object.fromEntries(Object.keys(CRIT).map(c => [c, 0])), overall: 0, correct: [], missing: ['Soru boş bırakıldı. Bu, çalışılacak bir konu olarak işaretlendi.'], corrections: [], notes: 'Bilmediğini söylemek dürüsttür; ama mülakatta bile bildiğin kısmı söyleyip mantık yürütmeyi dene.' }; IV.draft = ''; IV.results.push({ qid: q.id, overall: 0, scores: IV.ev.scores, skipped: true }); IV.phase = 'eval'; render(); }
  else if (a === 'submitiv') {
    const q = IV.qs[IV.i]; IV.draft = $('#ivAns').value; if (IV.draft.trim().length < 3) { IV.err = 'Önce cevabını yaz.'; render(); return; }
    IV.phase = 'loading'; IV.err = ''; render();
    try { IV.ev = await evaluate({ mode: IV.modeName, question: q.q, answer: IV.draft, keyPoints: q.kp, idealAnswer: q.ideal, level: q.d }); IV.results.push({ qid: q.id, overall: IV.ev.overall, scores: IV.ev.scores, engine: IV.ev.engine }); IV.phase = 'eval'; }
    catch (err) { IV.phase = 'answer'; IV.err = 'Değerlendirme başarısız: ' + err.message; }
    render();
  }
  else if (a === 'nextiv') { if (IV.i + 1 < IV.qs.length) { IV.i++; IV.draft = ''; IV.phase = 'answer'; IV.ev = null; } else finishIV(); render(); scrollTo(0, 0); }
  else if (a === 'submitlb') {
    const s = SCENARIOS.find(x => x.id === LB.id); LB.draft = $('#lbAns').value; if (LB.draft.trim().length < 3) { LB.err = 'Önce cevabını yaz.'; render(); return; }
    LB.phase = 'loading'; LB.err = ''; render();
    try { LB.ev = await evaluate({ mode: 'Senaryo: ' + s.title, question: s.prompt, answer: LB.draft, keyPoints: s.kp, idealAnswer: s.ref, level: 2 }); LB.phase = 'done';
      const d = D.scenarios[s.id] ||= { attempts: [], best: 0 }; d.attempts.push({ date: localDate(), overall: LB.ev.overall, engine: LB.ev.engine }); d.best = Math.max(d.best, LB.ev.overall); save(); }
    catch (err) { LB.phase = 'answer'; LB.err = 'Değerlendirme başarısız: ' + err.message; }
    render();
  }
  else if (a === 'retrylb') { LB = null; render(); }
  else if (a === 'export') { const u = URL.createObjectURL(new Blob([JSON.stringify(D, null, 2)], { type: 'application/json' })); const l = document.createElement('a'); l.href = u; l.download = `it-interview-academy-${localDate()}.json`; l.click(); URL.revokeObjectURL(u); }
  else if (a === 'reset') { if (confirm('Tüm ilerleme, mülakat ve senaryo kayıtları silinecek. Emin misin?')) { D = emptyState(); save(); render(); } }
});

(async () => { await load(); renderFoot(); render(); })();
