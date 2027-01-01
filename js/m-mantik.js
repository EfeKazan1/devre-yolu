// Hesap yerine mantık: hesap makinesi isteyen sorular burada dokunarak cevaplanan mantık sorularıyla değiştirilir.
// Logic instead of arithmetic: steps that needed a calculator are replaced here by tap-to-answer logic questions.
// Y_("ders.adım", yeni soru) eski sorunun yerine geçer, anahtarı (ilerleme kaydını) korur. Günlük soru için anahtar "d-g-4" biçimindedir.
// Yerine yenisi yazılmamış hesap soruları HESAPSIZ() içinde derslerden, sınavdan ve tekrardan çıkarılır.
"use strict";
const YENI = {}, Y_ = (key, s) => { if (YENI[key]) throw Error("iki kez: " + key); YENI[key] = s; };
// Sayıyla cevaplanan kolay soru: aynı soru, seçenekli. Sa("g-for.9", ["3", "4", "6"]) → doğru cevap eski sorudan gelir
const Sa = (key, bad, o = {}) => Y_(key, { sec: bad, ...o });
// Yalnız metnini düzelt: soru türü ve cevabı aynı kalır. Dz_("g13.3", { q: [...], opts: [...] }) / change the wording only
const Dz_ = (key, dz) => Y_(key, { dz });
// Sayı + birim: birim ["saat", "hours"] gibi iki dilli olabilir; yüzde işareti Türkçede başta, İngilizcede sonda / number with its unit in both languages
const EN_BIRIM = { bayt: "bytes", "bayt/s": "bytes/s", dk: "min", via: "vias" };
const birimli = (x, unit) => {
  const [a, b = EN_BIRIM[a] || a] = [].concat(unit || ""), t = String(x), on = z => z.replace(/^-?\d{5,}$/, m => m.replace(/\B(?=(\d{3})+$)/g, "\u00a0")), tr = on(t.replace(".", ",")), en = on(t.replace(",", "."));
  const ek = (v, u) => v + (!u ? "" : u == "°" ? "°" : "\u00a0" + u);
  return a == "%" ? ["%" + tr, en + "%"] : [ek(tr, a), ek(en, t == "1" && b != a ? b.replace(/s$/, "") : b)];
};
const TABLO = new Set("el-sem3.2 al-iz.1 al-onek.1 al-dm4.2 al-dijk.1 al-dp.1 al-lsq.1 d-al-17".split(" ")); // hücreleri akıl yürüterek dolan tablolar / tables filled by reasoning
// Yazarak cevaplanan, kâğıt isteyen sorular: yerine yenisi yazılana kadar görünmez / typed answers that need paper, hidden until replaced
const GIZLI = new Set("g3.2 g6.2 g-timer2.2 g28.1 g40.3 al7.0 al7.1 el-sure.7 ot11.1 ot-kapi2.6 ot-edge.2 g39.1 g-p-pil.5 g-tan9.2 al12.2 al3.2 g-bit2.1 g-bit2.2 al10.1 g39.4 ot-koor.3 al-gomalg.2".split(" "));
const HESAPSIZ = () => {
  const kalan = new Set(Object.keys(YENI));
  const cevir = s => {
    const y = YENI[s.key];
    if (y) {
      kalan.delete(s.key);
      const o = { key: s.key, l: s.l, tr: s.tr, lv: s.lv, tp: s.tp };
      if (y.dz) Object.assign(s, y.dz);
      else if (y.sec) {
        s.opts = s.k == "num" ? [s.v, ...y.sec].map(x => birimli(x, s.unit)) : [s.ans[0], ...y.sec].map(x => Array.isArray(x) ? x : ["`" + x + "`", "`" + x + "`"]);
        s.k = "one"; if (y.q) s.q = y.q; if (y.ex) s.ex = y.ex;
      } else { for (const k in s) delete s[k]; Object.assign(s, y, o); }
      for (const k in o) if (o[k] === undefined) delete s[k];
    }
    return !(s.k == "num" || !y && GIZLI.has(s.key) || s.k == "table" && !TABLO.has(s.key));
  };
  for (const k of TRACKS) for (const l of k.all) l.steps = l.steps.filter(cevir);
  for (const s of DAILY) s.yok = !cevir(s);
  if (kalan.size) console.warn("yeri bulunamayan soru: " + [...kalan].join(" "));
};
