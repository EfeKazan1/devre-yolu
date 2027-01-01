// Elektronik simülasyonları: bobin, MOSFET ısısı, ortak GND, hat çınlaması / electronics simulations
"use strict";
{
const nf = (v, n, L) => { const s = v.toFixed(n); return L ? s : s.replace(".", ","); };
Sim("coil", "Bobin ve diyot: kapanma anı", "Coil and diode: the moment of turn-off", {
  h: 290, ctl: [rng("l", "Bobin", "Coil", 5, 200, 50, 5, " mH"), tog("d", "Bobine ters diyot", "Diode across the coil"), tog("z", "Diyota seri 24 V zener", "24 V zener in series with the diode")],
  m(s) { // 12 V, 60 ohm bobin, 0,2 A; MOSFET 55 V'ta delinir (avalanche)
    const R = 60, I0 = .2, L = s.p.l / 1e3, vr = !s.p.d ? 43 : s.p.z ? 24.7 : .7; // bobin üstündeki ters gerilim
    const i = t => Math.max(0, (I0 + vr / R) * Math.exp(-t * R / L) - vr / R), tz = L / R * Math.log((I0 + vr / R) * R / vr); return { i, tz, vp: 12 + vr, E: .5 * L * I0 * I0 };
  },
  draw(c, s) {
    const W = c.w, m = this.m(s), x0 = 46, w = W - x0 - 14, T = .012, X = t => x0 + (t + .002) / T * w, Y = v => 128 - v / 60 * 100, YI = i => 262 - i / .2 * 76;
    c.txt(s.L ? "Drain voltage" : "Drain gerilimi", x0, 12, "dim"); c.txt(s.L ? "Coil current" : "Bobin akımı", x0, 172, "dim");
    [[0, "0"], [12, "12 V"], [55, "55 V"]].forEach(([v, t]) => { c.line([[x0, Y(v)], [x0 + w, Y(v)]], v == 55 ? "no" : "line", 1.5, v == 55 ? [6, 4] : null); c.txt(t, x0 - 6, Y(v), v == 55 ? "no" : "dim", "right", 11); });
    c.line([[X(0), 24], [X(0), 264]], "line", 1.5, [4, 4]); c.txt(s.L ? "off" : "kapandı", X(0) + 5, 144, "dim", "left", 12);
    const v = [[X(-.002), Y(.1)], [X(0), Y(.1)], [X(0), Y(m.vp)], [X(m.tz), Y(m.vp)], [X(m.tz), Y(12)], [X(.010), Y(12)]].map(p => [Math.min(p[0], x0 + w), p[1]]); c.line(v, "acc", 3);
    const ii = [[X(-.002), YI(.2)], [X(0), YI(.2)]]; for (let k = 0; k <= 60; k++) { const t = .01 * k / 60; ii.push([X(t), YI(m.i(t))]); } c.line(ii, "ink", 3); c.line([[x0, YI(0)], [x0 + w, YI(0)]], "line", 1.5); c.txt("0,2 A".replace(",", s.L ? "." : ","), x0 - 6, YI(.2), "dim", "right", 11);
    const ph = (s.t * .25) % 1 * T - .002; c.dot(X(ph), YI(ph < 0 ? .2 : m.i(ph)), 5, "gold");
    c.txt((s.L ? "peak " : "tepe ") + nf(m.vp, 1, s.L) + " V", x0 + w, Y(m.vp) - 10 < 22 ? 40 : Y(m.vp) - 10, m.vp > 50 ? "no" : "acc", "right", 14, 1); c.txt((s.L ? "current gone in " : "akım ") + nf(m.tz * 1e3, 1, s.L) + (s.L ? " ms" : " ms'de söner"), x0 + w, 190, "ink", "right", 13, 1);
  },
  say(s) { const m = this.m(s), e = nf(m.E * 1e3, 1, 0), f = nf(m.E * 1e3, 1, 1); return !s.p.d ? [`Akımın gidecek yolu yok. Gerilim, MOSFET 55 V'ta delinene kadar yükselir ve bobindeki ${e} mJ her kapanışta MOSFET'in içinde yanar.`, `The current has nowhere to go. Voltage rises until the MOSFET breaks down at 55 V, and the coil's ${f} mJ burns inside it at every turn-off.`] : s.p.z ? ["Tepe yaklaşık 37 V: MOSFET için güvenli, akım da hızlı söner. Röle kontağı çabuk açılsın istersen bu yol seçilir.", "The peak is about 37 V: safe for the MOSFET, and the current dies quickly. Use it when a relay must open fast."] : ["Tepe yalnız 12,7 V. Akım diyotla bobin arasında döner ve yavaş söner; röle bu yüzden biraz geç bırakır.", "The peak is only 12.7 V. Current circulates through diode and coil and fades slowly, so a relay lets go a little late."]; }
});
Sim("heat", "MOSFET neden ısınır?", "Why does a MOSFET get hot?", {
  h: 250, ctl: [rng("i", "Motor akımı", "Motor current", 1, 15, 5, 1, " A"), rng("f", "PWM frekansı", "PWM frequency", 1, 60, 1, 1, " kHz"), tog("dr", "Gate sürücü (1 A)", "Gate driver (1 A)")],
  m(s) { const t = 25e-9 / (s.p.dr ? 1 : .02), pc = s.p.i ** 2 * .025 * .5, ps = .5 * 12 * s.p.i * 2 * t * s.p.f * 1e3; return { t, pc, ps, tj: 25 + 62 * (pc + ps) }; },
  draw(c, s) {
    const W = c.w, m = this.m(s), mx = Math.max(3, m.pc + m.ps), bw = v => v / mx * (W - 160);
    [[s.L ? "Conduction" : "İletim", m.pc, "ink"], [s.L ? "Switching" : "Anahtarlama", m.ps, "gold"]].forEach(([n, v, cl], i) => { const y = 22 + i * 44; c.txt(n, 14, y + 12, "dim", "left", 13); c.box(112, y, Math.max(2, bw(v)), 24, cl, null, 0); c.txt(nf(v, 2, s.L) + " W", 120 + bw(v), y + 12, "ink", "left", 13, 1); });
    const x0 = 14, w = W - 28, q = v => x0 + Math.min(1, v / 220) * w, y = 150; c.txt((s.L ? "Junction, no heatsink: " : "Çip içi, soğutucusuz: ") + Math.round(m.tj) + " °C", x0, y - 24, m.tj > 175 ? "no" : "ink", "left", 15, 1);
    c.box(x0, y, w, 18, "line", null, 0); c.box(x0, y, q(m.tj) - x0, 18, m.tj > 175 ? "no" : "gold", null, 0); c.line([[q(175), y - 7], [q(175), y + 25]], "ink", 3); c.txt("175 °C", q(175), y + 38, "dim", "middle", 12);
    const e = Math.min(1, m.t * s.p.f * 1e3 * 2), pw = (w - 20) / 2; let p = []; for (let k = 0; k < 2; k++) { const a = x0 + k * pw, r = Math.max(2, e * pw * .5); p.push([a, 236], [a + r, 212], [a + pw / 2, 212], [a + pw / 2 + r, 236]); } p.push([x0 + w - 20, 236]); c.line(p, "dim", 2.5); for (let k = 0; k < 8; k += 2) c.line([p[k], p[k + 1]], "gold", 5); c.txt((s.L ? "half open (thick) " : "yarı açık an (kalın) ") + nf(m.t * 1e6, m.t < 1e-7 ? 3 : 2, s.L) + " µs", 14, 196, "dim", "left", 12);
  },
  say(s) { const m = this.m(s); return m.tj > 175 ? ["Sınır aşıldı. Önce frekansı düşür ya da gate sürücü ekle; akım büyükse soğutucu gerekir.", "Over the limit. Lower the frequency or add a gate driver first; for large currents add a heatsink."] : m.ps > m.pc ? ["Isının çoğu geçişlerden geliyor. Arduino pini gate'i yavaş doldurduğu için MOSFET her geçişte yarı açık kalıyor.", "Most heat comes from the edges. The Arduino pin fills the gate slowly, leaving the MOSFET half open at every edge."] : ["Isının çoğu iletimden: I² · Rds(on). Akım iki katına çıkarsa bu pay dört katına çıkar.", "Most heat is conduction: I² · Rds(on). Double the current and it quadruples."]; }
});
Sim("gnd", "Ortak GND yolu", "A shared ground path", {
  h: 260, ctl: [rng("i", "Motor akımı", "Motor current", 0, 10, 4, .5, " A"), rng("r", "Ortak yolun direnci", "Shared path resistance", 0, 50, 15, 1, " mΩ"), tog("st", "Motorun dönüşünü ayır (yıldız)", "Separate motor return (star)")],
  e(s) { return s.p.st ? 0 : s.p.i * s.p.r; },
  draw(c, s) {
    const W = c.w, on = s.t * .5 % 1 < .5, e = this.e(s) * (on ? 1 : 0), y = 66, a = 20, b = W - 100, m = (a + b) / 2;
    c.box(b, 12, 84, 34, on ? "gold" : "card", "ink", 0); c.txt("MOTOR", b + 42, 29, on ? "#14130f" : "ink", "middle", 13, 1); c.box(b, 86, 84, 34, "card", "ink", 0); c.txt(s.L ? "SENSOR" : "SENSÖR", b + 42, 103, "ink", "middle", 13, 1); c.box(a - 8, 40, 46, 52, "card", "ink", 0); c.txt("GND", a + 15, 66, "ink", "middle", 12, 1);
    if (s.p.st) { c.line([[a + 38, 50], [m, 50], [m, 29], [b, 29]], "acc", 6); c.line([[a + 38, 82], [m, 82], [m, 103], [b, 103]], "ink", 2.5); }
    else { c.line([[a + 38, y], [m, y]], "acc", 6); c.line([[m, y], [m, 29], [b, 29]], "acc", 4); c.line([[m, y], [m, 103], [b, 103]], "ink", 2.5); c.txt(nf(s.p.r, 0) + " mΩ", (a + 38 + m) / 2, y - 14, "dim", "middle", 12); }
    if (on) for (let k = 0; k < 4; k++) { const u = (s.t * 1.2 + k / 4) % 1, yy = s.p.st ? 50 : y, L1 = b - m, L2 = Math.abs(yy - 29), L3 = m - a - 38, q = u * (L1 + L2 + L3); const P = q < L1 ? [b - q, 29] : q < L1 + L2 ? [m, 29 + (yy - 29) * (q - L1) / L2] : [m - (q - L1 - L2), yy]; c.dot(P[0], P[1], 4.5, "ink"); }
    const x0 = 14, w = W - 28; s.h ??= []; s.h.push(e); if (s.h.length > 140) s.h.shift(); c.line([[x0, 232], [x0 + w, 232]], "line", 1.5); c.line(s.h.map((v, i) => [x0 + i / 139 * w, 232 - v / 500 * 66]), "acc", 2.5);
    c.txt((s.L ? "ADC error: " : "ADC hatası: ") + nf(this.e(s), 0) + " mV", x0, 146, this.e(s) > 5 ? "no" : "ok", "left", 15, 1); c.txt("≈ " + Math.round(this.e(s) / (3300 / 4096)) + (s.L ? " counts (12 bit)" : " sayım (12 bit)"), W - 14, 146, "dim", "right", 13);
  },
  say(s) { const e = this.e(s); return s.p.st ? ["Motor akımı kendi yolundan döner. Sensörün GND'si yerinde kalır, okuma motordan etkilenmez.", "Motor current returns on its own path. The sensor's ground stays put and the reading ignores the motor."] : e < 1 ? ["Akım ya da direnç sıfıra yakın: iki GND aynı gerilimde.", "Current or resistance is near zero: both grounds sit at the same voltage."] : [`Motor çalışınca sensörün GND'si ${nf(e, 0)} mV yükselir ve ADC bunu sinyal sanır. Yazılım filtresi değil, bağlantı çözer.`, `When the motor runs, the sensor's ground rises by ${nf(e, 0)} mV and the ADC takes it for signal. Fix the wiring, not the filter.`]; }
});
Sim("edge", "Hat çınlaması ve seri direnç", "Ringing and the series resistor", {
  h: 260, ctl: [rng("l", "Hat uzunluğu", "Trace length", 2, 40, 20, 1, " cm"), rng("r", "Seri direnç", "Series resistor", 0, 100, 0, 1, " Ω"), rng("tr", "Kenar süresi", "Rise time", 1, 20, 1, 1, " ns")],
  m(s) { // Z0 50, sürücü 17 ohm, yük açık uç; FR4'te ~6,5 ns/m
    const Td = s.p.l * .065, Rs = 17 + s.p.r, g = (Rs - 50) / (Rs + 50), a = 50 / (Rs + 50) * 3.3, rl = .92; const f = t => { let v = 0, k = a * (1 + rl); for (let n = 0; n < 40; n++) { const u = t - (2 * n + 1) * Td; if (u <= 0) break; v += k * Math.min(1, u / s.p.tr); k *= g * rl; } return v; }; const inf = a * (1 + rl) / (1 - g * rl); let pk = 0, mn = 9, sn = false; for (let t = 0; t < 60; t += .1) { const v = f(t) * 3.3 / inf; pk = Math.max(pk, v); if (v > 2.9) sn = true; if (sn) mn = Math.min(mn, v); } return { f: t => f(t) * 3.3 / inf, pk, mn, Td }; },
  draw(c, s) {
    const W = c.w, m = this.m(s), x0 = 44, w = W - x0 - 12, X = t => x0 + (t + 3) / 63 * w, Y = v => 214 - v / 6.6 * 196;
    [[0, "0"], [2, "2,0"], [3.3, "3,3"], [3.6, "3,6"]].forEach(([v, n]) => { c.line([[x0, Y(v)], [x0 + w, Y(v)]], v == 3.6 ? "no" : "line", 1.5, v == 3.6 ? [6, 4] : v == 2 ? [3, 4] : null); if (v != 3.3) c.txt(s.L ? n.replace(",", ".") : n, x0 - 6, Y(v), v == 3.6 ? "no" : "dim", "right", 11); });
    c.txt(s.L ? "abs. max" : "sınır", x0 + w, Y(3.6) - 12, "no", "right", 11); c.txt(s.L ? "logic 1 threshold" : "lojik 1 eşiği", x0 + w, Y(2) + 11, "dim", "right", 11);
    const p = [[X(-3), Y(0)]]; for (let t = 0; t <= 60; t += .25) p.push([X(t), Y(m.f(t))]); c.line(p, m.pk > 3.62 ? "ink" : "acc", 3); c.txt("60 ns", x0 + w, 232, "dim", "right", 11); c.txt((s.L ? "peak " : "tepe ") + nf(m.pk, 2, s.L) + " V", x0 + 6, 14, m.pk > 3.62 ? "no" : "ok", "left", 15, 1); c.txt((s.L ? "one way " : "tek yön ") + nf(m.Td, 1, s.L) + " ns", x0 + 6, 250, "dim", "left", 12);
  },
  say(s) { const m = this.m(s), d = 2 * m.Td > s.p.tr; return m.pk > 3.62 ? ["Kenar, hattın ucundan yansıyıp geri dönüyor ve gerilim pinin sınırını aşıyor. Seri direnci 33 Ω civarına getir ya da kenarı yavaşlat.", "The edge reflects off the far end and overshoots the pin's limit. Set the series resistor near 33 Ω, or slow the edge."] : s.p.r > 60 ? ["Çınlama yok ama kenar basamaklandı ve yavaşladı. Direnç fazla: hat empedansına (50 Ω) sürücüyle birlikte eşit olsun yeter.", "No ringing, but the edge is now stepped and slow. Too much resistance: driver plus resistor should equal the 50 Ω line."] : d ? ["Sürücü + direnç hat empedansına yakın: yansıma kaynakta yutuluyor.", "Driver plus resistor is close to the line impedance, so the reflection is absorbed at the source."] : ["Kenar, hattın gidiş dönüş süresinden yavaş. Bu uzunlukta hat, kısa bir tel gibi davranır.", "The edge is slower than the round trip, so at this length the trace acts like a short wire."]; }
});
// Lab'da güç ve elektronik yan yana dursun / keep electronics together in the lab
const at = SIMORDER.indexOf("mosfet") + 1, mv = ["coil", "heat", "gnd", "edge"]; mv.forEach(x => SIMORDER.splice(SIMORDER.indexOf(x), 1)); SIMORDER.splice(at, 0, ...mv);
}
