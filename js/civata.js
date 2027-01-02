// Maskot Cıvata, profil figürleri ve ses. Çizimler ve sesler burada üretilir; resim ya da ses dosyası yok.
// The mascot Cıvata (Bolt), profile figures and sounds. Everything is drawn and synthesised here; no image or audio files.
"use strict";
const CV_AD = ["Cıvata", "Bolt"];
// Hâller: norm, sevin (doğru), dusun (yanlış), ipucu, uyku / moods
const CIV = (h = "norm", cls = "") => {
  const K = "#14130f", Y = "#ffc72e", W = "#fff6d8", goz = { norm: `<path d="M35 45h8v13h-8zM57 45h8v13h-8z"/>`, sevin: `<path class="o" d="M32 56l7-9 7 9M54 56l7-9 7 9"/>`, dusun: `<path d="M36 44h8v11h-8zM58 47h8v5h-8z"/>`, ipucu: `<path d="M35 42h8v14h-8zM57 42h8v14h-8z"/>`, uyku: `<path d="M33 53h12v4H33zM55 53h12v4H55z"/>` }[h];
  const agiz = { norm: "M44 64h12", sevin: "M41 62l4 5h10l4-5", dusun: "M45 65l10-3", ipucu: "M44 62l3 4h6l3-4", uyku: "M47 65h6" }[h];
  const kol = { norm: ["M17 60H8v10", "M83 60h9v10"], sevin: ["M17 60L6 50V36", "M83 60l11-10V36"], dusun: ["M17 60H8v10", "M83 62h9v10l-14 6"], ipucu: ["M17 60H8v10", "M83 60l10-8V34"], uyku: ["M17 62H10v12", "M83 62h7v12"] }[h];
  const el = ([d]) => d, uc = { norm: [[8, 72], [92, 72]], sevin: [[6, 32], [94, 32]], dusun: [[8, 72], [76, 79]], ipucu: [[8, 72], [93, 30]], uyku: [[10, 76], [90, 76]] }[h];
  return `<svg class="civ c-${h} ${cls}" viewBox="0 0 100 100" aria-hidden="true"><g class="cv">
<path fill="${Y}" stroke="${K}" stroke-width="3" d="M33 80h9v9h5v7H28v-7h5zM58 80h9v9h5v7H53v-7h5z"/>
${kol.map((d, i) => `<g class="k${i}"><path fill="none" stroke="${K}" stroke-width="10" d="${d}"/><path fill="none" stroke="${Y}" stroke-width="5" d="${d}"/><path fill="${K}" d="M${uc[i][0] - 7} ${uc[i][1] - 7}h14v10h-4v4h-6v-4h-4z"/><path fill="${W}" d="M${uc[i][0] - 3.500} ${uc[i][1] - 4}h7v4h-7z"/></g>`).join("")}
<path fill="${W}" stroke="${K}" stroke-width="3" d="M40 22h20v9H40z"/><path stroke="${K}" stroke-width="2.500" d="M40 28l20-4"/>
<path fill="${Y}" stroke="${K}" stroke-width="3" d="M37 4h26l8 9-8 10H37l-8-10z"/><path fill="${K}" d="M40 11h20v4.500H40z"/>
<path fill="${Y}" stroke="${K}" stroke-width="3" d="M26 30h48l9 9v33l-9 9H26l-9-9V39z"/><path fill="${K}" d="M29 36h42l6 6v24l-6 6H29l-6-6V42z"/>
<g class="gz" fill="${Y}" stroke="none">${goz.replace('class="o"', `fill="none" stroke="${Y}" stroke-width="4.500"`)}</g><path fill="none" stroke="${Y}" stroke-width="3.500" d="${agiz}"/>
</g>${h == "ipucu" ? `<g class="am"><path fill="${Y}" stroke="${K}" stroke-width="2.500" d="M84 4h12l3 4v7l-5 5v5h-8v-5l-5-5V8z"/><path stroke="${K}" stroke-width="2" d="M87 21h6"/></g>` : h == "dusun" ? `<g class="sr"><path fill="none" stroke="var(--ink)" stroke-width="4" d="M82 12V6h12v9l-6 4v4"/><path fill="var(--ink)" d="M86 27h4.500v4.500H86z"/></g>` : h == "uyku" ? `<path class="zz" fill="none" stroke="var(--ink)" stroke-width="3" d="M80 8h9l-9 10h9"/>` : ""}</svg>`;
};

// Profil figürleri: 64x64, aynı kalın çizgi, hepsinin gözü var / twelve little characters drawn in one style
const FIG = (() => {
  const K = "#14130f", Y = "#ffc72e", W = "#fff6d8", G = "#8f7220", p = (d, f = Y, s = 2.500) => `<path d="${d}" fill="${f}" stroke="${K}" stroke-width="${s}" stroke-linejoin="miter"/>`, c = (d, s = 2.500, k = K) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${s}"/>`, r = (x, y, e, f, s = 2.500) => `<circle cx="${x}" cy="${y}" r="${e}" fill="${f}" stroke="${K}" stroke-width="${s}"/>`;
  const gz = (x, y, a = 9, k = K) => `<path fill="${k}" d="M${x - a / 2 - 2} ${y - 3}h4v6h-4zM${x + a / 2 - 2} ${y - 3}h4v6h-4z"/>`, ag = (x, y, k = K) => `<path fill="none" stroke="${k}" stroke-width="2.200" d="M${x - 4} ${y}l2 2.500h4l2-2.500"/>`;
  return {
    civata: [["Cıvata", "Bolt"], CIV("norm").replace(/<svg[^>]*>|<\/svg>/g, "").replace(/^/, `<g transform="translate(0 1) scale(.64)">`) + "</g>"],
    led: [["LED", "LED"], c("M25 44v15M39 44v11", 4) + c("M25 44v14M39 44v10", 1.600, W) + p("M17 24L23 12H41L47 24V40H17Z") + p("M13 39H51V46H13Z", W) + gz(32, 27) + ag(32, 33) + c("M6 20l5 3M58 20l-5 3M12 8l4 4M52 8l-4 4", 3)],
    direnc: [["Direnç", "Resistor"], c("M3 32H61", 4.500) + c("M4 32H60", 1.600, W) + p("M12 20H20L24 23H40L44 20H52V44H44L40 41H24L20 44H12Z", W) + p("M15 20h4v24h-4zM45 20h4v24h-4z", K, 0) + `<path fill="${Y}" d="M25 24h4v16h-4zM35 24h4v16h-4z" opacity=".9"/>` + gz(32, 30, 10) + ag(32, 36) + c("M24 47v6h-4M40 47v6h4", 3)],
    kond: [["Kondansatör", "Capacitor"], c("M26 50v10M38 50v7", 4) + p("M18 12L22 8H42L46 12V50H18Z", K) + p("M40 10.500L42 9.300L45 12.300V48.800H40Z", Y, 0) + c("M22 8H42", 2, G) + gz(29, 27, 9, Y) + ag(29, 34, Y) + `<path fill="${K}" d="M41 20h3v2h-3zM41 30h3v2h-3zM41 40h3v2h-3z"/>`],
    pil: [["Pil", "Battery"], p("M26 5H38V11H26Z", W) + p("M17 11H47V58H17Z", W) + `<path fill="${Y}" d="M20 34h24v21H20z"/>` + c("M17 11H47V58H17Z") + gz(32, 25) + ag(32, 31) + `<path fill="${K}" d="M34 37l-8 9h5l-2 8 9-11h-5z"/>`],
    cip: [["Çip", "Chip"], c("M8 22h10M8 32h10M8 42h10M46 22h10M46 32h10M46 42h10", 4.500) + c("M9 22h8M9 32h8M9 42h8M47 22h8M47 32h8M47 42h8", 1.800, W) + p("M16 12H27L32 16L37 12H48V52H16Z", K) + `<path fill="${Y}" d="M20 23h24v17H20z"/>` + gz(32, 29, 10) + ag(32, 35)],
    drone: [["Dron", "Drone"], c("M14 20L50 46M50 20L14 46", 4) + p("M22 24L27 20H37L42 24V40L37 45H27L22 40Z") + gz(32, 30, 9) + ag(32, 37) + [[13, 18], [51, 18], [13, 47], [51, 47]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="4" fill="${W}" stroke="${K}" stroke-width="2.200"/><path fill="${K}" d="M${x - 2} ${y - 2}h4v5h-4z"/>`).join("") + c("M26 45v8h-5M38 45v8h5", 3)],
    kaplum: [["Kaplumbağa", "Turtle"], `<g transform="translate(-2 0)">` + p("M14 42h9v9h-9zM36 42h9v9h-9z", W) + p("M44 27L50 21H57L61 26V35L56 40H45Z", W) + p("M6 42L10 27L20 17H35L45 27L48 42Z") + c("M20 17L24 28L16 42M35 17L32 28L40 42M24 28H32", 2.200) + `<path fill="${K}" d="M52 27h4v5h-4z"/>` + c("M51 36h6", 2) + "</g>"],
    tekne: [["Tekne", "Boat"], p("M20 34V20H38L44 34Z", W) + `<path fill="${K}" d="M24 24h12l3 6H24z"/>` + c("M29 20V8", 3) + p("M29 7L41 11L29 15Z") + p("M4 34H60L52 50H12Z") + gz(30, 40, 11) + ag(30, 45) + c("M4 57l6-3 6 3 6-3 6 3 6-3 6 3 6-3 6 3 6-3", 2.600)],
    rover: [["Gezgin", "Rover"], p("M8 28H56V44H8Z") + c("M24 28V16", 3.500) + p("M13 7H37V19H13Z", K) + gz(25, 13, 10, Y) + ag(38, 35) + `<path fill="${K}" d="M13 33h14v5H13z"/>` + r(16, 48, 8, K) + r(32, 48, 8, K) + r(48, 48, 8, K) + [16, 32, 48].map(x => `<circle cx="${x}" cy="48" r="3" fill="${Y}"/>`).join("") + c("M48 28V18l5-5", 2.600)],
    uydu: [["Uydu", "Satellite"], p("M2 24H20V42H2Z", K) + p("M44 24H62V42H44Z", K) + c("M8 24V42M14 24V42M2 33H20M50 24V42M56 24V42M44 33H62", 1.600, Y) + p("M22 20H42V46H22Z") + gz(32, 30) + ag(32, 37) + c("M32 20V12", 3) + p("M22 6L42 6L37 13H27Z", W) + c("M28 46l-3 8M36 46l3 8", 3)],
    roket: [["Roket", "Rocket"], p("M20 34L10 46V54L22 48ZM44 34L54 46V54L42 48Z") + p("M26 52h12l-3 9h-6z", W) + p("M32 3L43 18V46L38 52H26L21 46V18Z", W) + `<path fill="${Y}" d="M32 5.500L40.800 17.500H23.200z"/>` + c("M21 18H43", 2.500) + gz(32, 28) + ag(32, 35) + `<path fill="${K}" d="M23 42h18v3H23z"/>`],
    ahtapot: [["Kablo ahtapot", "Cable octopus"], [[14, 40, 6, 52], [23, 44, 19, 58], [32, 46, 32, 60], [41, 44, 45, 58], [50, 40, 58, 52]].map(([a, b, x, y]) => c(`M${a} ${b}L${x} ${y - 6}V${y}`, 6) + c(`M${a} ${b}L${x} ${y - 6}V${y - 2}`, 2.400, Y) + `<path fill="${K}" d="M${x - 4} ${y - 4}h8v5h-8z"/>`).join("") + p("M12 24L22 8H42L52 24V42L46 47H18L12 42Z") + gz(32, 27, 14) + ag(32, 35)]
  };
})();
const FON = [["sari", "#ffc72e"], ["koyu", "#575039"], ["krem", "#fff6d8"]]; // arka renk / backdrop
const figur = (f, fon, cls = "") => `<svg class="fgr f-${FON[fon] ? fon : 0} ${cls}" viewBox="-4 -4 72 72" aria-hidden="true"><path class="fn" fill="${(FON[fon] || FON[0])[1]}" d="M-4 -4H68V54L54 68H-4Z"/>${(FIG[f] || FIG.civata)[1]}</svg>`;

// ---------- sesler / sounds ----------
// İlk dokunuşta açılır. iPhone'da oturum türü "ambient": telefon sessizdeyken susar, çalan müziği kesmez.
// Opens on the first tap. On iPhone the session type is "ambient": silent mode mutes it and your music keeps playing.
const SES = (() => {
  let ac = null, acik = () => true, son = "", bayat = false;
  const ON = [0, 2, 4, 7, 9, 12, 14, 16], hz = n => 440 * 2 ** ((n - 69) / 12);
  const nota = (f, b, s, g = .5, tip = "triangle", f2) => { const o = ac.createOscillator(), k = ac.createGain(), t = ac.currentTime + .015 + b; o.type = tip; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + s); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(g * .5, t + .012); k.gain.exponentialRampToValueAtTime(.0004, t + s); o.connect(k).connect(ac.destination); o.start(t); o.stop(t + s + .03); };
  const PARCA = {
    dogru: n => { const k = ON[Math.min(n || 0, 5)]; nota(hz(72 + k), 0, .13); nota(hz(79 + k), .085, .26, .55); }, // üst üste doğruda ses yükselir / rises with a streak
    yanlis: () => { nota(hz(67), 0, .17, .6, "triangle", hz(65)); nota(hz(62), .13, .28, .65, "triangle", hz(59)); },
    tik: () => nota(hz(88), 0, .05, .28), cift: () => { nota(hz(79), 0, .07, .35); nota(hz(84), .05, .1, .35); }, ipucu: () => { nota(hz(76), 0, .1, .35, "sine"); nota(hz(81), .09, .2, .4, "sine"); },
    tur: () => [67, 72, 76].forEach((n, i) => nota(hz(n), i * .1, .24, .5)),
    bitti: () => { [60, 64, 67, 72].forEach((n, i) => nota(hz(n), i * .1, .22, .5)); [72, 76, 79, 84].forEach((n, i) => nota(hz(n), .46 + i * .015, .75, .3)); nota(hz(60), .46, .7, .4); }
  };
  const kur = () => { const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch {} try { ac?.close?.()?.catch?.(() => {}); } catch {} ac = new A(); bayat = false; const b = ac.createBufferSource(); b.buffer = ac.createBuffer(1, 1, 22050); b.connect(ac.destination); b.start(0); return true; };
  // Ses motorunu hazır eder; gerekirse yeniden kurar. iOS arka plandan dönünce "çalışıyor" deyip susabiliyor. / wakes or rebuilds the engine
  // Her dokunuşta resume yeniden çağrılır: iOS yalnız dokunuşun içinden gelen isteği kabul eder. / resume is called again on every tap, iOS only honours calls made inside one
  const hazir = () => { if ((!ac || bayat || ac.state == "closed") && !kur()) return Promise.resolve(false); const ben = ac; if (ben.state == "running") return Promise.resolve(true); return new Promise(r => { const bak = () => ben.state == "running" && r(true); ben.addEventListener?.("statechange", bak); Promise.resolve(ben.resume()).then(bak, () => {}); setTimeout(() => r(ben.state == "running"), 700); }); };
  const dokun = () => { if (acik() && (!ac || bayat || ac.state != "running")) hazir().catch(() => {}); };
  ["touchend", "click", "keydown"].forEach(e => addEventListener(e, dokun, { capture: true, passive: true })); document.addEventListener("visibilitychange", () => { if (document.hidden) bayat = true; }); addEventListener("pageshow", e => { if (e.persisted) bayat = true; });
  const cal = (ad, n) => { son = ad; if (!acik()) return Promise.resolve(false); return hazir().then(v => { if (v) PARCA[ad](n); else bayat = true; return v; }).catch(() => false); };
  return { bagla: f => acik = f, son: () => son, cal, _: () => ac };
})();
