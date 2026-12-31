// Küçük şematik çizici. Her parça tıklanabilir / tiny schematic kit, parts are tappable.
"use strict";
const CK = (() => {
  const w = (...p) => `<polyline points="${p.join(" ")}" fill="none" stroke="currentColor" stroke-width="2"/>`;
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3.5" fill="currentColor"/>`;
  const tx = (x, y, s, a = "start", z = 14) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-family="JetBrains Mono,monospace" fill="currentColor">${s}</text>`;
  const part = (id, x, y, rot, body, W, H, lab) =>
    `<g data-c="${id}" tabindex="0" role="button" aria-label="${id}"><rect class="hit" x="${x - (rot ? H : W) / 2}" y="${y - (rot ? W : H) / 2}" width="${rot ? H : W}" height="${rot ? W : H}" rx="6" fill="transparent"/><g transform="translate(${x} ${y}) rotate(${rot})" fill="none" stroke="currentColor" stroke-width="2.4">${body}</g>${lab || ""}</g>`;
  const lab = (x, y, rot, s, z) => rot % 180 ? tx(x + 17, y + 5, s, "start", z) : tx(x, y - 16, s, "middle", z);
  const Rz = (id, x, y, rot, s = id) => part(id, x, y, rot, `<path d="M-30 0H-20L-16 -8L-8 8L0 -8L8 8L16 -8L20 0H30"/>`, 60, 26, lab(x, y, rot, s));
  const Cp = (id, x, y, rot, s = id) => part(id, x, y, rot, `<path d="M-30 0H-4M-4 -13V13M4 -13V13M4 0H30"/>`, 60, 30, lab(x, y, rot, s));
  const Di = (id, x, y, rot, s = id, z = "") => part(id, x, y, rot, `<path d="M-30 0H-10M-10 -11V11L10 0ZM10 -11V11${z == "z" ? "M10 -11L4 -14M10 11L16 14" : ""}M10 0H30${z == "led" ? "M-2 -15l8 -9M6 -15l8 -9" : ""}" fill="${z == "led" ? "none" : "currentColor"}"/>`, 60, 32, lab(x, y, rot, s));
  const Co = (id, x, y, rot, s = id) => part(id, x, y, rot, `<path d="M-30 0H-24a8 8 0 0 1 16 0a8 8 0 0 1 16 0a8 8 0 0 1 16 0H30"/>`, 60, 28, lab(x, y, rot, s));
  const Mot = (id, x, y, s = "M") => part(id, x, y, 90, `<circle r="19"/>`, 60, 40, tx(x, y + 5, s, "middle"));
  // N-MOS: G solda, D üstte, S altta
  const Nm = (id, x, y, s = id) => part(id, x, y, 0, `<path d="M-30 0H-13M-13 -13V13M-7 -16V-6M-7 -4V4M-7 6V16M-7 -11H12V-30M-7 11H12V30M-7 0H12V11M-6 0l8 -4v8z"/>`, 60, 60, tx(x + 20, y + 5, s));
  const Bx = (id, x, y, W, H, s) => part(id, x, y, 0, `<rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="3"/>`, W, H, [].concat(s).map((q, i, a) => tx(x, y + 5 + (i - (a.length - 1) / 2) * 17, q, "middle", 13)).join(""));
  const gnd = (x, y) => w(x, y, x, y + 6) + `<path d="M${x - 11} ${y + 6}H${x + 11}M${x - 7} ${y + 11}H${x + 7}M${x - 3} ${y + 16}H${x + 3}" stroke="currentColor" stroke-width="2"/>`;
  const v = (x, y, s) => w(x, y, x, y - 8) + `<path d="M${x - 9} ${y - 8}H${x + 9}" stroke="currentColor" stroke-width="2.4"/>` + tx(x, y - 14, s, "middle");
  const D = {
    // 5V -> R1 -> orta -> R2 -> GND, orta -> ADC
    divider: v(110, 40, "12 V") + w(110, 40, 110, 50) + Rz("R1", 110, 80, 90, "R1 30k") + w(110, 110, 110, 130) + dot(110, 120) + w(110, 120, 230, 120) + Bx("MCU", 275, 120, 90, 60, ["MCU", "ADC 5V"]) + Rz("R2", 110, 160, 90, "R2 10k") + gnd(110, 190),
    ledbad: Bx("MCU", 60, 100, 80, 80, ["MCU", "5V çıkış"]) + w(100, 100, 130, 100) + Rz("R1", 160, 100, 0, "R1 220") + w(190, 100, 210, 100) + Di("D1", 240, 100, 180, "D1", "led") + w(270, 100, 300, 100, 300, 130) + gnd(300, 130),
    flyback: v(170, 40, "12 V") + dot(170, 45) + w(170, 40, 170, 55) + Mot("M1", 170, 85) + w(170, 115, 170, 140) + dot(170, 130) + w(170, 45, 260, 45, 260, 55) + Di("D1", 260, 85, 270, "D1") + w(260, 115, 260, 130, 170, 130) + Nm("Q1", 158, 170) + w(170, 140, 170, 140) + gnd(170, 200) + Rz("R1", 95, 170, 0, "R1 100") + w(125, 170, 128, 170) + w(40, 170, 65, 170) + tx(36, 160, "PWM"),
    lowside: v(170, 34, "12 V") + w(170, 34, 170, 40) + Rz("RL", 170, 70, 90, "RL yük") + w(170, 100, 170, 120) + Nm("Q1", 158, 150, "Q1") + gnd(170, 180) + Bx("MCU", 50, 150, 70, 50, ["MCU", "3V3"]) + w(85, 150, 95, 150) + w(95, 150, 128, 150) + dot(105, 150) + w(105, 150, 105, 158) + Rz("R2", 105, 188, 90, "10k") + gnd(105, 218),
    i2cnopull: Bx("MCU", 55, 110, 80, 110, ["MCU", "3V3"]) + Bx("IMU", 285, 110, 80, 110, ["IMU", "3V3"]) + w(95, 85, 245, 85) + w(95, 135, 245, 135) + tx(105, 78, "SDA") + tx(105, 152, "SCL") + v(168, 32, "3V3") + dot(168, 85) + Rz("R1", 168, 58, 90, "R1 4k7"),
    zener: tx(8, 114, "24V sinyal") + w(20, 90, 50, 90) + Rz("R1", 80, 90, 0, "R1 1k") + w(110, 90, 262, 90) + dot(170, 90) + Di("D1", 170, 125, 270, "D1 3V3", "z") + w(170, 90, 170, 95) + gnd(170, 155) + Bx("MCU", 307, 90, 90, 60, ["MCU", "GPIO 3V3"]),
    decap: v(60, 40, "5 V") + w(60, 40, 60, 60, 80, 60) + Bx("U1", 120, 60, 80, 40, ["U1", "LDO 3V3"]) + w(160, 60, 285, 60) + gnd(120, 80) + dot(200, 60) + Cp("C1", 200, 92, 90, "C1") + w(200, 60, 200, 62) + gnd(200, 122) + Bx("MCU", 315, 60, 60, 60, ["MCU"]) + gnd(315, 90) + dot(60, 60) + Cp("C2", 60, 92, 90, "C2") + gnd(60, 122),
    rcfilt: tx(8, 112, "sensör") + w(20, 90, 60, 90) + Rz("R1", 90, 90, 0, "R1 1k") + w(120, 90, 262, 90) + dot(170, 90) + Cp("C1", 170, 122, 90, "C1 100n") + w(170, 90, 170, 92) + gnd(170, 152) + Bx("MCU", 307, 90, 90, 60, ["MCU", "ADC"]),
    buck: v(40, 60, "12 V") + w(40, 60, 40, 80, 60, 80) + Bx("U1", 95, 80, 70, 60, ["U1", "BUCK"]) + w(130, 80, 180, 80) + dot(155, 80) + w(155, 80, 155, 90) + Di("D1", 155, 120, 270, "D1") + gnd(155, 150) + Co("L1", 210, 80, 0, "L1") + w(240, 80, 310, 80) + dot(270, 80) + w(270, 80, 270, 90) + Cp("C1", 270, 120, 90, "C1") + gnd(270, 150) + tx(300, 70, "5 V") + gnd(95, 110)
  };
  const SZ = {}; // ad -> [genişlik, yükseklik]
  const f = n => `<svg class="circ" viewBox="0 0 ${SZ[n]?.[0] || 360} ${SZ[n]?.[1] || (n == "lowside" ? 240 : 225)}" role="group" aria-label="${n}">${D[n]}</svg>`;
  f.kit = { w, dot, tx, part, lab, Rz, Cp, Di, Co, Mot, Nm, Bx, gnd, v }; f.add = (n, W, H, svg) => { D[n] = svg; SZ[n] = [W, H]; }; f.names = () => Object.keys(D);
  return f;
})();
