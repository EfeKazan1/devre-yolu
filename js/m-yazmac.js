// Bitler ve register'lar: anahtarlı denemeler ve ATmega328P datasheet'inden register sayfaları.
// Bits and registers: hands-on switch boards, and ATmega328P register pages laid out like the datasheet.
// Adresler ve bit adları avr-libc iom328p.h ile karşılaştırıldı / addresses and bit names checked against avr-libc iom328p.h
"use strict";
{
const b8 = v => (v & 255).toString(2).padStart(8, "0"), hx = v => "0x" + (v & 255).toString(16).toUpperCase().padStart(2, "0");
// 8 anahtarlık sıra. o: ad (sol başlık), names, alt (altındaki yazı), tap(bit), vis(bit)=false → yalnız gösterge
const row = (o, v, L) => `<div class="ysr ${o.cls || ""}"><p><b>${o.ad}</b>${o.say || ""}</p><div>${[7, 6, 5, 4, 3, 2, 1, 0].map(b => { const on = v >> b & 1, ic = `<small>${o.names ? o.names[7 - b] : b}</small><i></i><b>${on}</b>${o.alt ? `<em>${o.alt(b, on)}</em>` : ""}`; return o.tap ? `<button data-k="${o.k}" data-b="${b}" aria-pressed="${!!on}" aria-label="${o.ad} bit ${b}" class="${on ? "on" : ""} ${o.sec == b ? "sec" : ""}">${ic}</button>` : `<span class="${on ? "on" : ""} ${o.sec == b ? "sec" : ""}">${ic}</span>`; }).join("")}</div></div>`;
const ekran = (host, s, ciz) => { host.className = "sim yz"; host.sim = s; const dr = () => { const f = document.activeElement, k = f && host.contains(f) ? [f.dataset.k, f.dataset.b, f.dataset.a] : null; host.innerHTML = ciz(); if (k) host.querySelector(k[2] ? `[data-a="${k[2]}"]` : `[data-k="${k[0]}"][data-b="${k[1]}"]`)?.focus({ preventScroll: true }); }; host.onclick = e => { const b = e.target.closest("button"); if (!b || !host.contains(b)) return; s.tap(b.dataset); dr(); }; host.ciz = dr; dr(); return dr; };

// ---------- Sekiz anahtar / eight switches ----------
Sim("bayt", "Bir bayt: sekiz anahtar", "A byte: eight switches", { html(host, lang) {
  const E = lang == "en", s = { v: 0, n: 0, tap(d) { if (d.a == "0") s.v = 0; else if (d.a == "f") s.v = 255; else if (d.a == "r") s.v = s.v + 1 & 255; else s.v ^= 1 << d.b; s.n++; } };
  ekran(host, s, () => { const on = [7, 6, 5, 4, 3, 2, 1, 0].filter(b => s.v >> b & 1);
    return row({ ad: E ? "Tap the switches" : "Anahtarlara dokun", k: "v", tap: 1, alt: b => 1 << b }, s.v) + `<div class="yso"><p><small>${E ? "Plain number" : "Düz sayı"}</small><b>${s.v}</b></p><p><small>${E ? "Binary" : "İkili"}</small><b>0b${b8(s.v)}</b></p><p><small>Hex</small><b>${hx(s.v)}</b></p></div><div class="ysb"><button class="btn sm" data-a="0">${E ? "All off" : "Hepsini kapat"}</button><button class="btn sm" data-a="f">${E ? "All on" : "Hepsini aç"}</button><button class="btn sm" data-a="r">${E ? "Add one" : "Bir ekle"}</button></div><p class="say">${!s.n ? E ? "The number under each switch is its weight. Turn on a few and watch the plain number." : "Her anahtarın altındaki sayı onun ağırlığı. Birkaçını aç, düz sayıya bak." : !on.length ? E ? "Everything is off, so the number is 0." : "Hepsi kapalı, sayı 0." : on.length == 8 ? E ? "Everything is on: 255. A byte cannot hold more." : "Hepsi açık: 255. Bir bayt bundan büyüğünü tutamaz." : `${on.map(b => 1 << b).join(" + ")} = ${s.v}`}</p>`; });
} });

// ---------- Tek bir bitle iş yapmak / working on a single bit ----------
Sim("islem", "Yak, söndür, çevir, sor", "Set, clear, flip, ask", { html(host, lang) {
  const E = lang == "en", OP = { yak: ["Yak", "Set"], son: ["Söndür", "Clear"], cev: ["Çevir", "Flip"], sor: ["Sor", "Ask"] };
  const s = { x: 0b00000101, n: 5, op: "yak", tap(d) { if (d.a == "uy") { if (s.op != "sor") s.x = s.r(); } else if (d.a) s.op = d.a; else if (d.k == "x") s.x ^= 1 << d.b; else s.n = +d.b; }, m: () => s.op == "son" ? ~(1 << s.n) & 255 : 1 << s.n, r: () => s.op == "yak" ? s.x | s.m() : s.op == "cev" ? s.x ^ s.m() : s.x & s.m() };
  ekran(host, s, () => { const kod = { yak: `x |= (1 << ${s.n});`, son: `x &= ~(1 << ${s.n});`, cev: `x ^= (1 << ${s.n});`, sor: `if (x & (1 << ${s.n}))` }[s.op], i = E ? 1 : 0, r = s.r();
    const say = { yak: ["Şablonda 1 olan yer yanar. 0 olan yerlere dokunulmaz.", "The place with a 1 in the stencil comes on. Places with a 0 are left alone."], son: ["Bu kez şablon ters: tek bir 0 var. O yer söner, 1 olan yerlere dokunulmaz.", "This time the stencil is inverted: a single 0. That place goes dark; places with a 1 are left alone."], cev: ["Şablonda 1 olan yer tersine döner: yanıksa söner, sönükse yanar.", "The place with a 1 in the stencil flips: on goes off, off comes on."], sor: r ? ["Evet, yanıyor. Hiçbir lamba değişmedi, yalnız bakıldı.", "Yes, it is on. No lamp changed; you only looked."] : ["Hayır, sönük. Hiçbir lamba değişmedi, yalnız bakıldı.", "No, it is off. No lamp changed; you only looked."] }[s.op][i];
    return `<div class="ysb ys4">${Object.entries(OP).map(([k, x]) => `<button class="btn sm" data-a="${k}" aria-pressed="${s.op == k}">${x[i]}</button>`).join("")}</div><p class="ysk">${kod}<small>${{ yak: [`${s.n} numaralı lambayı yak`, `turn lamp ${s.n} on`], son: [`${s.n} numaralı lambayı söndür`, `turn lamp ${s.n} off`], cev: [`${s.n} numaralı lambayı tersine çevir`, `flip lamp ${s.n}`], sor: [`${s.n} numaralı lamba yanıyor mu?`, `is lamp ${s.n} on?`] }[s.op][i]}</small></p>` + row({ ad: "x", say: E ? " the eight lamps now" : " lambaların şimdiki hâli", k: "x", tap: 1 }, s.x) + row({ ad: s.op == "son" ? `~(1 << ${s.n})` : `1 << ${s.n}`, say: E ? " stencil: tap a place" : " şablon: yerini seç", k: "m", tap: 1, sec: s.n }, s.m()) + row({ ad: E ? "Result" : "Sonuç", say: s.op == "sor" ? "" : E ? " what it will look like" : " uygularsan böyle olur", sec: s.n, cls: "son" }, r) + (s.op == "sor" ? "" : `<div class="ysb"><button class="btn sm" data-a="uy">${E ? "Apply" : "Uygula"}</button></div>`) + `<p class="say">${say.replace(/`/g, "")}</p>`; });
} });

// ---------- B kapısı: DDRB, PORTB, PINB / port B ----------
const BN = { D: [..."76543210"].map(b => "DDB" + b), P: [..."76543210"].map(b => "PB" + b) };
const kapi = (port, pin) => ({ html(host, lang) {
  const E = lang == "en", s = { d: 0, p: 0, bas: 0, n: 0, yz: 0, tap(x) { s.n++; if (x.a == "bas") s.bas ^= 1; else if (x.a == "sil") { s.d = s.p = s.bas = 0; } else s[x.k] ^= 1 << x.b; } };
  const sev = b => s.d >> b & 1 ? s.p >> b & 1 : b == 0 && s.bas ? 0 : s.p >> b & 1 ? 1 : 2; // 2: yüzüyor / floating
  const dr = ekran(host, s, () => { let v = 0; for (let b = 0; b < 8; b++) { const x = sev(b); if (x == 1 || x == 2 && (Math.random() < .5)) v |= 1 << b; }
    const kt = [7, 6, 5, 4, 3, 2, 1, 0].map(b => { const x = sev(b), cik = s.d >> b & 1, lamba = b == 5 || b == 4; if (b > 5) return `<span class="yok"><small>${E ? "clk" : "saat"}</small></span>`;
      return `<span class="${cik ? "cik" : ""}"><small>${b + 8}</small>${lamba ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="${cik && x == 1 ? "yn" : x == 1 ? "az" : ""}" d="M6 17V9a6 6 0 0 1 12 0v8H6Zm3 0v5m6-5v5"/></svg>` : b == 0 && pin ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="${s.bas ? "yn" : ""}" d="M4 20h16M7 20v-6h10v6M12 ${s.bas ? "14v-3" : "14V6"}M8 ${s.bas ? "11" : "6"}h8"/></svg>` : `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="5"/></svg>`}<em>${cik ? (E ? "out" : "çıkış") + "<br>" + (x == 1 ? "5 V" : "0 V") : (E ? "in" : "giriş") + (x == 1 && !(b == 0 && s.bas) && pin ? "<br>↑" : "")}</em></span>`; }).join("");
    const L = (a, b) => E ? b : a, d5 = s.d >> 5 & 1, p5 = s.p >> 5 & 1;
    const say = !s.n ? port ? L("Şu an bütün pinler giriş. 13'teki LED'i yakmaya çalış: önce DDRB, sonra PORTB.", "All pins are inputs right now. Try to light the LED on 13: DDRB first, then PORTB.") : L("DDRB'de bir anahtarı aç ve altındaki pine bak.", "Turn on a switch in DDRB and look at the pin below it.")
      : pin && !(s.d & 1) && s.p & 1 ? s.bas ? L("Düğme pini GND'ye bağladı, PINB'de 0 okuyorsun.", "The button ties the pin to GND, so PINB reads 0.") : L("8 numara giriş ve pull-up açık: boşta hep 1 okunur. Şimdi düğmeye bas.", "Pin 8 is an input with its pull-up on, so it reads a steady 1. Now press the button.")
      : pin && !(s.d & 1) && !s.bas && s.n > 1 && !d5 ? L("8 numara boşta: PINB'nin 0. biti kararsız. Her dokunuşta değişebilir. PORTB'de 0. biti aç.", "Pin 8 is floating: bit 0 of PINB is undecided and may change with every tap. Turn on bit 0 in PORTB.")
      : !port ? d5 ? L("13 numara artık çıkış. LED daha yanmadı, çünkü yalnız yön verdin, elektrik vermedin.", "Pin 13 is an output now. The LED is still dark: you gave a direction, not power.") : L("Açtığın anahtarın altındaki pin çıkış oldu, ötekiler giriş kaldı.", "The pin under your switch became an output; the others stayed inputs.")
      : d5 && p5 ? L("Yön çıkış, değer 1: pin 5 V verdi, LED yandı.", "Direction out, value 1: the pin gives 5 V and the LED is lit.") : d5 ? L("Yön tamam. Şimdi PORTB'de 5. biti aç.", "The direction is set. Now turn on bit 5 in PORTB.") : p5 ? L("PORTB'yi açtın ama 13 numara hâlâ giriş. Pine taktığın LED en çok belli belirsiz parlar. DDRB'de 5. biti aç.", "PORTB is on but pin 13 is still an input, so the LED glows faintly at best. Turn on bit 5 in DDRB.") : L("13 numaradaki LED, 5. bitin altında.", "The LED on pin 13 sits under bit 5.");
    return row({ ad: "DDRB", say: L(" yön: 1 çıkış, 0 giriş", " direction: 1 out, 0 in"), k: "d", tap: 1, names: BN.D }, s.d) + (port ? row({ ad: "PORTB", say: L(" değer", " value"), k: "p", tap: 1, names: BN.P }, s.p) : "") + `<div class="ysr yskrt"><p>${L("Karttaki numaralar", "Numbers printed on the board")}</p><div>${kt}</div></div>` + (pin ? row({ ad: "PINB", say: L(" pinde gerçekte ne var?", " what is really on the pin?") }, v & 63) : "") + `<p class="ysk">DDRB = 0b${b8(s.d)};${port ? `<br>PORTB = 0b${b8(s.p)};` : ""}</p><div class="ysb">${pin ? `<button class="btn sm" data-a="bas" aria-pressed="${!!s.bas}">${s.bas ? L("Düğmeyi bırak", "Release the button") : L("8'deki düğmeye bas", "Press the button on 8")}</button>` : ""}<button class="btn sm" data-a="sil">${L("Sıfırla", "Reset")}</button></div><p class="say">${say}</p>`; });
  void dr;
} });
SIMS.portd = { id: "portd", n: ["DDRB: pinin yönü", "DDRB: a pin's direction"], ...kapi(0, 0) };
SIMS.portb = { id: "portb", n: ["DDRB ve PORTB", "DDRB and PORTB"], ...kapi(1, 0) };
Sim("port", "B kapısı: DDRB, PORTB, PINB", "Port B: DDRB, PORTB, PINB", kapi(1, 1));

// ---------- Timer: kendi kendine sayan kutu / a box that counts by itself ----------
const BOL = [1, 8, 64, 256, 1024], HIZ = [620, 330, 150, 70, 26]; // ağır çekim / slow motion
const sayac = ctc => ({
  h: 250, ctl: [act("bol", "Bölücüyü değiştir", "Change the prescaler"), ...(ctc ? [rng("o", "OCR0A", "OCR0A", 20, 255, 200, 5)] : []), act("sil", "Bayrağı indir", "Lower the flag")],
  init: () => ({ b: 2, t: 0, v: 0, f: 0, tur: 0, iz: [], n: 0 }), bol(s) { s.b = (s.b + 1) % 5; s.n++; }, sil(s) { s.f = 0; s.n++; },
  draw(c, s, dt) {
    const son = ctc ? s.p.o : 255; s.v += HIZ[s.b] * Math.min(dt, .1); if (s.v > son) { s.v = s.v % (son + 1); s.f = 1; s.tur++; } s.t += dt; s.iz.push(s.v); if (s.iz.length > 260) s.iz.shift();
    const x0 = 52, w = 62, y0 = 26, h = 172, Y = v => y0 + h - v / 255 * h, g = c.g, v = Math.floor(s.v);
    c.box(x0, y0, w, h, "card", "ink", 0); c.box(x0 + 2, Y(s.v), w - 4, y0 + h - Y(s.v) - 2, "gold", 0, 0); c.txt("255", x0 - 6, y0 + 4, "dim", "right", 13); c.txt("0", x0 - 6, y0 + h - 4, "dim", "right", 13);
    if (ctc) { c.line([[x0 - 8, Y(son)], [c.w - 10, Y(son)]], "ink", 2, [6, 4]); c.txt("OCR0A = " + son, c.w - 10, Y(son) - 11, "ink", "right", 13, 1); }
    c.txt("TCNT0 = " + v, x0 - 10, y0 + h + 22, "ink", "left", 15, 1);
    const gx = x0 + w + 16, gw = c.w - gx - 12, n = s.iz.length; if (gw > 60) c.line(s.iz.map((q, i) => [gx + i / 260 * gw, Y(q)]), "gold", 2.5); void n;
    const bx = Math.max(gx, 164), by = y0 + h + 12; c.box(bx, by, 16, 16, s.f ? "gold" : "card", "ink", 0); c.txt((ctc ? "OCF0A" : "TOV0") + " = " + s.f, bx + 24, by + 9, "ink", "left", 14, 1); c.txt((s.L ? "prescaler " : "bölücü ") + BOL[s.b], c.w - 10, 12, "ink", "right", 14, 1); void g;
  },
  say: s => s.f && s.n < 1 ? ctc ? ["Hedefe geldi: sayaç sıfırlandı ve bayrak kalktı. Hedefi aşağı çek, turlar kısalsın.", "It reached the target: the counter reset and the flag went up. Lower the target and the laps get shorter."] : ["255'ten sonra 0'a döndü ve bayrak kalktı. Sen indirene kadar öyle kalır.", "After 255 it went back to 0 and the flag went up. It stays up until you lower it."] : ["Ağır çekim izliyorsun. Gerçekte bu sayı saniyede binlerce tur atar. Bölücüyü değiştir, hızına bak.", "You are watching in slow motion. The real one does thousands of laps a second. Change the prescaler and watch its speed."]
});
Sim("sayac", "Timer: kendi kendine sayan kutu", "Timer: a box that counts by itself", sayac(0));
Sim("ctc", "Timer: hedefe gelince başa dön", "Timer: start over at the target", sayac(1));
}
