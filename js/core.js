// İçerik yazım yardımcıları / content DSL. Her soruda ilk seçenek doğrudur; ekranda karıştırılır.
// In options the FIRST one(s) are correct; the player shuffles them.
"use strict";
const TRACKS = [], IV = [];
const c = s => String.raw(s).replace(/^\n/, "").replace(/\s+$/, "");
const T2 = (a, b) => [a, b];
const I = (a, b, o = {}) => ({ k: "info", q: [a, b], ...o });
const Q = (a, b, opts, x, y, o = {}) => ({ k: "one", q: [a, b], opts, ex: [x, y], ...o });
const M = (a, b, n, opts, x, y, o = {}) => ({ k: "multi", q: [a, b], n, opts, ex: [x, y], ...o });
const B = (a, b, code, line, x, y) => ({ k: "bug", q: [a, b], c: code, line: [].concat(line), ex: [x, y] });
const O = (a, b, lines, x, y, o = {}) => ({ k: "order", q: [a, b], lines, ex: [x, y], ...o });
const F = (a, b, code, bad, x, y) => ({ k: "fill", q: [a, b], code, bad, ex: [x, y] });
const N = (a, b, v, tol, unit, x, y, o = {}) => ({ k: "num", q: [a, b], v, tol, unit, ex: [x, y], ...o });
const P = (a, b, pairs, x, y) => ({ k: "pair", q: [a, b], pairs, ex: [x, y] });
const W = (a, b, ans, x, y, o = {}) => ({ k: "write", q: [a, b], ans: [].concat(ans), ex: [x, y], ...o });
const R = (a, b, reg, names, v, x, y, o = {}) => ({ k: "bits", q: [a, b], reg, names: names.split(" "), v, ex: [x, y], ...o });
const T = (a, b, rows, x, y, o = {}) => ({ k: "table", q: [a, b], rows, ex: [x, y], ...o });
const V = (a, b, yes, no, rows, x, y, o = {}) => ({ k: "verdict", q: [a, b], yes, no, rows, ex: [x, y], ...o });
const C = (a, b, circ, hit, x, y) => ({ k: "circ", q: [a, b], circ, hit: [].concat(hit), ex: [x, y] });
// J: kendin bağla. sols = kabul edilen çözümler, her çözüm hatların listesi ("D9 R1.a"). sym = iki ucu değişebilen parçalar
const J = (a, b, circ, sols, sym, x, y) => ({ k: "wire", q: [a, b], circ, sols: Array.isArray(sols[0]) ? sols : [sols], sym, ex: [x, y] });
// Y: akımın geçtiği parçalara sırayla dokun / tap parts in the order current passes
const Y = (a, b, circ, seq, x, y) => ({ k: "flow", q: [a, b], circ, seq: seq.split(" "), ex: [x, y] });
const K = (a, b, x, y, pts, o = {}) => ({ k: "open", q: [a, b], ex: [x, y], pts, ...o });
// ---- Puanı olmayan anlatım adımları / unscored teaching steps
// Tour: dokunarak keşfet. items = [[başlık, açıklama], ...]; o.board = "uno" ise başlık yerine kart parçasının adı yazılır
const Tour = (a, b, items, o = {}) => ({ k: "tour", q: [a, b], items, ...o });
// Walk: kod turu. st = [["1-3", [tr, en], { v: "i=0 toplam=0", p: "D13=1", out: "ekrana yazılan" }], ...]
const Walk = (a, b, code, st, o = {}) => ({ k: "walk", q: [a, b], c: code, st, ...o });
// ---- Test olmayan sorular / questions that are not tests
// Ds: datasheet'te kararı veren satıra dokun. sheet = SHEETS adı, hit = satır adı (ya da adları)
const Ds = (a, b, sheet, hit, x, y, o = {}) => ({ k: "ds", q: [a, b], sheet, hit: [].concat(hit), ex: [x, y], ...o });
// Tune: simülasyonu istenen hâle getir. goal(p, s, sim) → true ya da [tr, en] ipucu; sol = örnek ayar
const Tune = (a, b, sim, goal, sol, x, y, o = {}) => ({ k: "tune", q: [a, b], sim, goal, sol, ex: [x, y], ...o });
// Flash: tek tek gelen cümlelere hızlı karar. rows = [[cümle, doğru mu], ...]
const Flash = (a, b, yes, no, rows, x, y, o = {}) => ({ k: "flash", q: [a, b], yes, no, rows, ex: [x, y], ...o });
// Pic: doğru resme dokun. pics = [çizim(t) ya da metin, ...], ilki doğru. Soruya çizim eklemek için o.svg = t => "<svg..." / tap the right picture
const Pic = (a, b, pics, x, y, o = {}) => ({ k: "pic", q: [a, b], pics, ex: [x, y], ...o });
// Oyun: js/oyun.js içindeki bulmaca. lv 0 kolay, 1 orta, 2 zor
const Oyun = (g, lv = 0) => ({ k: "game", g, lv });
const TEACH = ["info", "brief", "b2", "tour", "walk"], scored = s => !TEACH.includes(s.k), examable = s => scored(s) && !["game", "tune"].includes(s.k);
const _ = (v, tol = 0) => ({ v, tol });              // datasheet '?' hücresi / blank cell
const track = (id, tr, en, tag) => { const t = { id, n: [tr, en], tag, units: [], all: [] }; TRACKS.push(t); return t; };
const unit = (t, tr, en, ds, de) => t.units.push({ n: [tr, en], d: [ds, de], ls: [] });
// ders: başlık, "bu derste", "dikkat et", adımlar
const L = (t, title, brief, watch, steps) => {
  const l = { id: t.id + (t.all.length + 1), no: t.all.length + 1, t, title, brief, watch, steps };
  steps.forEach((s, i) => { s.key = l.id + "." + i; s.l = l; });
  t.units.at(-1).ls.push(l); l.u = t.units.length - 1; t.all.push(l);
};

// ---- Araya ekleme / inserting. LX dersleri sabit adla kaydedilir (g-blink gibi), sıra değişse de ilerleme kaymaz.
// L() ile yazılmış eski dersler g1, g2... adlarını korur; yeni dersleri hep LX ile ekle.
let CUR = null;
const unitBefore = (t, name, tr, en, ds, de, o = {}) => { const i = t.units.findIndex(u => u.n[0] == name), u = { n: [tr, en], d: [ds, de], ls: [], ...o }; t.units.splice(i < 0 ? t.units.length : i, 0, u); CUR = { t, u, at: 0 }; };
const after = (t, id) => { const u = t.units.find(u => u.ls.some(l => l.id == id)); CUR = { t, u, at: u.ls.findIndex(l => l.id == id) + 1 }; };
// o: { intro: 1 } tek turluk tanıtım dersi, { games: "kcl0 pin1" } bu dersin bulmacaları, { nogame: 1 } bulmacasız
const LX = (key, title, brief, watch, steps, o = {}) => { const { t, u } = CUR, l = { id: t.id + "-" + key, t, title, brief, watch, steps, ...o }; steps.forEach((s, i) => { s.key = l.id + "." + i; s.l = l; }); u.ls.splice(CUR.at++, 0, l); };
const before = (t, id) => { const u = t.units.find(u => u.ls.some(l => l.id == id)); CUR = { t, u, at: u.ls.findIndex(l => l.id == id) }; };
const unitOf = (t, name) => t.units.find(u => u.n[0] == name), unitFirst = (t, name) => { CUR = { t, u: unitOf(t, name), at: 0 }; }, unitLast = (t, name) => { const u = unitOf(t, name); CUR = { t, u, at: u.ls.length }; };
// üniteyi başka bir ünitenin önüne taşı / move a unit before another
const moveUnit = (t, name, bef) => { const u = unitOf(t, name); t.units.splice(t.units.indexOf(u), 1); t.units.splice(t.units.findIndex(x => x.n[0] == bef), 0, u); };
// uzun üniteyi verilen dersten itibaren ikiye böl / split a long unit from the given lesson on
const splitAt = (t, id, tr, en, ds, de) => { const i = t.units.findIndex(u => u.ls.some(l => l.id == id)), u = t.units[i], n = u.ls.findIndex(l => l.id == id); t.units.splice(i + 1, 0, { n: [tr, en], d: [ds, de], ls: u.ls.splice(n) }); };
// Var olan derse ekleme: eski soruların anahtarı değişmez / adding to a lesson without moving saved keys
const lessonOf = id => { for (const t of TRACKS) for (const u of t.units) for (const l of u.ls) if (l.id == id) return l; throw Error("ders yok: " + id); };
const tagSt = (l, px, st) => { const n = l.steps.filter(s => s.key.startsWith(l.id + "." + px)).length; st.forEach((s, i) => { s.key = l.id + "." + px + (n + i); s.l = l; }); return st; };
const addPre = (id, ...st) => { const l = lessonOf(id); l.steps.unshift(...tagSt(l, "a", st)); };                     // başa / at the start
const addEnd = (id, ...st) => { const l = lessonOf(id); l.steps.push(...tagSt(l, "z", st)); };                        // sona / at the end
const addAt = (id, n, ...st) => { const l = lessonOf(id), i = l.steps.findIndex(s => s.key == id + "." + n); if (i < 0) throw Error("adım yok: " + id + "." + n); l.steps.splice(i, 0, ...tagSt(l, "m" + n + "x", st)); }; // eski n. adımın önüne / before old step n
const editL = (id, o) => Object.assign(lessonOf(id), o);
const editU = (t, name, o) => Object.assign(unitOf(t, name), o);
// Tanıtım dersi: ünitenin başında, tek tur / introduction lesson
const Intro = (t, name, key, title, brief, steps, o = {}) => { unitFirst(t, name); LX(key, title, brief, null, steps, { intro: 1, ...o }); };
// Kelimeler: önce dokunarak öğren, sonra eşleştir. ws = [[kelime, uzun açıklama, kısa anlam], ...]
const Words = (...ws) => [Tour("Önce kelimeler. Her birine dokun.", "Words first. Tap each one.", ws.map(w => [w[0], w[1]])), P("Kelimeyi anlamıyla eşle.", "Match each word to its meaning.", ws.slice(0, 5).map(w => [w[0], w[2]]), "Unutursan sorun değil: altı noktalı kelimelere her yerde dokunabilirsin.", "Forgetting is fine: tap any dotted word, anywhere.")];
const seal = () => TRACKS.forEach(t => { t.all = t.units.flatMap((u, i) => { u.ls.forEach(l => l.u = i); return u.ls; }); t.all.forEach((l, i) => l.no = i + 1); });

// ---- Günlük sınav havuzu / daily exam pool. D(alan, seviye 0-2, konu, soru). Yeni soruyu hep kendi alanının SONUNA ekle: anahtar sıradan gelir.
const DAILY = [];
const D = (tr, lv, tp, s) => { s.key = "d-" + tr + "-" + DAILY.filter(x => x.tr == tr).length; s.tr = tr; s.lv = lv; s.tp = tp; DAILY.push(s); };
// Ders sorularının sınav seviyesi: ünite adına göre, istisnalar ders adına göre
const LEVELS = { "Sıfırdan: Arduino ile": 0, "Sıfırdan: program kurmak": 0, "Temeller": 0, "Register seviyesi": 1, "C tuzakları": 1, "Kesme ve zaman": 1, "Protokoller 1": 1, "C++ ile gömülü": 1, "Sıfırdan: ilk devre": 0, "Devre şeması okumak": 0, "Temel devre": 0, "Güç anahtarlama": 1, "Bobin, röle ve motor": 1, "Topraklama ve sinyal bozulması": 1, "Python okumak": 0, "Görev ve güvenlik": 1, "Koruma ve besleme": 1, "Pil ve güç bütçesi": 1, "Sıfırdan: robot nasıl düşünür": 0, "Raspberry Pi ve Linux": 0, "ROS 2'ye giriş": 0, "Robotun bedeni": 1, "Sensör füzyonu ve kontrol": 1, "Harita ve SLAM": 1, "Nav2": 1, "Sıfırdan: kod gibi düşünmek": 0, "Algoritma kurmak": 0, "Akış ve durum": 1, "Çipte verimli kod": 1, "Veri yapıları": 1 };
const LEVEL1 = { "el-sig3": 2, "el-emi": 2, "el-sema9": 2, "el-pcb1": 1, "ot-bag": 1, "ot-exec": 1, "ot-msg": 1, "ot-life": 2, "ot-mpc": 2, "ot-offb": 2, "ot-ctrl": 1, "ot-ekf2": 2, "ot-ekf3": 2, "ot-ekf4": 2, "ot-pid3": 2, "ot-slam3": 2, "ot-kont": 2, "ot-bt": 2, el16: 1, "al-pencere": 1, "al-onek": 1 };
const levelOf = s => s.l ? LEVEL1[s.l.id] ?? s.l.t.units[s.l.u].lv ?? LEVELS[s.l.t.units[s.l.u].n[0]] ?? 2 : s.lv ?? 2;
