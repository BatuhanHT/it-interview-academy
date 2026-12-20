// OBİS Case Study Lab – GERÇEK ölçüm yapan deney sunucusu (yerel SQLite, node:sqlite).
// Not: Sonuçlar bu makinedeki SQLite'a aittir; ağ üzerinden bir PostgreSQL/MySQL'de mutlak süreler farklıdır.
// Öğrenilecek şey mutlak sayı değil, önce/sonra oranı ve nedenidir.
const fs = require('node:fs');
const path = require('node:path');
const { Worker } = require('node:worker_threads');
const { DatabaseSync } = require('node:sqlite');

const DIR = process.env.IIA_DATA_DIR || path.join(__dirname, 'data');
fs.mkdirSync(DIR, { recursive: true });
const DB_PATH = path.join(DIR, 'lab.sqlite');
const BK_PATH = path.join(DIR, 'lab_backup.sqlite');
const N_STUDENTS = 20000, N_COURSES = 400, PER_STUDENT = 20, TERMS = ['2025-fall', '2026-spring', '2026-fall'];
const IDX = 'idx_enroll_student_term';
let db = null;

const open = () => { if (!db && fs.existsSync(DB_PATH)) db = new DatabaseSync(DB_PATH); return db; };
const now = () => Number(process.hrtime.bigint()) / 1e6;
const pct = (arr, p) => { const s = [...arr].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : 0; };
const r3 = x => Math.round(x * 1000) / 1000;
const hasIndex = () => !!db.prepare("SELECT 1 FROM sqlite_master WHERE type='index' AND name=?").get(IDX);
const rnd = n => Math.floor(Math.random() * n);

function seed() {
  if (db) { db.close(); db = null; }
  for (const f of [DB_PATH, BK_PATH]) fs.rmSync(f, { force: true });
  db = new DatabaseSync(DB_PATH);
  const t0 = now();
  db.exec(`CREATE TABLE students (id INTEGER PRIMARY KEY, full_name TEXT, advisor_id INTEGER);
           CREATE TABLE courses (id INTEGER PRIMARY KEY, code TEXT, title TEXT);
           CREATE TABLE enrollments (id INTEGER PRIMARY KEY, student_id INTEGER, course_id INTEGER, term TEXT, grade REAL);`);
  db.exec('BEGIN');
  const si = db.prepare('INSERT INTO students VALUES (?,?,?)'), ci = db.prepare('INSERT INTO courses VALUES (?,?,?)'), ei = db.prepare('INSERT INTO enrollments(student_id,course_id,term,grade) VALUES (?,?,?,?)');
  for (let c = 1; c <= N_COURSES; c++) ci.run(c, 'BM' + (100 + c), 'Ders ' + c);
  for (let s = 1; s <= N_STUDENTS; s++) {
    si.run(s, 'Ogrenci ' + s, 1 + (s % 200));
    for (let k = 0; k < PER_STUDENT; k++) ei.run(s, 1 + rnd(N_COURSES), TERMS[k % 3], 40 + rnd(60));
  }
  db.exec('COMMIT');
  return { ms: Math.round(now() - t0) };
}
function status() {
  if (!open()) return { seeded: false };
  return { seeded: true, students: db.prepare('SELECT count(*) c FROM students').get().c, enrollments: db.prepare('SELECT count(*) c FROM enrollments').get().c, hasIndex: hasIndex(), backup: fs.existsSync(BK_PATH) };
}
function need() { if (!open()) throw new Error('Önce veri setini oluştur (Kurulum).'); }
function setIndex(on) {
  need();
  if (on && !hasIndex()) db.exec(`CREATE INDEX ${IDX} ON enrollments(student_id, term)`);
  if (!on) db.exec(`DROP INDEX IF EXISTS ${IDX}`);
  return { hasIndex: hasIndex() };
}

// --- Deney 1: indeks ---
function sqlBench(n = 200) {
  need(); n = Math.min(n, hasIndex() ? 2000 : 300);
  const sql = 'SELECT course_id, grade FROM enrollments WHERE student_id = ? AND term = ?';
  const plan = db.prepare('EXPLAIN QUERY PLAN ' + sql).all(1, '2026-fall').map(r => r.detail);
  const st = db.prepare(sql), times = [];
  for (let i = 0; i < n; i++) { const t = now(); st.all(1 + rnd(N_STUDENTS), '2026-fall'); times.push(now() - t); }
  return { hasIndex: hasIndex(), n, plan, avgMs: r3(times.reduce((a, b) => a + b, 0) / n), p95Ms: r3(pct(times, .95)), maxMs: r3(Math.max(...times)) };
}

// --- Deney 2: N+1 ---
function nplus1(students = 100, rttMs = 1) {
  need(); students = Math.min(students, 500);
  const ids = Array.from({ length: students }, () => 1 + rnd(N_STUDENTS));
  const enr = db.prepare('SELECT course_id, grade FROM enrollments WHERE student_id = ? AND term = ?'), course = db.prepare('SELECT title FROM courses WHERE id = ?');
  let q = 0, t = now();
  for (const id of ids) { const rows = enr.all(id, '2026-fall'); q++; for (const r of rows) { course.get(r.course_id); q++; } }
  const n1 = { queries: q, ms: r3(now() - t) };
  const join = db.prepare('SELECT c.title, e.grade FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE e.student_id = ? AND e.term = ?');
  t = now(); q = 0; for (const id of ids) { join.all(id, '2026-fall'); q++; }
  const j = { queries: q, ms: r3(now() - t) };
  const proj = x => r3(x.ms + x.queries * rttMs);
  return { students, rttMs, nPlusOne: { ...n1, projectedMsWithNetwork: proj(n1) }, join: { ...j, projectedMsWithNetwork: proj(j) }, speedupProjected: r3(proj(n1) / proj(j)) };
}

// --- Deney 3: cache ---
const cache = new Map();
function cacheGet(sid, ttlMs, stats) {
  const hit = cache.get(sid);
  if (hit && hit.exp > Date.now()) { if (stats) stats.hits++; return hit.v; }
  const v = db.prepare('SELECT course_id, grade FROM enrollments WHERE student_id = ? AND term = ?').all(sid, '2026-fall');
  cache.set(sid, { v, exp: Date.now() + ttlMs }); if (stats) stats.miss++; return v;
}
const hotId = () => Math.random() < .8 ? 1 + rnd(1000) : 1 + rnd(N_STUDENTS);   // %80 trafik 1000 "sıcak" öğrencide
function cacheBench(reads = 20000, ttlMs = 60000) {
  need(); reads = Math.min(reads, hasIndex() ? 100000 : 1500); cache.clear();   // indeks yokken sorgu ~10 ms: sunucuyu kilitlememek için sınır
  const st = db.prepare('SELECT course_id, grade FROM enrollments WHERE student_id = ? AND term = ?');
  const ids = Array.from({ length: reads }, hotId);
  let t = now(); for (const id of ids) st.all(id, '2026-fall'); const noCache = now() - t;
  const stats = { hits: 0, miss: 0 }; t = now(); for (const id of ids) cacheGet(id, ttlMs, stats); const withCache = now() - t;
  // Bayat veri (stale) gösterimi
  cache.clear(); const sid = 777;
  cacheGet(sid, ttlMs); db.prepare("UPDATE enrollments SET grade = 100 WHERE student_id = ? AND term = '2026-fall'").run(sid);
  const stale = cacheGet(sid, ttlMs)[0]?.grade;                      // invalidation YOK
  cache.delete(sid); const fresh = cacheGet(sid, ttlMs)[0]?.grade;   // invalidation VAR
  return { reads, hasIndex: hasIndex(), noCacheMs: r3(noCache), cacheMs: r3(withCache), hitRatio: r3(stats.hits / reads), speedup: r3(noCache / withCache),
    staleDemo: { dbValue: 100, readWithoutInvalidation: stale, readAfterInvalidation: fresh } };
}

// --- Deney 4: gerçek yük testi (hedef uç + worker'da yük üreteci) ---
function target(sid, useCache) {
  if (!open()) return null;
  return useCache ? cacheGet(sid, 60000) : db.prepare('SELECT course_id, grade FROM enrollments WHERE student_id = ? AND term = ?').all(sid, '2026-fall');
}
function loadTest(port, users = 200, reqPerUser = 20, useCache = false) {
  need(); users = Math.min(users, 2000); reqPerUser = Math.min(reqPerUser, 50); if (!hasIndex()) users = Math.min(users, 200); cache.clear();   // indeks yokken en çok 200 kullanıcı
  const code = `
    const { parentPort, workerData: w } = require('node:worker_threads');
    (async () => {
      const lat = []; let err = 0; const t0 = performance.now();
      const hot = () => Math.random() < .8 ? 1 + Math.floor(Math.random() * 1000) : 1 + Math.floor(Math.random() * 20000);
      await Promise.all(Array.from({ length: w.users }, async () => {
        for (let i = 0; i < w.req; i++) {
          const t = performance.now();
          try { const r = await fetch('http://127.0.0.1:' + w.port + '/api/lab/target?sid=' + hot() + '&cache=' + w.cache, { signal: AbortSignal.timeout(10000) }); await r.arrayBuffer(); if (!r.ok) err++; }
          catch { err++; }
          lat.push(performance.now() - t);
        }
      }));
      parentPort.postMessage({ lat, err, wall: performance.now() - t0 });
    })();`;
  return new Promise((resolve, reject) => {
    const w = new Worker(code, { eval: true, workerData: { port, users, req: reqPerUser, cache: useCache ? 1 : 0 } });
    w.once('message', m => resolve({ users, totalRequests: m.lat.length, hasIndex: hasIndex(), cache: useCache, wallMs: Math.round(m.wall), throughputRps: Math.round(m.lat.length / (m.wall / 1000)), p50Ms: r3(pct(m.lat, .5)), p95Ms: r3(pct(m.lat, .95)), p99Ms: r3(pct(m.lat, .99)), errors: m.err, errorRate: r3(m.err / m.lat.length) }));
    w.once('error', reject);
  });
}

// --- Deney 6: yedek / felaket / geri yükleme tatbikatı ---
function backupDrill() {
  need(); fs.rmSync(BK_PATH, { force: true });
  const term = '2026-fall';
  const count = () => db.prepare('SELECT count(*) c FROM enrollments WHERE term = ?').get(term).c;
  const before = count();
  let t = now(); db.exec(`VACUUM INTO '${BK_PATH.replace(/'/g, "''")}'`); const backupMs = now() - t;     // T0: yedek
  const ins = db.prepare('INSERT INTO enrollments(student_id,course_id,term,grade) VALUES (?,?,?,?)');
  db.exec('BEGIN'); for (let i = 0; i < 500; i++) ins.run(1 + rnd(N_STUDENTS), 1 + rnd(N_COURSES), term, 70); db.exec('COMMIT');   // yedekten SONRA gelen kayıtlar
  const beforeDisaster = count();
  db.prepare('DELETE FROM enrollments WHERE term = ?').run(term);                                           // kaza: yanlış DELETE
  const afterDisaster = count();
  t = now(); db.exec(`ATTACH DATABASE '${BK_PATH.replace(/'/g, "''")}' AS bk`);
  db.exec('BEGIN'); db.prepare('INSERT INTO enrollments SELECT * FROM bk.enrollments WHERE term = ?').run(term); db.exec('COMMIT');
  db.exec('DETACH DATABASE bk'); const restoreMs = now() - t;
  const restored = count();
  return { term, rowsAtBackup: before, rowsBeforeDisaster: beforeDisaster, rowsAfterDisaster: afterDisaster, rowsRestored: restored, lostRows: beforeDisaster - restored,
    backupMs: Math.round(backupMs), restoreMs: Math.round(restoreMs), note: 'Yedekten sonra eklenen kayıtlar geri gelmedi: bu, RPO\'nun (kabul edilen veri kaybı penceresi) somut hali.' };
}

module.exports = { seed, status, setIndex, sqlBench, nplus1, cacheBench, loadTest, target, backupDrill };
