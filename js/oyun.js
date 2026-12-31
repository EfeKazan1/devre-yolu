// Bulmacalar: test değil, çözerek öğrenilen oyunlar / puzzles solved by reasoning, not multiple choice.
// Game(id, alan, ad, soru, nasıl, gerçekte, {make(r, lv) → P, ui(P, h, cx) → {check, solve}})
// check(): true ya da neyin tutmadığını söyleyen cümle (Promise olabilir). solve(): doğru çözümü ekrana koyar.
"use strict";
const GAMES = {}, GORDER = [], FSMS = [], PARTS = [], GRAPHS = [];
// tohumlu rastgele sayı: aynı tohum hep aynı bulmacayı verir / seeded random
const rndOf = seed => { let a = 0x9E3779B9; for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 2654435761) >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
{
const Game = (id, tr, n, q, how, w, d) => { GAMES[id] = { id, tr, n, q, how, w, ...d }; GORDER.push(id); };
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1)), pk = (r, a) => a[Math.floor(r() * a.length)], sh = (r, a) => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.floor(r() * i--);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const all = (h, s) => [...h.querySelectorAll(s)], one = (h, s) => h.querySelector(s), rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const wait = ms => new Promise(f => setTimeout(f, matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : ms));
const nf = (v, n, t) => v.toFixed(n).replace(".", t(",", "."));
// parmakla ya da fareyle sürükleyerek çizmek / drag painting over [data-i] cells
const drag = (g, f) => { let on = false; const at = e => { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-i]"); return b && g.contains(b) ? +b.dataset.i : -1; }; let last = -1;
  g.addEventListener("pointerdown", e => { const i = at(e); if (i < 0) return; on = true; last = i; f(i, 1); }); g.addEventListener("pointermove", e => { if (!on) return; const i = at(e); if (i >= 0 && i != last) { last = i; f(i, 0); } }); const off = () => on = false; g.addEventListener("pointerup", off); g.addEventListener("pointercancel", off); g.addEventListener("pointerleave", off);
  g.addEventListener("keydown", e => { if (e.key == " " || e.key == "Enter") { const b = e.target.closest("[data-i]"); if (b) { e.preventDefault(); e.stopPropagation(); f(+b.dataset.i, 1); } } }); };

// ---------- 1. Lidar bulmacası / lidar puzzle ----------
const seen = (m, n, rev) => { for (let i = 0; i < n; i++) if (m >> (rev ? n - 1 - i : i) & 1) return i; return n; };
const lidSolve = (n, cl, foot) => {
  const st = Array(n * n).fill(-1); foot.forEach(i => st[i] = 0); const every = (a, b) => Array.from({ length: 1 << n }, (_, m) => m).filter(m => (a == null || seen(m, n) == a) && (b == null || seen(m, n, 1) == b));
  const rows = cl.L.map((a, y) => every(a, cl.R[y])), cols = cl.T.map((a, x) => every(a, cl.B[x])); let ch = 1;
  const pass = (set, at) => set.forEach((ms, k) => { const ok = set[k] = ms.filter(m => { for (let i = 0; i < n; i++) { const s = st[at(k, i)]; if (s >= 0 && s != (m >> i & 1)) return false; } return true; }); let an = (1 << n) - 1, or = 0; ok.forEach(m => { an &= m; or |= m; }); for (let i = 0; i < n; i++) { const j = at(k, i); if (st[j] < 0 && (an >> i & 1 || !(or >> i & 1))) { st[j] = an >> i & 1; ch = 1; } } });
  while (ch) { ch = 0; pass(rows, (y, x) => y * n + x); pass(cols, (x, y) => y * n + x); } return st;
};
const lidClues = (n, w) => { const row = y => { let m = 0; for (let x = 0; x < n; x++) if (w.has(y * n + x)) m |= 1 << x; return m; }, col = x => { let m = 0; for (let y = 0; y < n; y++) if (w.has(y * n + x)) m |= 1 << y; return m; }, k = [...Array(n).keys()]; return { L: k.map(y => seen(row(y), n)), R: k.map(y => seen(row(y), n, 1)), T: k.map(x => seen(col(x), n)), B: k.map(x => seen(col(x), n, 1)) }; };
Game("lidar", "ot", ["Lidar bulmacası", "Lidar puzzle"], ["Kenardaki sayılar lidarın gördüğü boş kare sayısı. Duvarları bul, haritayı çıkar.", "The numbers on the edge are the free squares each lidar beam sees. Find the walls and draw the map."],
["Işın kenardan girer, ilk duvarda durur. Soldan **2** demek: ilk 2 kare boş, 3. kare duvar. Sayı kare sayısına eşitse o hat bomboş.", "A beam enters from the edge and stops at the first wall. **2** from the left means two free squares, then a wall. If the number equals the grid size, the whole line is empty."],
["SLAM tam olarak bunu yapar: her ışın, geçtiği hücrelere “boş”, durduğu hücreye “dolu” puanı verir. Arkasını göremez, o yüzden başka yerden bir daha bakar.", "SLAM does exactly this: each beam votes “free” for the cells it crosses and “occupied” where it stops. It cannot see behind, so it looks again from elsewhere."], {
  make(r, lv) {
    const n = 5 + lv, K = [6, 10, 14][lv];
    for (;;) {
      const w = new Set(); while (w.size < K) w.add(ri(r, 0, n * n - 1)); const cl = lidClues(n, w), amb = lidSolve(n, cl, []).map((s, i) => s < 0 ? i : -1).filter(i => i >= 0); if (amb.some(i => w.has(i)) || amb.length > 3 + lv) continue;
      let d = [0, 5, 10][lv]; for (const [s, k] of sh(r, ["L", "R", "T", "B"].flatMap(s => [...Array(n).keys()].map(k => [s, k])))) { if (!d) break; const o = cl[s][k]; cl[s][k] = null; if (lidSolve(n, cl, amb).includes(-1)) cl[s][k] = o; else d--; }
      if (d > 2) continue; return { n, w: [...w], cl, foot: amb };
    }
  },
  ui({ n, w, cl, foot }, h, { t, ready }) {
    const st = Array(n * n).fill(0), cu = (s, k) => `<span class="lc" data-k="${s}${k}">${cl[s][k] ?? "?"}</span>`;
    h.innerHTML = `<div class="gg lid" style="--n:${n + 2}"><span></span>${rep(n, x => cu("T", x))}<span></span>${rep(n, y => cu("L", y) + rep(n, x => { const i = y * n + x; return `<button class="gc${foot.includes(i) ? " ft" : ""}" data-i="${i}" aria-label="${t("satır", "row")} ${y + 1}, ${t("sütun", "column")} ${x + 1}"></button>`; }) + cu("R", y))}<span></span>${rep(n, x => cu("B", x))}<span></span></div><p class="dim gl">${t("Dokun: duvar. Bir daha dokun: boş işareti. İzli kareden robot geçti, boş.", "Tap for a wall, tap again for a “free” mark. Tracks mean the robot drove there, so it is free.")}</p>`;
    const cs = all(h, ".gc"), cur = () => lidClues(n, new Set(st.map((v, i) => v == 1 ? i : -1).filter(i => i >= 0))), paint = () => { cs.forEach((b, i) => { b.classList.toggle("w", st[i] == 1); b.classList.toggle("e", st[i] == 2); }); const c = cur(); all(h, ".lc").forEach(z => { const s = z.dataset.k[0], k = +z.dataset.k.slice(1); z.classList.toggle("on", cl[s][k] != null && c[s][k] == cl[s][k]); z.classList.remove("bad"); }); ready(st.includes(1)); };
    cs.forEach((b, i) => b.onclick = () => { if (foot.includes(i)) return; st[i] = (st[i] + 1) % 3; paint(); }); paint();
    return {
      check() { const c = cur(); for (const s of ["L", "R", "T", "B"]) for (let k = 0; k < n; k++) if (cl[s][k] != null && c[s][k] != cl[s][k]) { one(h, `[data-k="${s}${k}"]`).classList.add("bad"); const a = cl[s][k], b = c[s][k]; return s == "L" || s == "R" ? t(`${k + 1}. satıra ${s == "L" ? "soldan" : "sağdan"} bakan ışın ${a} boş kare görmeli, seninkinde ${b}.`, `Row ${k + 1} from the ${s == "L" ? "left" : "right"} should see ${a} free squares, yours gives ${b}.`) : t(`${k + 1}. sütuna ${s == "T" ? "üstten" : "alttan"} bakan ışın ${a} boş kare görmeli, seninkinde ${b}.`, `Column ${k + 1} from the ${s == "T" ? "top" : "bottom"} should see ${a} free squares, yours gives ${b}.`); } return st.filter(v => v == 1).length == w.length && w.every(i => st[i] == 1) || t("Ölçümler tutuyor ama fazladan duvar var.", "The readings fit, but there is an extra wall."); },
      solve() { st.fill(0); w.forEach(i => st[i] = 1); paint(); }
    };
  }
});

// ---------- 2. En ucuz yol / cheapest path ----------
const NB = (i, n) => { const x = i % n, y = i / n | 0, o = []; if (x) o.push(i - 1); if (x < n - 1) o.push(i + 1); if (y) o.push(i - n); if (y < n - 1) o.push(i + n); return o; };
const cheap = (c, n, S, G, nb = NB) => { const D = Array(n * n).fill(1e9), pr = [], Q = new Set([S]); D[S] = 0; while (Q.size) { let b = -1; for (const i of Q) if (b < 0 || D[i] < D[b]) b = i; Q.delete(b); if (b == G) break; for (const j of nb(b, n)) if (c[j] && D[b] + c[j] < D[j]) { D[j] = D[b] + c[j]; pr[j] = b; Q.add(j); } } const p = []; if (D[G] < 1e9) for (let i = G; i != null; i = pr[i]) p.unshift(i); return [D[G], p]; };
Game("yol", "ot", ["En ucuz yol", "Cheapest path"], ["Robotu bayrağa götür. Her karenin bedeli pilden düşer, pil yetmeli.", "Drive the robot to the flag. Each square costs battery, and the battery must last."],
["Robotun yanındaki kareye dokun, yol uzar. Yoldaki bir kareye dokunursan oraya kadar geri alınır. Çapraz gidilmez. En kısa yol her zaman en ucuz yol değildir.", "Tap a square next to the path to extend it. Tap a square on the path to go back there. No diagonals. The shortest path is not always the cheapest."],
["Nav2'nin planlayıcısı aynı işi costmap üstünde yapar: duvara yakın hücre pahalı, açık alan ucuzdur. A* ve Dijkstra en ucuz toplamı bulur.", "Nav2's planner does the same on a costmap: cells near walls are expensive, open space is cheap. A* and Dijkstra find the lowest total."], {
  make(r, lv) {
    const n = 5 + lv, S = (n - 1) * n, G = n - 1;
    for (;;) {
      const c = Array.from({ length: n * n }, () => r() < .15 ? 0 : pk(r, [1, 1, 2, 2, 3, 4, 5, 6, 8, 9])); c[S] = 1; c[G] = 1; const [best, path] = cheap(c, n, S, G); if (best > 900) continue;
      const mono = cheap(c, n, S, G, (i, n) => NB(i, n).filter(j => j == i + 1 || j == i - n))[0]; if (lv && mono <= best || path.length < 2 * n - 1 + (lv > 1 ? 2 : 0)) continue;
      let g = S, gs = 0, vis = new Set([S]); while (g != G) { const o = NB(g, n).filter(j => c[j] && !vis.has(j) && (j == g + 1 || j == g - n)); if (!o.length) { gs = 1e9; break; } g = o.reduce((a, b) => c[b] < c[a] ? b : a); gs += c[g]; vis.add(g); } if (gs <= best + 1) continue;
      return { n, c, S, G, best, path, bud: best + [3, 1, 0][lv] };
    }
  },
  ui({ n, c, S, G, path, bud }, h, { t, ready }) {
    let p = [S]; h.innerHTML = `<div class="bat2"><i></i><b></b></div><div class="gg yol" style="--n:${n}">${rep(n * n, i => `<button class="gc${c[i] ? "" : " wl"}" data-i="${i}" style="--k:${c[i]}" ${c[i] ? "" : `aria-label="${t("duvar", "wall")}"`}>${i == S ? "<i class='rb'></i>" : i == G ? "<i class='fl'></i>" : c[i] || ""}</button>`)}</div>`;
    const cs = all(h, ".gc"), sum = () => p.slice(1).reduce((a, i) => a + c[i], 0), paint = () => { cs.forEach((b, i) => { b.classList.toggle("on", p.includes(i)); b.classList.toggle("hd", p.at(-1) == i); }); const s = sum(); one(h, ".bat2 i").style.width = Math.max(0, 1 - s / bud) * 100 + "%"; one(h, ".bat2").classList.toggle("low", s > bud); one(h, ".bat2 b").textContent = t(`Harcanan ${s}, pil ${bud}`, `Used ${s}, battery ${bud}`); ready(p.at(-1) == G); };
    drag(one(h, ".yol"), i => { if (!c[i]) return; const k = p.indexOf(i); if (k >= 0) p = p.slice(0, k + 1); else if (NB(p.at(-1), n).includes(i) && p.at(-1) != G) p.push(i); paint(); }); paint();
    return { check() { const s = sum(); return s <= bud || t(`Yol ${s} tuttu, pil ${bud}. ${s - bud} birim daha ucuz bir yol var. Biraz dolanmayı dene.`, `Your path costs ${s} and the battery is ${bud}. A way that is ${s - bud} cheaper exists. Try a detour.`); }, solve() { p = [...path]; paint(); } };
  }
});

// ---------- 3. Rover'a komut ver / program the rover ----------
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
const flat = (m, f) => m.flatMap((k, i) => k == "P" ? f.map((x, j) => [x, i, j]) : [[k, i, -1]]);
const drive = (P, seq) => { let { x, y, d } = P.st; const tr = [[x, y, d]]; for (let i = 0; i < seq.length; i++) { const k = seq[i][0]; if (k == "L") d = (d + 3) % 4; else if (k == "R") d = (d + 1) % 4; else { const X = x + DX[d], Y = y + DY[d]; if (X < 0 || Y < 0 || X >= P.n || Y >= P.n) return { tr, hit: "e", at: i }; if (P.ob.includes(Y * P.n + X)) return { tr, hit: "r", at: i }; x = X; y = Y; } tr.push([x, y, d]); if (y * P.n + x == P.go) return { tr, win: 1, at: i }; } return { tr }; };
const rvBfs = P => { const s0 = [P.st.x, P.st.y, P.st.d], Q = [[s0, []]], S = new Set([s0 + ""]); for (let q = 0; q < Q.length; q++) { const [[x, y, d], p] = Q[q]; if (y * P.n + x == P.go) return p; for (const k of "FLR") { const nd = k == "L" ? (d + 3) % 4 : k == "R" ? (d + 1) % 4 : d, X = k == "F" ? x + DX[d] : x, Y = k == "F" ? y + DY[d] : y; if (X < 0 || Y < 0 || X >= P.n || Y >= P.n || P.ob.includes(Y * P.n + X)) continue; const s = [X, Y, nd]; if (!S.has(s + "")) { S.add(s + ""); Q.push([s, [...p, k]]); } } } return null; };
Game("rover", "al", ["Rover'a komut ver", "Program the rover"], ["Komutları sırala, rover bayrağa varsın. Çalıştır'a basınca tek tek uygular.", "Line up the commands so the rover reaches the flag. Press Run and it follows them one by one."],
["**İleri** bir kare gider. **Sola** ve **sağa** olduğu yerde döner. F1 kutusu varsa oraya yazdığın komutlar, programda her **F1** dediğinde baştan sona çalışır: işte bu bir fonksiyondur.", "**Forward** moves one square. **Left** and **right** turn on the spot. If there is an F1 box, whatever you put there runs in full each time the program says **F1**: that is a function."],
["Gerçek araçta da böyle başlanır: önce hareketi küçük komutlara böl, sonra tekrar edeni fonksiyon yap. Robot tam söylediğini yapar, kastettiğini değil.", "Real vehicles start the same way: split the motion into small commands, then turn what repeats into a function. The robot does what you said, not what you meant."], {
  make(r, lv) {
    const n = [5, 6, 6][lv], M = [8, 5, 4][lv], K = [0, 4, 5][lv], tok = (l, s) => Array.from({ length: l }, () => pk(r, s)), silly = a => a.some((k, i) => k != "F" && k != "P" && a[i + 1] && a[i + 1] != "F" && a[i + 1] != "P");
    for (;;) {
      const f = lv ? tok(ri(r, 3, K), ["F", "F", "F", "L", "R"]) : [], m = lv ? tok(ri(r, 3, M), ["P", "P", "P", "F", "L", "R"]) : tok(ri(r, 5, M - 1), ["F", "F", "F", "L", "R"]); if (silly(f) || silly(m) || lv && (m.filter(k => k == "P").length < 2 || !f.includes("F") || !/[LR]/.test(f.join("") + m.join("")))) continue;
      const P = { n, st: { x: ri(r, 0, n - 1), y: ri(r, 0, n - 1), d: ri(r, 0, 3) }, ob: [], go: -1, M, K }, d = drive(P, flat(m, f)); if (d.hit) continue; const cells = d.tr.map(([x, y]) => y * n + x), u = new Set(cells), end = cells.at(-1); if (u.size < [4, 6, 8][lv] || cells.indexOf(end) != cells.lastIndexOf(end) && cells.indexOf(end) < cells.length - 2) continue;
      P.go = end; P.ob = [...Array(n * n).keys()].filter(i => !u.has(i) && r() < [.35, .5, .5][lv]); const b = rvBfs(P); if (!b || b.length < [5, M + 2, M + 5][lv] || !lv && !/[LR]/.test(b.join(""))) continue; if (!drive(P, flat(m, f)).win) continue;
      if (!lv) { P.M = b.length + 1; P.sol = [b, []]; } else P.sol = [m, f]; return P;
    }
  },
  ui(P, h, { t, ready }) {
    const { n, st, ob, go, M, K } = P, NM = { F: ["İleri", "Forward"], L: ["Sola", "Left"], R: ["Sağa", "Right"], P: ["F1", "F1"] }, IC = { F: "M12 20V5M6 11l6-6 6 6", L: "M18 20V11H6M11 6L6 11l5 5", R: "M6 20V11h12M13 6l5 5-5 5" }, ico = k => k == "P" ? "<b>F1</b>" : `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
    let pr = [[], []], ac = 0, busy = false;
    h.innerHTML = `<div class="rvw"><div class="gg rov" style="--n:${n}">${rep(n * n, i => `<span class="gc${ob.includes(i) ? " wl" : ""}${i == go ? " go" : ""}">${i == go ? "<i class='fl'></i>" : ""}</span>`)}<i class="rv" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M20 4L33 34L20 28L7 34Z"/></svg></i></div><div class="prg"></div></div><div class="pal">${["F", "L", "R", ...(K ? ["P"] : [])].map(k => `<button class="chip" data-k="${k}">${ico(k)}${k == "P" ? "" : t(...NM[k])}</button>`).join("")}</div>`;
    const rv = one(h, ".rv"); let ang = st.d * 90; const put = ([x, y, d]) => { let q = d * 90; while (q - ang > 180) q -= 360; while (q - ang < -180) q += 360; ang = q; rv.style.transform = `translate(${x * 100}%,${y * 100}%) rotate(${ang}deg)`; };
    const dr = (hi = [-1, -1]) => { one(h, ".prg").innerHTML = [[t("Program", "Program"), M], ...(K ? [["F1", K]] : [])].map(([nm, z], q) => `<div class="pr1 ${ac == q ? "on" : ""}" data-q="${q}"><b>${nm}</b><div>${rep(z, i => `<button class="rsl ${pr[q][i] ? "" : "em"} ${(q ? hi[1] : hi[0]) == i ? "hi" : ""}" data-s="${q}:${i}" aria-label="${pr[q][i] ? t(...NM[pr[q][i]]) + ", " + t("çıkar", "remove") : t("boş yer", "empty slot")}">${pr[q][i] ? ico(pr[q][i]) : ""}</button>`)}</div></div>`).join("");
      all(h, "[data-q]").forEach(b => b.onclick = () => { if (!busy) { ac = +b.dataset.q; dr(); } }); all(h, "[data-s]").forEach(b => b.onclick = e => { e.stopPropagation(); if (busy) return; const [q, i] = b.dataset.s.split(":").map(Number); ac = q; if (pr[q][i]) pr[q].splice(i, 1); dr(); }); ready(!busy && pr[0].length > 0); };
    all(h, "[data-k]").forEach(b => b.onclick = () => { if (busy) return; if (b.dataset.k == "P" && ac == 1) ac = 0; if (pr[ac].length < (ac ? K : M)) pr[ac].push(b.dataset.k); dr(); }); dr(); put([st.x, st.y, st.d]);
    return {
      run: 1,
      async check() { busy = true; put([st.x, st.y, st.d]); const sq = flat(...pr), d = drive(P, sq); await wait(250); for (let i = 1; i < d.tr.length; i++) { dr([sq[i - 1][1], sq[i - 1][2]]); put(d.tr[i]); await wait(330); if (!h.isConnected) return ""; } if (d.win) return true;
        if (d.hit) { dr([sq[d.at][1], sq[d.at][2]]); rv.classList.add("hit"); await wait(500); rv.classList.remove("hit"); } else await wait(400); const no = d.hit ? d.at + 1 : 0; busy = false; put([st.x, st.y, st.d]); dr();
        return d.hit == "r" ? t(`${no}. adımda kayaya çarptı.`, `It hit a rock at step ${no}.`) : d.hit ? t(`${no}. adımda haritadan çıktı.`, `It left the map at step ${no}.`) : t("Komutlar bitti, bayrağa varamadı.", "It ran out of commands before the flag."); },
      solve() { busy = false; pr = P.sol.map(x => [...x]); dr(); const d = drive(P, flat(...pr)); put(d.tr.at(-1)); }
    };
  }
});

// ---------- 4. Akım sudoku / current sudoku ----------
Game("kcl", "el", ["Akım sudokusu", "Current sudoku"], ["Her düğüme giren akım, çıkan akıma eşit. Soru işaretlerini bul.", "Current in equals current out at every node. Find the question marks."],
["Oklar akımın yönü, sayılar amper. Çapraz oklar dışarıdan gelen ya da dışarı giden akım. Bilinmeyeni **tek** olan düğümden başla: giren eksi çıkan sana cevabı verir.", "Arrows show direction, numbers are amps. Diagonal arrows are current from or to the outside. Start at a node with only **one** unknown: in minus out gives it."],
["Bu Kirchhoff'un akım yasası. Kartında bir hattın akımını ölçemiyorsan, komşularını ölçüp buradan bulursun.", "This is Kirchhoff's current law. If you cannot measure one branch on your board, measure its neighbours and work it out like this."], {
  make(r, lv) {
    const [w, hh] = [[3, 2], [3, 3], [4, 3]][lv], n = w * hh;
    for (;;) {
      let E = []; for (let i = 0; i < n; i++) { if (i % w < w - 1) E.push([i, i + 1]); if (i + w < n) E.push([i, i + w]); }
      const conn = e => { const p = [...Array(n).keys()], f = x => p[x] == x ? x : f(p[x]); e.forEach(([a, b]) => p[f(a)] = f(b)); return new Set(p.map((_, i) => f(i))).size == 1; };
      let rm = [1, 3, 4][lv]; for (const e of sh(r, E)) { if (!rm) break; const q = E.filter(x => x != e); if (conn(q)) { E = q; rm--; } }
      E = E.map(([a, b]) => ({ a, b, v: ri(r, 1, 9), f: 0 })).map(e => r() < .5 ? { ...e, a: e.b, b: e.a } : e); const bal = Array(n).fill(0); E.forEach(e => { bal[e.b] += e.v; bal[e.a] -= e.v; }); if (bal.some(b => Math.abs(b) > 14) || bal.filter(b => !b).length > n / 2) continue;
      const p = [...Array(n).keys()], f = x => p[x] == x ? x : f(p[x]); let u = [4, 6, 9][lv]; for (const e of sh(r, E)) if (u && f(e.a) != f(e.b)) { p[f(e.a)] = f(e.b); e.f = 1; u--; } if (u) continue; return { w, hh, E, bal };
    }
  },
  ui({ w, hh, E, bal }, h, { t, ready }) {
    const X = i => 46 + i % w * 100, Y = i => 58 + (i / w | 0) * 100, W = (w - 1) * 100 + 100, H = (hh - 1) * 100 + 92, g = E.map(e => e.f ? 0 : e.v); let sel = E.findIndex(e => e.f);
    h.innerHTML = `<svg class="kcl" viewBox="0 0 ${W} ${H}" role="group" style="max-width:${W * 1.45}px"></svg><div class="kpad">${rep(9, i => `<button class="chip" data-n="${i + 1}">${i + 1}</button>`)}<button class="chip" data-n="0">${t("Sil", "Clear")}</button></div>`;
    const head = (x, y, a) => `<path class="ah" d="M0 0L-9 -5V5Z" transform="translate(${x} ${y}) rotate(${a})"/>`;
    const paint = () => {
      const st = bal.map((b, i) => { const m = E.map((e, k) => [e, k]).filter(([e]) => e.a == i || e.b == i); if (m.some(([, k]) => !g[k])) return ""; return m.reduce((s, [e, k]) => s + (e.b == i ? g[k] : -g[k]), 0) == b ? "ok" : "bad"; });
      one(h, "svg").innerHTML = E.map((e, k) => { const x1 = X(e.a), y1 = Y(e.a), x2 = X(e.b), y2 = Y(e.b), dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1), mx = (x1 + x2) / 2, my = (y1 + y2) / 2; return `<path class="ln" d="M${x1} ${y1}L${x2} ${y2}"/>${head(x2 - dx * 15, y2 - dy * 15, Math.atan2(dy, dx) * 57.2958)}<g ${e.f ? `data-e="${k}" tabindex="0" role="button" aria-label="${t("akım", "current")} ${g[k] || "?"}"` : ""} class="lbl ${e.f ? "f" : ""} ${sel == k ? "sel" : ""}"><rect x="${mx - 17}" y="${my - 15}" width="34" height="30"/><text x="${mx}" y="${my + 6}" text-anchor="middle">${g[k] || "?"}</text></g>`; }).join("") +
        bal.map((b, i) => { const x = X(i), y = Y(i); return (b ? `<path class="ln" d="M${x + 8} ${y - 8}L${x + 27} ${y - 27}"/>${b > 0 ? head(x + 30, y - 30, -45) : head(x + 11, y - 11, 135)}<text class="ex" x="${x + 33}" y="${y - 33}">${Math.abs(b)}</text>` : "") + `<circle class="nd ${st[i]}" cx="${x}" cy="${y}" r="10"/>`; }).join("");
      all(h, "[data-e]").forEach(b => { b.onclick = () => { sel = +b.dataset.e; paint(); }; b.onkeydown = e => { if (e.key == " ") { e.preventDefault(); b.onclick(); } }; }); ready(E.every((e, k) => g[k])); return st;
    };
    const put = v => { if (sel < 0) return; g[sel] = v; if (v) { const k = E.findIndex((e, k) => e.f && !g[k]); if (k >= 0) sel = k; } paint(); };
    all(h, "[data-n]").forEach(b => b.onclick = () => put(+b.dataset.n)); h.onkeydown = e => { if (/^[1-9]$/.test(e.key)) put(+e.key); else if (e.key == "Backspace") put(0); }; paint();
    return { check() { const i = paint().indexOf("bad"); return i < 0 && E.every((e, k) => g[k] == e.v) || t("Kesik çizgili düğümde giren akım, çıkana eşit değil.", "At the dashed node, current in does not equal current out."); }, solve() { E.forEach((e, k) => g[k] = e.v); sel = -1; paint(); } };
  }
});

// ---------- 5. Direnç kutusu / resistor box ----------
Game("kutu", "el", ["Direnç kutusu", "Resistor box"], ["Elindeki dirençleri seri ya da paralel bağla, istenen değeri elde et.", "Join your resistors in series or parallel until you get the value you need."],
["İki dirence dokun, sonra **seri** ya da **paralel** de. Seri: toplanır. Paralel: çarpımı bölü toplamı, sonuç her ikisinden de **küçük**. Çıkan parça yeni bir direnç gibi kullanılır.", "Tap two resistors, then choose **series** or **parallel**. Series adds. Parallel is product over sum, always **smaller** than either. The result acts as a new resistor."],
["Depoda istenen değer kalmayınca gerçekten yapılır. Paralel bağlamanın bir faydası daha var: ısı iki parçaya bölünür.", "People really do this when the right value is out of stock. Parallel has another benefit: the heat is shared by two parts."], {
  make(r, lv) {
    const V = [2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 60], k = 3 + lv;
    for (;;) {
      const st = Array.from({ length: k }, () => pk(r, V)); let a = st.map(v => [v, "" + v]), s = 0, p = 0, bad = 0; const steps = [];
      while (a.length > 1) { a = sh(r, a); const [x, y] = a, par = r() < .55; let v; if (par) { v = x[0] * y[0] / (x[0] + y[0]); if (v % 1) { bad = 1; break; } p++; } else { v = x[0] + y[0]; s++; } steps.push([x[0], y[0], par]); a = [[v, `(${x[1]} ${par ? "∥" : "+"} ${y[1]})`], ...a.slice(2)]; }
      if (bad || !s || !p) continue; const g = a[0][0]; if (g > 99 || st.includes(g)) continue; let easy = 0; st.forEach((x, i) => st.forEach((y, j) => { if (i < j && (x + y == g || x * y / (x + y) == g)) easy = 1; })); if (easy) continue;
      return { st: lv > 1 ? sh(r, [...st, pk(r, V)]) : st, g, ex: a[0][1].slice(1, -1), steps };
    }
  },
  ui({ st, g, ex, steps }, h, { t, ready }) {
    let a = st.map(v => [v, ""]), sel = [], his = [];
    h.innerHTML = `<div class="kgo"><span>${t("Gereken", "Needed")}</span><b>${g} kΩ</b></div><div class="kb"></div><div class="row2 kop"><button class="chip" data-o="s">${t("Seri bağla", "Series")}</button><button class="chip" data-o="p">${t("Paralel bağla", "Parallel")}</button><button class="chip" data-o="u">${t("Geri al", "Undo")}</button></div>`;
    const fm = v => v % 1 ? nf(v, 2, t) : v, paint = () => { one(h, ".kb").innerHTML = a.map(([v, x], i) => `<button class="rs ${sel.includes(i) ? "on" : ""} ${Math.abs(v - g) < 1e-6 ? "ok" : ""}" data-i="${i}" aria-pressed="${sel.includes(i)}"><svg viewBox="0 0 64 20" aria-hidden="true"><path d="M0 10H10L14 3L22 17L30 3L38 17L46 3L52 10H64"/></svg><b>${fm(v)} kΩ</b><small>${x || "&nbsp;"}</small></button>`).join(""); all(h, ".rs").forEach(b => b.onclick = () => { const i = +b.dataset.i; sel = sel.includes(i) ? sel.filter(x => x != i) : [...sel, i].slice(-2); paint(); }); all(h, "[data-o]").forEach(b => b.disabled = b.dataset.o == "u" ? !his.length : sel.length < 2); ready(his.length > 0); };
    const join = o => { const [i, j] = sel, x = a[i], y = a[j]; his.push(a); a = [[o == "s" ? x[0] + y[0] : x[0] * y[0] / (x[0] + y[0]), `${fm(x[0])} ${o == "s" ? "+" : "∥"} ${fm(y[0])}`], ...a.filter((_, k) => k != i && k != j)]; sel = []; paint(); };
    all(h, "[data-o]").forEach(b => b.onclick = () => { if (b.dataset.o == "u") { a = his.pop(); sel = []; paint(); } else join(b.dataset.o); }); paint();
    return { check: () => a.some(([v]) => Math.abs(v - g) < 1e-6) || t(`Henüz ${g} kΩ yok. Büyükse paralel küçültür, küçükse seri büyütür. Geri alıp başka sıra dene.`, `No ${g} kΩ yet. Parallel makes it smaller, series makes it bigger. Undo and try another order.`), solve() { a = st.map(v => [v, ""]); his = []; steps.forEach(([x, y, p]) => { const i = a.findIndex(z => z[0] == x), j = a.findIndex((z, k) => k != i && z[0] == y); sel = [i, j]; join(p ? "p" : "s"); }); const k = a.findIndex(z => z[0] == g); a[k] = [g, ex]; paint(); } };
  }
});

// ---------- 6. Güç hattı / power rails ----------
const LOADS = [[["Raspberry Pi", "Raspberry Pi"], 12, 24, 0], [["Lidar", "Lidar"], 4, 6, 0], [["USB kamera", "USB camera"], 3, 5, 0], [["Ekran", "Display"], 3, 6, 0], [["Kontrol kartı", "Control board"], 2, 4, 0], [["Servo", "Servo"], 5, 12, 1], [["Röle kartı", "Relay board"], 2, 4, 1], [["Fan", "Fan"], 2, 4, 1], [["Telsiz", "Radio"], 3, 8, 1], [["LED şerit", "LED strip"], 6, 15, 1], [["GNSS alıcısı", "GNSS receiver"], 1, 1, 2], [["IMU kartı", "IMU board"], 1, 1, 2], [["Yük hücresi", "Load cell"], 1, 2, 2], [["Mikrofon", "Microphone"], 1, 2, 2]];
Game("ray", "el", ["Güç hatları", "Power rails"], ["Yükleri 5 V hatlarına dağıt. Hiçbir hat sınırını aşmasın.", "Spread the loads over the 5 V rails. No rail may exceed its limit."],
["Bir yüke dokun, sonra hattına dokun. Regülatör en çok **%80** yüklenir: 3 A'lik olan 2,4 A taşır. **Gürültülü** yük (motor, röle, telsiz) ile **hassas** yük (GNSS, IMU) aynı hatta olamaz.", "Tap a load, then its rail. Load a regulator to **80 %** at most: a 3 A part carries 2.4 A. A **noisy** load (motor, relay, radio) and a **sensitive** one (GNSS, IMU) cannot share a rail."],
["Araçta gerçek dağıtım böyle çizilir. %80 payı ısı ve kalkış akımı içindir; ayrı hat, motorun gürültüsünü sensörden uzak tutar.", "Real vehicles are planned this way. The 20 % margin covers heat and inrush; a separate rail keeps motor noise away from sensors."], {
  make(r, lv) {
    const k = [2, 3, 3][lv], per = [[2, 3], [2, 3], [3, 4]][lv];
    for (;;) {
      const pool = sh(r, LOADS), L = [], cap = [], tot = []; const take = kd => { const i = pool.findIndex(x => kd.includes(x[3])); return i < 0 ? null : pool.splice(i, 1)[0]; }; let bad = 0;
      for (let j = 0; j < k && !bad; j++) { const m = ri(r, ...per), kind = lv ? [1, 2, 0][j] : 0; let s = 0; for (let i = 0; i < m; i++) { const x = take(i || !kind ? [0, ...(kind == 2 && lv ? [2] : kind == 1 || j == 2 ? [1] : lv ? [] : [1, 2])] : [kind]); if (!x) { bad = 1; break; } const a = ri(r, x[1], x[2]); s += a; L.push({ n: x[0], a, k: lv ? x[3] : 0, j }); } tot.push(s); cap.push(Math.ceil(s / .8 / 5 - 1e-9) * 5); }
      if (bad || cap.some(c => c > 60)) continue; const lim = cap.map(c => c * .8), n = L.length; let cnt = 0; const go = (i, u, nz, se) => { if (cnt > 40) return; if (i == n) { cnt++; return; } for (let j = 0; j < k; j++) { const x = L[i]; if (u[j] + x.a > lim[j] + 1e-9 || x.k == 1 && se >> j & 1 || x.k == 2 && nz >> j & 1) continue; u[j] += x.a; go(i + 1, u, x.k == 1 ? nz | 1 << j : nz, x.k == 2 ? se | 1 << j : se); u[j] -= x.a; } }; go(0, Array(k).fill(0), 0, 0);
      if (cnt < 1 || cnt > [4, 8, 3][lv]) continue; return { L: sh(r, L), cap, lim, lv };
    }
  },
  ui({ L, cap, lim, lv }, h, { t, tx, ready }) {
    const at = L.map(() => -1); let sel = -1; const K = [["", ""], ["gürültülü", "noisy"], ["hassas", "sensitive"]], A = a => nf(a / 10, 1, t) + " A";
    const paint = () => {
      const chip = i => `<button class="chip lod k${L[i].k} ${sel == i ? "on" : ""}" data-l="${i}" aria-pressed="${sel == i}"><b>${tx(L[i].n)}</b><span>${A(L[i].a)}${L[i].k ? ", " + tx(K[L[i].k]) : ""}</span></button>`;
      h.innerHTML = `<div class="tray">${L.map((_, i) => at[i] < 0 ? chip(i) : "").join("") || `<span class="dim">${t("Hepsi yerleşti.", "All placed.")}</span>`}</div>${cap.map((c, j) => { const u = L.reduce((a, x, i) => a + (at[i] == j ? x.a : 0), 0); return `<div class="rail ${u > lim[j] + 1e-9 ? "over" : ""} ${sel >= 0 ? "can" : ""}" data-j="${j}" role="button" tabindex="0" aria-label="${t("hat", "rail")} ${j + 1}"><div class="rh"><b>${t("Hat", "Rail")} ${j + 1}: ${A(c)}</b><span>${A(u)} / ${nf(lim[j] / 10, 2, t).replace(/0$/, "")} A</span></div><div class="rb1"><i style="width:${Math.min(100, u / lim[j] * 100)}%"></i></div><div class="rl">${L.map((_, i) => at[i] == j ? chip(i) : "").join("")}</div></div>`; }).join("")}`;
      all(h, "[data-l]").forEach(b => b.onclick = e => { e.stopPropagation(); const i = +b.dataset.l; if (at[i] >= 0 && sel < 0) { at[i] = -1; sel = i; } else sel = sel == i ? -1 : i; paint(); });
      all(h, "[data-j]").forEach(b => { b.onclick = () => { if (sel < 0) return; at[sel] = +b.dataset.j; sel = -1; paint(); }; b.onkeydown = e => { if (e.target == b && (e.key == " " || e.key == "Enter")) { e.preventDefault(); e.stopPropagation(); b.onclick(); } }; }); ready(!at.includes(-1));
    }; paint();
    return { check() { for (let j = 0; j < cap.length; j++) { const m = L.filter((_, i) => at[i] == j), u = m.reduce((a, x) => a + x.a, 0); if (u > lim[j] + 1e-9) return t(`Hat ${j + 1} aşıldı: ${A(u)} çekiyor, sınırı ${nf(lim[j] / 10, 2, t)} A.`, `Rail ${j + 1} is over: it draws ${A(u)}, limit ${nf(lim[j] / 10, 2, t)} A.`); if (m.some(x => x.k == 1) && m.some(x => x.k == 2)) return t(`Hat ${j + 1}: ${tx(m.find(x => x.k == 1).n)} gürültü yapar, ${tx(m.find(x => x.k == 2).n)} bozulur.`, `Rail ${j + 1}: ${tx(m.find(x => x.k == 1).n)} makes noise and ${tx(m.find(x => x.k == 2).n)} suffers.`); } return true; }, solve() { L.forEach((x, i) => at[i] = x.j); sel = -1; paint(); } };
  }
});

// ---------- 7. Pin planı / pin plan ----------
Game("pin", "g", ["Pin planı", "Pin plan"], ["Her işe bir pin ver. Pinin yapabildiklerine bak, iki iş aynı pine giremez.", "Give every job a pin. Check what each pin can do; two jobs cannot share one."],
["Bir işe dokun, sonra tablodan pin seç. TX ve RX **aynı** UART'ta, SDA ve SCL **aynı** I2C'de olmalı. LED varsa her pine takılır, onu en sona bırak. Tek seçeneği olan işten başla.", "Tap a job, then pick a pin. TX and RX must be on the **same** UART, SDA and SCL on the **same** I2C. If there is an LED, it fits any pin, so leave it for last. Start with the job that has only one option."],
["Kart çizmeden önce yapılan ilk iş budur; STM32'de CubeMX bunun aracıdır. Yanlış pin, kart basıldıktan sonra kabloyla düzeltilir.", "This is the first step before drawing a board; on STM32 the tool is CubeMX. A wrong pin gets fixed with a wire after the board is made."], {
  make(r, lv) {
    const JB = [["gt", ["GNSS TX", "GNSS TX"], "UART", "TX"], ["gr", ["GNSS RX", "GNSS RX"], "UART", "RX"], ["pw", ["İtici 1", "Thruster 1"], "PWM"], ["ad", ["Pil ölçümü", "Battery sense"], "ADC"], ["ld", ["Durum LED'i", "Status LED"], ""], ["sd", ["IMU SDA", "IMU SDA"], "I2C", "SDA"], ["sc", ["IMU SCL", "IMU SCL"], "I2C", "SCL"], ["p2", ["İtici 2", "Thruster 2"], "PWM"], ["tt", ["Telsiz TX", "Radio TX"], "UART", "TX"], ["tr", ["Telsiz RX", "Radio RX"], "UART", "RX"], ["ex", ["Acil stop", "E-stop"], "EXTI"]], jb = JB.filter(j => [["gt", "gr", "pw", "ad", "ld"], ["gt", "gr", "pw", "ad", "sd", "sc", "p2"], ["gt", "gr", "pw", "ad", "sd", "sc", "p2", "tt", "tr", "ex"]][lv].includes(j[0])), np = jb.length + 2;
    for (;;) {
      const u = sh(r, [1, 2, 3]), i2 = ri(r, 1, 2), full = j => j[2] == "UART" ? `UART${j[0][0] == "g" ? u[0] : u[1]}_${j[3]}` : j[2] == "I2C" ? `I2C${i2}_${j[3]}` : j[2]; const pins = [], dec = ["UART1_TX", "UART1_RX", "UART2_TX", "UART2_RX", "UART3_TX", "I2C1_SDA", "I2C1_SCL", "I2C2_SDA", "I2C2_SCL", "PWM", "PWM", "ADC", "ADC", "EXTI", "PWM"];
      const own = sh(r, [...jb.map(j => [j[0], full(j)]), ["", ""], ["", ""]]); own.forEach(([id, f]) => { const s = new Set(f ? [f] : []); const k = ri(r, 1, lv ? 2 : 1) + (f ? 0 : 1); while (s.size < k + (f ? 1 : 0)) s.add(pk(r, dec)); pins.push({ f: sh(r, [...s]), id }); }); const nm = sh(r, ["PA0", "PA1", "PA2", "PA3", "PA6", "PA7", "PA9", "PA10", "PB0", "PB1", "PB6", "PB7", "PB10", "PB11"]).slice(0, np).sort((a, b) => a[1] == b[1] ? a.slice(2) - b.slice(2) : a < b ? -1 : 1); pins.forEach((p, i) => p.n = nm[i]);
      const lim = [9, 4, 8][lv], count = () => { let cnt = 0, stp = 0; const cand = j => pins.filter(p => !j[2] || p.f.some(f => f.startsWith(j[2]) && (!j[3] || f.endsWith(j[3])))).length, ord = [...jb].sort((a, b) => cand(a) - cand(b)), go = (i, us, g) => { if (cnt > lim) return; if (++stp > 3000) { cnt = 99; return; } if (i == ord.length) { cnt++; return; } const j = ord[i], gk = j[2] + (j[3] ? j[0][0] : ""); pins.forEach((p, q) => { if (us >> q & 1) return; if (!j[2]) return go(i + 1, us | 1 << q, g); for (const f of p.f) { if (!f.startsWith(j[2]) || j[3] && !f.endsWith(j[3])) continue; const nr = f.match(/^(?:UART|I2C)(\d)/)?.[1]; if (nr) { if (g[gk] && g[gk] != nr) continue; if (j[2] == "UART" && Object.entries(g).some(([k, v]) => k != gk && k.startsWith("UART") && v == nr)) continue; } go(i + 1, us | 1 << q, nr ? { ...g, [gk]: nr } : g); } }); }; go(0, 0, {}); return cnt; };
      // çok çözüm varsa şaşırtmacaları birer birer kaldır / drop decoys until the plan is tight
      let c = count(), g = 40; while (c > lim && g--) { const q = pk(r, pins.filter(p => p.f.length > (p.id ? 1 : 0))); if (!q) break; const own = q.id ? full(jb.find(j => j[0] == q.id)) : "", x = pk(r, q.f.filter(f => f != own || q.f.length == 1 && !q.id)); q.f = q.f.filter(f => f != x); c = count(); }
      if (c < 1 || c > lim || pins.reduce((a, p) => a + p.f.length, 0) < jb.length + 2 + lv) continue; return { jb, pins };
    }
  },
  ui({ jb, pins }, h, { t, tx, ready }) {
    const at = {}; let sel = jb[0][0]; const J = Object.fromEntries(jb.map(j => [j[0], j])), need = j => j[2] ? j[2] + (j[3] ? "_" + j[3] : "") : "GPIO", fits = (j, f) => !j[2] || f.startsWith(j[2]) && (!j[3] || f.endsWith(j[3]));
    const paint = () => {
      h.innerHTML = `<div class="tray">${jb.map(j => `<button class="chip lod ${sel == j[0] ? "on" : ""} ${at[j[0]] != null ? "dn" : ""}" data-l="${j[0]}" aria-pressed="${sel == j[0]}"><b>${tx(j[1])}</b><span>${at[j[0]] != null ? pins[at[j[0]]].n : need(j)}</span></button>`).join("")}</div><div class="pins">${pins.map((p, q) => { const k = Object.keys(at).find(x => at[x] == q); return `<button data-p="${q}" class="${k ? "tk" : ""}"><b>${p.n}</b><span>${p.f.length ? "" : "<i>GPIO</i>"}${p.f.map(f => `<i class="${sel && fits(J[sel], f) && J[sel][2] ? "hi" : ""}">${f}</i>`).join("")}</span><em>${k ? tx(J[k][1]) : ""}</em></button>`; }).join("")}</div>`;
      all(h, "[data-l]").forEach(b => b.onclick = () => { sel = b.dataset.l; paint(); }); all(h, "[data-p]").forEach(b => b.onclick = () => { const q = +b.dataset.p, k = Object.keys(at).find(x => at[x] == q); if (k) { delete at[k]; if (k == sel) return paint(); if (!sel) { sel = k; return paint(); } } if (!sel) return paint(); at[sel] = q; sel = jb.find(j => at[j[0]] == null)?.[0] || ""; paint(); }); ready(jb.every(j => at[j[0]] != null));
    }; paint();
    const num = (id, ty) => { const j = J[id]; return pins[at[id]].f.filter(f => fits(j, f)).map(f => f.match(/^(?:UART|I2C)(\d)/)?.[1]); };
    return { check() {
      for (const j of jb) if (!(!j[2] || pins[at[j[0]]].f.some(f => fits(j, f)))) return t(`${pins[at[j[0]]].n} pini ${need(j)} yapamaz. ${tx(j[1])} başka pin istiyor.`, `${pins[at[j[0]]].n} cannot do ${need(j)}. ${tx(j[1])} needs another pin.`);
      const pr = [["gt", "gr", "GNSS", "UART"], ["tt", "tr", t("Telsiz", "Radio"), "UART"], ["sd", "sc", "IMU", "I2C"]].filter(x => J[x[0]]), set = {}; for (const [a, b, n, y] of pr) { const c = num(a).filter(x => num(b).includes(x)); if (!c.length) return t(`${n} hatları farklı ${y}'lerde. İkisi aynı ${y} numarasında olmalı.`, `The ${n} lines sit on different ${y}s. Both need the same ${y} number.`); set[a] = c; }
      return !(set.gt && set.tt && set.gt.length == 1 && set.gt + "" == set.tt + "") || t("GNSS ile telsiz aynı UART'ı paylaşıyor. Her birine ayrı UART ver.", "GNSS and radio share one UART. Give each its own."); }, solve() { Object.keys(at).forEach(k => delete at[k]); pins.forEach((p, q) => { if (p.id) at[p.id] = q; }); sel = ""; paint(); } };
  }
});

// ---------- 8. Dalgayı çöz / read the waveform ----------
Game("dalga", "g", ["Dalgayı çöz", "Read the waveform"], ["Mantık analizöründe bir sinyal yakaladın. Hangi bayt geçti?", "You caught a signal on the logic analyser. Which byte went by?"],
["UART boşta 1'dir. Hat 0'a inince **başlangıç** biti gelir, ardından 8 veri biti. **İlk gelen bit D0'dır**, yani en sağdaki. I2C'de tersi: önce en soldaki bit gelir ve saat yüksekken okunur.", "An idle UART line is 1. It drops to 0 for the **start** bit, then 8 data bits follow. **The first bit is D0**, the rightmost one. I2C is the reverse: leftmost first, read while the clock is high."],
["Haberleşme çalışmayınca yapılacak ilk iş hatta bakmaktır. Dalgayı bir kez elle çözen, analizörün gösterdiğine körü körüne inanmaz.", "When communication fails, first look at the line. Once you decode a wave by hand, you stop trusting the analyser blindly."], {
  make(r, lv) { if (lv < 2) { const w = pk(r, lv ? ["OK", "GO", "UP", "ON", "NO", "PI", "HZ", "42", "7A", "TX", "CM", "KM"] : [..."ABCDEFGHJKLMNPRSTUVYZ2345679"]); return { m: "u", w, lv }; } return { m: "i", a: ri(r, 8, 119), rw: ri(r, 0, 1), ak: r() < .75 ? 0 : 1, lv }; },
  ui(P, h, { t, ready }) {
    const B = P.m == "u" ? [...P.w].map(c => c.charCodeAt(0)) : [P.a], n = P.m == "u" ? 8 : 7, v = B.map(() => 0), tc = B.map(() => false); let rw = -1, ak = -1; const bw = P.m == "u" ? (P.lv ? 15 : 30) : 34, hi = 14, lo = 62;
    const wave = (bits, y, w) => { let d = "", l = null; bits.forEach((b, i) => { const q = y + (b ? hi : lo); d += (l == null ? `M${8 + i * w} ${q}` : l != b ? `V${q}` : "") + `H${8 + (i + 1) * w}`; l = b; }); return d; };
    let svg, W;
    if (P.m == "u") { const f = [1, ...B.flatMap(x => [0, ...Array.from({ length: 8 }, (_, i) => x >> i & 1), 1]), 1]; W = f.length * bw + 16; svg = `<svg class="wv2" viewBox="0 0 ${W} 100" role="img" aria-label="UART">${rep(f.length + 1, i => `<path class="gr" d="M${8 + i * bw} 8V72"/>`)}<path class="sg" d="${wave(f, 0, bw)}"/>${P.lv ? rep(f.length / 2 | 0, i => `<text x="${8 + (i * 2 + 1) * bw}" y="90" text-anchor="middle">${i * 2 + 1}</text>`) : f.map((_, i) => `<text x="${8 + (i + .5) * bw}" y="90" text-anchor="middle">${i == 0 || i == 10 || i == 11 ? "" : i == 1 ? "S" : i == 10 ? "P" : "D" + (i - 2)}</text>`).join("")}</svg><p class="dim gl">${P.lv ? t("Çizgiler arası bir bit süresi. Boş hat, başlangıç, 8 veri, bitiş; hemen ardından ikinci bayt.", "One bit time between lines. Idle, start, 8 data, stop, then the second byte at once.") : t("S başlangıç biti. Çizgi yukarıdaysa 1, aşağıdaysa 0.", "S is the start bit. High is 1, low is 0.")}</p>`; }
    else { const b = [...Array.from({ length: 7 }, (_, i) => P.a >> 6 - i & 1), P.rw, P.ak]; W = 9 * bw + 50; let s = `M8 ${hi}H20V${lo}`, c = `M8 ${hi + 70}H28V${lo + 70}`; b.forEach((x, i) => { const x0 = 30 + i * bw; s += `H${x0}V${x ? hi : lo}H${x0 + bw - 1}`; c += `H${x0 + 9}V${hi + 70}H${x0 + 24}V${lo + 70}`; }); svg = `<svg class="wv2" viewBox="0 0 ${W} 160" role="img" aria-label="I2C">${b.map((_, i) => `<path class="gr" d="M${30 + i * bw + 16.5} 8V136"/><text x="${30 + i * bw + 16.5}" y="154" text-anchor="middle">${i + 1}</text>`).join("")}<path class="sg" d="${s}"/><path class="sg b" d="${c}"/><text x="${W - 4}" y="${hi + 10}" text-anchor="end">SDA</text><text x="${W - 4}" y="${hi + 80}" text-anchor="end">SCL</text></svg><p class="dim gl">${t("Kesik çizgide oku. 7 bit adres, sonra oku/yaz biti (1 oku, 0 yaz), sonra ACK (0 var, 1 yok).", "Read at the dashed lines. 7 address bits, then read/write (1 read, 0 write), then ACK (0 yes, 1 no).")}</p>`; }
    const paint = () => { one(h, ".dv").innerHTML = B.map((_, k) => `<div class="dby"><p class="mono"><b>0x${v[k].toString(16).toUpperCase().padStart(2, "0")}</b>${P.m == "u" && v[k] > 32 && v[k] < 127 ? ` = “${String.fromCharCode(v[k]).replace("<", "&lt;")}”` : ""}</p><div class="bits" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${rep(n, i => { const b = n - 1 - i; return `<button data-b="${k}:${b}" aria-pressed="${!!(v[k] >> b & 1)}" aria-label="${P.m == "u" ? "D" : "A"}${b}"><b>${v[k] >> b & 1}</b><small>${P.m == "u" ? "D" : "A"}${b}</small></button>`; })}</div></div>`).join("") + (P.m == "i" ? `<div class="row2 kop">${[["r", 1, t("Okuma", "Read"), rw], ["r", 0, t("Yazma", "Write"), rw], ["a", 0, t("ACK var", "ACK"), ak], ["a", 1, t("ACK yok", "No ACK"), ak]].map(([g, x, l, c]) => `<button class="chip ${c == x ? "on" : ""}" data-g="${g}${x}" aria-pressed="${c == x}">${l}</button>`).join("")}</div>` : "");
      all(h, "[data-b]").forEach(b => b.onclick = () => { const [k, i] = b.dataset.b.split(":").map(Number); v[k] ^= 1 << i; tc[k] = true; paint(); }); all(h, "[data-g]").forEach(b => b.onclick = () => { b.dataset.g[0] == "r" ? rw = +b.dataset.g[1] : ak = +b.dataset.g[1]; paint(); }); ready(tc.every(Boolean) && (P.m == "u" || rw >= 0 && ak >= 0)); };
    h.innerHTML = `<div class="scroll">${svg}</div><div class="dv"></div>`; one(h, "svg").style.minWidth = Math.min(W, P.lv == 1 ? 480 : 320) + "px"; paint(); const rv = x => { let o = 0; for (let i = 0; i < n; i++) if (x >> i & 1) o |= 1 << n - 1 - i; return o; };
    return { check() { const k = B.findIndex((x, i) => x != v[i]); if (k >= 0) return rv(v[k]) == B[k] ? t("Bitler doğru, sıra ters. " + (P.m == "u" ? "UART'ta ilk gelen bit en sağa yazılır." : "I2C'de ilk gelen bit en sola yazılır."), "Right bits, reversed order. " + (P.m == "u" ? "On UART the first bit goes on the far right." : "On I2C the first bit goes on the far left.")) : t(`${B.length > 1 ? k + 1 + ". baytta " : ""}${[...Array(n).keys()].filter(i => (B[k] ^ v[k]) >> i & 1).length} bit yanlış. Her aralığın ortasına bak.`, `${B.length > 1 ? "In byte " + (k + 1) + ", " : ""}${[...Array(n).keys()].filter(i => (B[k] ^ v[k]) >> i & 1).length} bits are wrong. Look at the middle of each slot.`); if (P.m == "u") return true; return rw != P.rw ? t("Adres doğru. 8. bite yeniden bak: 1 okuma, 0 yazma.", "Address is right. Look at bit 8 again: 1 is read, 0 is write.") : ak == P.ak || t("9. saatte hat aşağıdaysa cihaz “buradayım” demiştir.", "On clock 9, a low line means the device said “I am here”."); }, solve() { B.forEach((x, i) => { v[i] = x; tc[i] = true; }); rw = P.rw; ak = P.ak; paint(); } };
  }
});

// ---------- 9. Bit kasası / bit safe ----------
Game("bit", "g", ["Bit kasası", "Bit safe"], ["Kasanın LED'lerini istenen hâle getir. Her komut bir kez kullanılır.", "Bring the safe's LEDs to the target pattern. Each command can be used once."],
["Komuta dokununca `x` hemen değişir. `|` yakar, `& ~` söndürür, `^` ters çevirir, `<<` ve `>>` hepsini kaydırır; dışarı taşan bit kaybolur. Sıra önemli.", "Tap a command and `x` changes at once. `|` sets, `& ~` clears, `^` flips, `<<` and `>>` shift everything; bits pushed out are lost. Order matters."],
["Register'a yazarken tam bu işlemleri kullanırsın. Sırayı karıştırınca neden yanlış pinin yandığını artık biliyorsun.", "These are the exact operations you use on registers. Now you know why the wrong pin lights up when the order is mixed."], {
  make(r, lv) {
    const N = 2 + lv; for (;;) {
      const b = () => ri(r, 0, 7), T = [() => { const k = b(); return [`x |= 1 << ${k};`, v => v | 1 << k]; }, () => { const k = b(); return [`x &= ~(1 << ${k});`, v => v & ~(1 << k)]; }, () => { const k = b(); return [`x ^= 1 << ${k};`, v => v ^ 1 << k]; }, () => ["x <<= 1;", v => v << 1 & 255], () => ["x >>= 1;", v => v >> 1], () => ["x <<= 2;", v => v << 2 & 255], () => ["x >>= 2;", v => v >> 2], () => ["x ^= 0x0F;", v => v ^ 15], () => ["x |= 0xC0;", v => v | 192], () => ["x &= 0x3C;", v => v & 60], () => ["x = ~x;", v => ~v & 255], () => ["x &= 0xF0;", v => v & 240]];
      const ops = sh(r, T).slice(0, 4 + (lv > 0)).map(f => f()), s = ri(r, 1, 254), seq = sh(r, ops.map((_, i) => i)).slice(0, N), g = seq.reduce((v, i) => ops[i][1](v), s); let mn = 99, cnt = 0; const go = (v, us, d) => { if (v == g && d) { if (d < mn) { mn = d; cnt = 0; } if (d == mn) cnt++; return; } if (d == N) return; ops.forEach((o, i) => { if (!(us >> i & 1)) go(o[1](v), us | 1 << i, d + 1); }); }; if (g == s) continue; go(s, 0, 0); if (mn != N || cnt > 2 || !g) continue; return { s, g, ops, seq, N };
    }
  },
  ui({ s, g, ops, seq, N }, h, { t, esc, ready }) {
    let us = []; const val = () => us.reduce((v, i) => ops[i][1](v), s), hx = v => "0x" + v.toString(16).toUpperCase().padStart(2, "0"), row = (v, l, d) => `<div class="ledr"><b class="mono">${l} ${hx(v)}</b><div>${rep(8, i => { const b = v >> 7 - i & 1; return `<i class="${b ? "on" : ""} ${d != null && (d >> 7 - i & 1) != b ? "df" : ""}">${b}</i>`; })}</div></div>`;
    const paint = () => { const v = val(); h.innerHTML = row(g, t("hedef", "target")) + row(v, "x", g) + `<p class="dim gl">${t(`${N} komutla açılıyor. Kullandığın: ${us.length}.`, `It opens with ${N} commands. You have used ${us.length}.`)}</p><div class="chips">${ops.map((o, i) => `<button class="chip m" data-o="${i}" ${us.includes(i) || us.length >= N ? "disabled" : ""}>${esc(o[0])}</button>`).join("")}</div><div class="slot bs1">${us.map(i => `<code>${esc(ops[i][0])}</code>`).join("") || `<span class="dim">${t("Komutların burada sıralanır.", "Your commands line up here.")}</span>`}</div><div class="row2"><button class="chip" data-u ${us.length ? "" : "disabled"}>${t("Son komutu geri al", "Undo last command")}</button></div>`; all(h, "[data-o]").forEach(b => b.onclick = () => { us.push(+b.dataset.o); paint(); }); one(h, "[data-u]").onclick = () => { us.pop(); paint(); }; ready(us.length > 0); }; paint();
    return { check() { const d = val() ^ g; return !d || t(`${[...Array(8).keys()].filter(i => d >> i & 1).length} LED farklı: bit ${[...Array(8).keys()].filter(i => d >> i & 1).join(", ")}.`, `${[...Array(8).keys()].filter(i => d >> i & 1).length} LEDs differ: bit ${[...Array(8).keys()].filter(i => d >> i & 1).join(", ")}.`); }, solve() { us = [...seq]; paint(); } };
  }
});

// ---------- 10. Görev çizelgesi / task timeline ----------
const sched = (T, L) => { const rem = T.map(() => 0), o = []; let pre = 0, late = 0; for (let k = 0; k < L; k++) { T.forEach((x, i) => { if (k >= x.o && (k - x.o) % x.p == 0) { if (rem[i]) late = 1; rem[i] += x.c; } }); let b = -1; T.forEach((x, i) => { if (rem[i] && (b < 0 || x.pr > T[b].pr)) b = i; }); if (k && o[k - 1] >= 0 && o[k - 1] != b && rem[o[k - 1]] && b >= 0) pre++; o.push(b); if (b >= 0) rem[b]--; } return { o, pre, late }; };
Game("rtos", "al", ["Görev çizelgesi", "Task timeline"], ["Tek işlemci, birkaç görev. Her zaman biriminde hangisi çalışır? Boya.", "One processor, several tasks. Which one runs in each time slot? Paint it."],
["Üçgen, görevin **uyandığı** an. Hazır olanlar içinde **önceliği en büyük** olan çalışır. Daha önemlisi uyanırsa çalışan görev yarıda kesilir, sonra kaldığı yerden sürer. Kimse hazır değilse **boş**.", "A triangle marks when a task **wakes**. Among ready tasks the one with the **highest priority** runs. If a more important one wakes, the running task is cut short and resumes later. If none is ready, it is **idle**."],
["FreeRTOS'un zamanlayıcısı her tick'te bunu yapar. Bir görevin neden geç kaldığını bulmanın en iyi yolu bu çizelgeyi kâğıda çizmektir.", "The FreeRTOS scheduler does this on every tick. Drawing this chart on paper is the best way to find out why a task is late."], {
  make(r, lv) {
    const L = 12, n = 2 + lv, NM = sh(r, [["Motor", "Motor"], ["Sensör", "Sensor"], ["Ekran", "Display"], ["Kayıt", "Logger"], ["Telsiz", "Radio"]]);
    for (;;) { const pr = sh(r, [1, 2, 3, 4].slice(0, n)), T = pr.map((p, i) => ({ n: NM[i], pr: p, c: ri(r, 1, p == n ? 2 : 4), p: pk(r, p == n ? [4, 5, 6] : [6, 8, 12]), o: ri(r, 0, 3) })), s = sched(T, L); if (s.late || s.pre < 1 + (lv > 0) || new Set(s.o).size < n + (lv < 2) || T.some((x, i) => !s.o.includes(i))) continue; const idle = s.o.filter(x => x < 0).length; if (idle > 4) continue; return { T: T.sort((a, b) => b.pr - a.pr), L, o: sched(T, L).o }; }
  },
  ui({ T, L, o }, h, { t, tx, ready }) {
    const a = Array(L).fill(-2), R = [...T, null];
    h.innerHTML = `<div class="tl" style="--n:${L}"><span></span>${rep(L, k => `<small>${k + 1}</small>`)}${R.map((x, i) => `<span class="tn">${x ? `<b>${tx(x.n)}</b><small>${t("öncelik", "priority")} ${x.pr}, ${t("süre", "time")} ${x.c}</small>` : `<b>${t("Boş", "Idle")}</b>`}</span>${rep(L, k => `<button data-i="${i * L + k}" class="${x && k >= x.o && (k - x.o) % x.p == 0 ? "rl1" : ""}" aria-label="${x ? tx(x.n) : t("Boş", "Idle")} ${k + 1}"></button>`)}`).join("")}</div><p class="dim gl">${t("Parmağını sürükleyerek de boyayabilirsin.", "You can also drag to paint.")}</p>`;
    const bs = all(h, "[data-i]"), paint = () => { bs.forEach((b, j) => { const i = j / L | 0, k = j % L; b.classList.toggle("on", a[k] == (i == T.length ? -1 : i)); b.classList.remove("bad"); }); ready(!a.includes(-2)); };
    drag(one(h, ".tl"), j => { const i = j / L | 0; a[j % L] = i == T.length ? -1 : i; paint(); }); paint();
    return { check() { const k = a.findIndex((x, i) => x != o[i]); if (k < 0) return true; const w = o[k], m = a[k]; bs[(m < 0 ? T.length : m) * L + k].classList.add("bad"); return w < 0 ? t(`${k + 1}. birimde hazır görev yok: işi biten görev yeniden uyanana kadar bekler.`, `No task is ready in slot ${k + 1}: a finished task waits until it wakes again.`) : m < 0 ? t(`${k + 1}. birimde ${tx(T[w].n)} hazır bekliyor, boş geçemez.`, `In slot ${k + 1} ${tx(T[w].n)} is ready, so it cannot be idle.`) : T[w].pr > T[m].pr ? t(`${k + 1}. birimde ${tx(T[w].n)} hazır ve önceliği ${tx(T[m].n)} görevinden büyük.`, `In slot ${k + 1} ${tx(T[w].n)} is ready and outranks ${tx(T[m].n)}.`) : t(`${k + 1}. birimde ${tx(T[m].n)} hazır değil: ya henüz uyanmadı ya da işini bitirdi.`, `In slot ${k + 1} ${tx(T[m].n)} is not ready: it has not woken yet or has finished.`); }, solve() { o.forEach((x, k) => a[k] = x); paint(); } };
  }
});

// ---------- 11. Durum makinesi kur / build the state machine ----------
Game("fsm", "al", ["Makineyi kur", "Build the machine"], ["Kuralları oku, tabloyu doldur. Her hücre: bu durumdayken bu olay olursa nereye geçilir?", "Read the rules and fill the table. Each cell: in this state, on this event, where do we go?"],
["Hücreye dokundukça durum değişir. Başta her hücre **aynı kal** der. Kontrol edince makineni bir senaryoyla çalıştırırım ve ilk yanlış davranışı söylerim.", "Tap a cell to change it. At first every cell says **stay**. When you check, I run your machine through a story and tell you the first wrong move."],
["Boş bırakılan hücre, sahada karşına çıkacak hatadır. Tabloyu doldurmak seni “peki o sırada bu olursa?” diye sormaya zorlar.", "A cell you left out is a bug waiting in the field. Filling the table forces you to ask “and what if this happens then?”"], {
  make(r, lv) { const a = FSMS.filter(x => x.lv == lv); return { ...pk(r, a), lv }; },
  ui({ S, E, sol, rules }, h, { t, tx, md, ready }) {
    const a = sol.map((_, i) => E.map(() => i)); let moved = false;
    const paint = () => { h.innerHTML = `<ul class="rul">${rules.map(x => `<li>${md(tx(x))}</li>`).join("")}</ul><div class="scroll"><table class="fsm"><tr><th></th>${E.map(e => `<th>${tx(e)}</th>`).join("")}</tr>${S.map((s, i) => `<tr><th>${tx(s)}</th>${E.map((_, e) => `<td><button data-c="${i}:${e}" class="${a[i][e] == i ? "" : "ch"}">${a[i][e] == i ? t("aynı kal", "stay") : tx(S[a[i][e]])}</button></td>`).join("")}</tr>`).join("")}</table></div>`; all(h, "[data-c]").forEach(b => b.onclick = () => { const [i, e] = b.dataset.c.split(":").map(Number); a[i][e] = (a[i][e] + 1) % S.length; moved = true; const k = b.dataset.c; paint(); one(h, `[data-c="${k}"]`).focus({ preventScroll: true }); }); ready(moved); }; paint();
    return { check() { const Q = [[0, []]], V = new Set([0]); for (let q = 0; q < Q.length; q++) { const [s, p] = Q[q]; for (let e = 0; e < E.length; e++) { if (a[s][e] != sol[s][e]) { one(h, `[data-c="${s}:${e}"]`).classList.add("bad"); const st = [...p, e].map(x => tx(E[x])).join(", "); return t(`Denedim: ${st}. Makinen ${tx(S[a[s][e]])} durumuna geldi, kurala göre ${tx(S[sol[s][e]])} olmalıydı.`, `I tried: ${st}. Your machine ended in ${tx(S[a[s][e]])}, the rules say ${tx(S[sol[s][e]])}.`); } if (!V.has(sol[s][e])) { V.add(sol[s][e]); Q.push([sol[s][e], [...p, e]]); } } } return true; }, solve() { sol.forEach((r, i) => r.forEach((v, e) => a[i][e] = v)); paint(); } };
  }
});

// ---------- 12. Parça dedektifi / part detective ----------
Game("parca", "el", ["Parça dedektifi", "Part detective"], ["Dört parçadan yalnız biri işe uyuyor. Diğer üçünü eleyen satırı bul.", "Only one of four parts fits the job. Find the line that rules out each of the other three."],
["Her parçanın kısa datasheet'ini oku. Uymayan satıra dokun: parça elenir. Gerekçe de doğru olmalı, tahmin yetmez. Ayakta tek parça kalınca kontrol et.", "Read each part's short datasheet. Tap the line that fails: the part is out. The reason must be right too, guessing is not enough. Check when one part is left standing."],
["Mühendis parça seçerken en iyisini aramaz; sınırı aşanı eler, kalanlardan ucuzunu alır. Tasarım toplantısında sorulan da budur: “neden bunu seçmedin?”", "Engineers do not hunt for the best part; they rule out what breaks a limit and take the cheapest that remains. Design reviews ask the same: “why not that one?”"], {
  make(r, lv) { const x = pk(r, PARTS.filter(p => p.lv == lv)); return { ...x, ord: sh(r, x.c.map((_, i) => i)) }; },
  ui({ need, c, ord }, h, { t, tx, md, ready }) {
    const cut = c.map(() => -1), good = c.findIndex(p => !p.r.some(x => x[2]));
    const paint = () => { h.innerHTML = `<div class="need"><b>${t("İş", "The job")}</b><ul>${need.map(x => `<li>${md(tx(x))}</li>`).join("")}</ul></div><div class="ppl">${ord.map((i, k) => `<div class="ptc ${cut[i] >= 0 ? "cut" : ""}"><b>${"ABCD"[k]}. ${tx(c[i].n)}</b>${c[i].r.map((x, q) => `<button data-c="${i}:${q}" class="${cut[i] == q ? "on" : ""}" aria-pressed="${cut[i] == q}"><span>${md(tx(x[0]))}</span><em>${md(tx(x[1]))}</em></button>`).join("")}</div>`).join("")}</div>`; all(h, "[data-c]").forEach(b => b.onclick = () => { const [i, q] = b.dataset.c.split(":").map(Number); cut[i] = cut[i] == q ? -1 : q; const k = b.dataset.c; paint(); one(h, `[data-c="${k}"]`).focus({ preventScroll: true }); }); ready(cut.filter(x => x < 0).length == 1); }; paint();
    return { check() { const L = i => "ABCD"[ord.indexOf(i)]; if (cut[good] >= 0) return t(`${L(good)} parçasını eledin ama gösterdiğin satır işe engel değil. İşi bir daha oku.`, `You ruled out ${L(good)}, but that line is no obstacle. Read the job again.`); const b = cut.findIndex((q, i) => i != good && !c[i].r[q][2]); return b < 0 || t(`${L(b)} gerçekten uymuyor, ama nedeni seçtiğin satır değil.`, `${L(b)} is indeed wrong, but not because of that line.`); }, solve() { c.forEach((p, i) => cut[i] = i == good ? -1 : p.r.findIndex(x => x[2])); paint(); } };
  }
});

// ---------- 13. Sistemi bağla / wire the system ----------
Game("graf", "ot", ["Sistemi bağla", "Wire the system"], ["Kutuların arasından ne geçiyor? Her oka doğru etiketi koy.", "What flows between the boxes? Put the right label on every arrow."],
["Bir etikete dokun, sonra okun üstündeki boş kutuya. Dolu kutuya dokununca etiket geri gelir. Fazladan etiketler var, hepsi kullanılmaz.", "Tap a label, then the empty box on an arrow. Tapping a filled box takes it back. There are spare labels; not all are used."],
["Yeni bir projeye başlayan ekip önce bu çizimi yapar. Kod, okların üstündeki isimlere göre yazılır.", "A team starting a project draws this first. The code is written around the names on the arrows."], {
  make(r, lv) { const g = pk(r, GRAPHS.filter(x => x.lv == lv)); return { ...g, chips: sh(r, [...new Set(g.ar.map(a => a[2]))].concat(g.extra)) }; },
  ui({ bx, ar, chips, W, H, names }, h, { t, tx, ready }) {
    const at = ar.map(() => ""); let sel = ""; const B = Object.fromEntries(bx.map(b => [b[0], b])), nm = k => tx(names[k] || k);
    const geo = ([a, b, , ox = 0, oy = 0]) => { const p = B[a], q = B[b], hw = 58, hh = 21, cut = (p, q) => { const dx = q[2] - p[2], dy = q[3] - p[3], k = Math.min(hw / Math.abs(dx || 1e-6), hh / Math.abs(dy || 1e-6)); return [p[2] + dx * k, p[3] + dy * k]; }, s = cut(p, q), e = cut(q, p); return { s, e, m: [(s[0] + e[0]) / 2 + ox, (s[1] + e[1]) / 2 + oy], an: Math.atan2(e[1] - s[1], e[0] - s[0]) * 57.2958 }; };
    const paint = () => { h.innerHTML = `<svg class="grf" viewBox="0 0 ${W} ${H}">${ar.map(a => { const g = geo(a); return `<path class="ln" d="M${g.s}L${g.e}"/><path class="ah" d="M1 0L-9 -5.5V5.5Z" transform="translate(${g.e}) rotate(${g.an})"/>`; }).join("")}${bx.map(b => { const s = tx(b[1]).split("\n"); return `<g class="bx1"><rect x="${b[2] - 58}" y="${b[3] - 21}" width="116" height="42"/>${s.map((q, i) => `<text x="${b[2]}" y="${b[3] + 4.5 + (i - (s.length - 1) / 2) * 15}" text-anchor="middle">${q}</text>`).join("")}</g>`; }).join("")}${ar.map((a, k) => { const g = geo(a), l = at[k] ? nm(at[k]) : "?", w = Math.max(38, l.length * 6.9 + 16), x = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, g.m[0])); return `<g class="lbl ${at[k] ? "fil" : "f"}" data-a="${k}" tabindex="0" role="button" aria-label="${B[a[0]][1][0]} → ${B[a[1]][1][0]}: ${l}"><rect x="${x - w / 2}" y="${g.m[1] - 14}" width="${w}" height="28"/><text x="${x}" y="${g.m[1] + 4.5}" text-anchor="middle">${l}</text></g>`; }).join("")}</svg><div class="chips">${chips.map(k => `<button class="chip m ${sel == k ? "on" : ""}" data-k="${k}" aria-pressed="${sel == k}">${nm(k)}</button>`).join("")}</div>`;
      all(h, "[data-k]").forEach(b => b.onclick = () => { sel = sel == b.dataset.k ? "" : b.dataset.k; paint(); }); all(h, "[data-a]").forEach(b => { b.onclick = () => { const k = +b.dataset.a; if (at[k] && !sel) { sel = at[k]; at[k] = ""; } else if (sel) { at[k] = sel; sel = ""; } paint(); }; b.onkeydown = e => { if (e.key == " " || e.key == "Enter") { e.preventDefault(); e.stopPropagation(); b.onclick(); } }; }); ready(at.every(Boolean)); }; paint();
    return { check() { const bad = ar.findIndex((a, k) => at[k] != a[2]), n = ar.filter((a, k) => at[k] == a[2]).length; if (bad < 0) return true; one(h, `[data-a="${bad}"]`).classList.add("bad"); return t(`${ar.length} oktan ${n} tanesi doğru. İşaretli oka bak: ${tx(B[ar[bad][0]][1]).replace("\n", " ")} ne üretir?`, `${n} of ${ar.length} arrows are right. Look at the marked one: what does ${tx(B[ar[bad][0]][1]).replace("\n", " ")} produce?`); }, solve() { ar.forEach((a, k) => at[k] = a[2]); sel = ""; paint(); } };
  }
});
}
