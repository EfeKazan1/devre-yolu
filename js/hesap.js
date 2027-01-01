// Hesap, yalnız web sürümünde: e-posta ve şifreyle giriş, ilerleme her cihazda aynı.
// Firebase'e SDK'sız, düz istekle konuşur: küçük kalır, iPhone simgesinden açılınca da çalışır.
// Accounts for the web build: e-mail sign-in and synced progress over plain REST, no SDK.
"use strict";
window.DY_HESAP = A => {
  const F = window.DY_FB; if (!F?.key || !F?.pid) return null;
  const { t, esc, $, $$, I_, toast } = A, K = "devreyolu1h", ARA = 25e3;
  const U = { a: F.a || "https://identitytoolkit.googleapis.com/v1/accounts", t: F.t || "https://securetoken.googleapis.com/v1/token", f: F.f || "https://firestore.googleapis.com/v1" };
  // O = oturum { uid, em: e-posta, rt: yenileme anahtarı, ut: sunucudaki kaydın sürümü, at: son kayıt, k: bekleyen değişiklik var }
  let O = null, tok = null, is = null, zam = 0, sonCek = 0, sonJ = "", hata = "", deneme = 0; try { O = JSON.parse(localStorage.getItem(K)); } catch {}
  const var_ = () => !!O?.rt, yaz = () => { try { O ? localStorage.setItem(K, JSON.stringify(O)) : localStorage.removeItem(K); } catch {} };
  const sira = x => JSON.stringify(x, (_, v) => v && typeof v == "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v);
  const nDers = s => Object.keys(s.done || {}).length, dolu = s => nDers(s) + Object.keys(s.half || {}).length + Object.keys(s.days || {}).length > 0;

  // ---------- istekler / requests ----------
  const iste = async (u, o) => { let r, j = {}; try { r = await fetch(u, o); } catch { throw { ag: 1, kod: "AG" }; } try { j = await r.json(); } catch {} if (!r.ok) { const e = (Array.isArray(j) ? j[0] : j)?.error || {}; throw { st: r.status, kod: /^[A-Z_]{4,}/.exec(e.message || "")?.[0] || e.status || "HTTP_" + r.status }; } return j; };
  const kimlik = (yol, b) => iste(`${U.a}:${yol}?key=${F.key}`, { method: "POST", headers: { "Content-Type": "application/json", "X-Firebase-Locale": t("tr", "en") }, body: JSON.stringify(b) });
  const tokYap = (v, sn) => tok = { v, bit: Date.now() + (sn - 120) * 1e3 };
  const anahtar = async (o, zorla) => {
    if (!zorla && tok && tok.bit > Date.now()) return tok.v;
    try { const j = await iste(`${U.t}?key=${F.key}`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(o.rt) }); o.rt = j.refresh_token; if (o === O) yaz(); return tokYap(j.id_token, +j.expires_in).v; }
    catch (e) { if (e.ag || e.st >= 500 || e.st == 429) throw e; if (o === O) dustu(); throw { kod: "OTURUM" }; }
  };
  const KOK = `projects/${F.pid}/databases/(default)/documents`, ad = o => `${KOK}/ilerleme/${o.uid}`, doc = o => `${U.f}/${ad(o)}`;
  const al = async (o, v) => { let d; try { d = await iste(doc(o), { headers: { Authorization: "Bearer " + v } }); } catch (e) { if (e.st == 404) return null; throw e; } const s = await coz(d.fields?.kod?.stringValue || ""); if (!s) throw { kod: "OKUNAMADI" }; return { s, ut: d.updateTime }; };
  const kodla = s => window.CompressionStream ? A.pack(s) : Promise.resolve("DY0." + JSON.stringify(s));
  const coz = async c => { if (c.startsWith("DY0.")) try { return JSON.parse(c.slice(4)); } catch { return null; } return A.unpack(c); };
  const kat = (s, u) => ({ ...u, ...A.merge(s, u) }); // iki kaydı birleştir, hiçbir şey silinmez / merge, nothing is lost

  // ---------- eşitleme / sync ----------
  // Yazarken "sunucudaki hâlâ benim bildiğim sürümse yaz" denir; başka cihaz araya girdiyse önce onunki alınır, birleştirilir, yeniden yazılır.
  const tur = async cek => {
    const o = O; let yenile = 0;
    for (let n = 0; n < 6; n++) {
      const v = await anahtar(o); if (O !== o) return;
      let u = null;
      try {
        if (cek || !o.ut) {
          const d = await al(o, v); if (O !== o) return; sonCek = Date.now();
          if (d) { u = d.s; o.ut = d.ut; const s = A.get(), m = kat(s, u); if (sira(m) != sira(s)) A.put(m); }
          else if (o.ut) { o.ut = ""; await anahtar(o, 1); if (O !== o) return; } // kayıt silinmiş: hesap hâlâ var mı?
        }
        const s = A.get(), j = sira(s);
        if (j != (u ? sira(u) : sonJ) || !o.ut) {
          const kod = await kodla(s), d = await iste(`${U.f}/${KOK}:commit`, { method: "POST", keepalive: kod.length < 6e4, headers: { Authorization: "Bearer " + v, "Content-Type": "application/json" }, body: JSON.stringify({ writes: [{ update: { name: ad(o), fields: { kod: { stringValue: kod } } }, currentDocument: o.ut ? { updateTime: o.ut } : { exists: false } }] }) });
          if (O !== o) return; o.ut = d.writeResults[0].updateTime;
        }
        sonJ = j; o.k = sira(A.get()) == j ? 0 : 1; o.at = Date.now(); yaz(); return;
      } catch (e) {
        if (e.st == 401 && !yenile++) { await anahtar(o, 1); if (O !== o) return; continue; }
        if (e.st == 409 || e.st == 404 || e.st == 412 || e.kod == "FAILED_PRECONDITION") { cek = 1; continue; }
        throw e;
      }
    }
    throw { kod: "MESGUL" };
  };
  const esitle = cek => { if (!var_()) return Promise.resolve(); clearTimeout(zam); zam = 0;
    return is ||= (async () => { await 0; durum(); try { await tur(cek); hata = ""; deneme = 0; } catch (e) { if (e.kod != "OTURUM") hata = e.kod; } is = null; durum(); if (var_() && (hata || O.k)) planla(hata ? Math.min(6e5, 3e4 * 2 ** deneme++) : ARA); })(); };
  const planla = ms => { zam ||= setTimeout(() => { zam = 0; esitle(hata ? 1 : 0); }, ms); };
  const simdi = async cek => { if (is) await is; return esitle(cek); };
  const degisti = () => { if (!var_()) return; if (!O.k) { O.k = 1; yaz(); durum(); } planla(ARA); };
  const dustu = () => { if (!O) return; O = { uid: O.uid, em: O.em }; tok = null; yaz(); toast(t("Oturumun kapandı. İlerlemen burada duruyor, yeniden giriş yap.", "You were signed out. Your progress is still here; sign in again.")); if (!A.mesgul()) A.home(); };
  const tazele = ms => var_() && Date.now() - sonCek > ms && !is && esitle(1);
  const basla = () => {
    if (var_()) esitle(1);
    document.addEventListener("visibilitychange", () => document.visibilityState == "hidden" ? O?.k && esitle() : tazele(1e4));
    addEventListener("pagehide", () => O?.k && esitle()); addEventListener("focus", () => tazele(1e4)); addEventListener("online", () => { hata = ""; tazele(0); durum(); }); addEventListener("offline", () => durum());
    addEventListener("pointerdown", () => tazele(18e4), { passive: true });
    addEventListener("storage", e => { if (e.key != K) return; let n = null; try { n = JSON.parse(e.newValue); } catch {} if (n?.uid != O?.uid || !n?.rt != !O?.rt) location.reload(); else if (n) O = Object.assign(O, n); }); // başka sekmede giriş ya da çıkış
  };

  // ---------- giriş, çıkış, silme / sign in, sign out, delete ----------
  const HATA = k => ({ EMAIL_EXISTS: ["Bu e-postayla bir hesap var. Şifresi bu değil.", "This e-mail already has an account, with a different password."], INVALID_LOGIN_CREDENTIALS: ["E-posta ya da şifre yanlış.", "Wrong e-mail or password."], INVALID_EMAIL: ["E-posta adresini kontrol et.", "Check the e-mail address."], WEAK_PASSWORD: ["Şifre en az 8 karakter olsun.", "Use at least 8 characters."], TOO_MANY_ATTEMPTS_TRY_LATER: ["Çok fazla deneme oldu. Birkaç dakika sonra yeniden dene.", "Too many tries. Wait a few minutes."], USER_DISABLED: ["Bu hesap kapatılmış.", "This account is disabled."], AG: ["İnternete ulaşılamadı. Bağlantını kontrol edip yeniden dene.", "No connection. Check your internet and try again."] })[{ INVALID_PASSWORD: "INVALID_LOGIN_CREDENTIALS", EMAIL_NOT_FOUND: "INVALID_LOGIN_CREDENTIALS", MISSING_EMAIL: "INVALID_EMAIL", MISSING_PASSWORD: "WEAK_PASSWORD" }[k] || k] || [`Bir sorun çıktı, birazdan yeniden dene. (${k})`, `Something went wrong, try again shortly. (${k})`];
  const gir = async (yeni, em, si, sor) => {
    const b = { email: em, password: si, returnSecureToken: true }; let j;
    try { j = await kimlik(yeni ? "signUp" : "signInWithPassword", b); } catch (e) { if (e.kod != "EMAIL_EXISTS") throw e; try { j = await kimlik("signInWithPassword", b); yeni = 0; } catch (x) { throw x.ag ? x : e; } }
    const es = O, o = { uid: j.localId, em, rt: j.refreshToken, k: 1 }; O = null; tok = null; const v = tokYap(j.idToken, +j.expiresIn).v;
    let d = null; if (!yeni) try { d = await al(o, v); } catch {}
    const s = A.get(), benim = !es || es.uid == o.uid; let ekle = 1;
    if (dolu(s) && es?.uid != o.uid && (d && dolu(d.s) || !benim)) ekle = await sor(nDers(s));
    if (!ekle) { const e = A.empty(); e.set = { ...e.set, lang: s.set.lang, th: s.set.th, t: 0 }; A.put(d ? kat(e, d.s) : e); } else if (d) A.put(kat({ ...s, set: { ...s.set, t: 0 } }, d.s));
    if (d) o.ut = d.ut; O = o; sonJ = d ? sira(d.s) : ""; sonCek = d ? Date.now() : 0; yaz(); simdi(d ? 0 : 1); return { yeni, n: d ? nDers(d.s) : 0 };
  };
  const cik = async () => { const s = A.get().set, e = A.empty(); O = null; tok = null; sonJ = ""; hata = ""; clearTimeout(zam); zam = 0; yaz(); e.set = { ...e.set, lang: s.lang, th: s.th, wel: 1 }; A.put(e); A.home(); scrollTo(0, 0); };
  const sil = async si => { const o = O, j = await kimlik("signInWithPassword", { email: o.em, password: si, returnSecureToken: true }); if (is) await is; O = null; try { await iste(doc(o), { method: "DELETE", headers: { Authorization: "Bearer " + j.idToken } }); await kimlik("delete", { idToken: j.idToken }); } catch (e) { O = o; tokYap(j.idToken, +j.expiresIn); throw e; } tok = null; sonJ = ""; yaz(); };
  const GON = `noreply@${F.pid}.firebaseapp.com`, mektup = em => kimlik("sendOobCode", { requestType: "PASSWORD_RESET", email: em }).catch(e => { if (e.kod != "EMAIL_NOT_FOUND") throw e; });

  // ---------- giriş ekranı / sign-in screen ----------
  const EP = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, YER = ["gmail.com", "hotmail.com", "outlook.com", "icloud.com", "yahoo.com", "yandex.com"];
  const fark = (a, b) => { let d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let k = 1; k <= b.length; k++) n[k] = Math.min(d[k] + 1, n[k - 1] + 1, d[k - 1] + (a[i - 1] != b[k - 1])); d = n; } return d[b.length]; };
  const oneri = em => { const [a, y] = em.toLowerCase().split("@"); if (!y || YER.includes(y)) return ""; const k = YER.find(x => fark(x, y) <= 2 && Math.abs(x.length - y.length) < 2); return k && !/^(hotmail|outlook|yahoo|yandex|icloud)\.(com\.tr|ru|fr|de|es|it)$/.test(y) ? a + "@" + k : ""; };
  // Telefon ve bilgisayar aynı hatta: biten dersler ikisinde de yanar / phone and laptop on one line, the same lessons lit on both
  const SAHNE = `<svg class="hs-s" viewBox="0 0 400 190" aria-hidden="true"><path class="k" d="M48 22H104L114 32V152L104 162H48L38 152V32ZM222 36H352L362 46V126H212V46ZM196 133H378L364 149H210Z"/><path class="h" d="M114 86H146L160 72H212M114 104H152L166 90H212"/><path class="h p" pathLength="100" d="M114 86H146L160 72H212"/><path class="h p g" pathLength="100" d="M114 104H152L166 90H212"/><path class="b" d="M76 47V137M240 81H334"/><path class="c" d="M67 38h18v18H67zM67 68h18v18H67zM231 72h18v18h-18zM263 72h18v18h-18z"/><path class="c y" d="M67 98h18v18H67zM295 72h18v18h-18z"/><path class="o" d="M67 128h18v18H67zM327 72h18v18h-18z"/></svg>`;
  // VE kapısı: e-posta = 1 ve şifre = 1 olunca çıkış 1 olur ve düğmeye akım gider / AND gate feeding the button
  const KAPI = () => `<svg class="hs-k" viewBox="0 0 64 222" aria-hidden="true"><path class="a" d="M0 52H36L45 61V160"/><path class="b" d="M0 142H10L19 151V160"/><path class="g" d="M9 160H55V176A23 21 0 0 1 9 176Z"/><text x="32" y="180" text-anchor="middle">${t("VE", "AND")}</text><path class="c" d="M32 197V222"/><text class="ta" x="6" y="44">0</text><text class="tb" x="6" y="134">0</text></svg>`;
  const ekran = (kip, o = {}) => {
    const el = document.createElement("div"); el.className = "play hs"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); document.body.append(el); document.body.style.overflow = "hidden";
    let em = o.em || O?.em || "", si = "", bekle = 0; const kapat = () => { removeEventListener("keydown", tus); el.remove(); if (!$(".play")) document.body.style.overflow = ""; }, tus = e => { if (e.key == "Escape" && !bekle) { kapat(); o.geri?.(); } }; addEventListener("keydown", tus);
    const de = (m, ek) => { const p = $(".hs-m", el); p.textContent = ""; p.append(...(m ? [document.createTextNode(m + " ")] : [])); if (ek) { const b = document.createElement("button"); b.type = "button"; b.className = "lnk"; b.textContent = ek[0]; b.onclick = ek[1]; p.append(b); } p.classList.toggle("on", !!m); };
    const sor = n => new Promise(r => { $(".hs-f", el).innerHTML = `<h1>${n ? t(`Bu cihazda ${n} ders var. Senin mi?`, `There are ${n} lessons on this device. Are they yours?`) : t("Bu cihazda ilerleme var. Senin mi?", "There is progress on this device. Is it yours?")}</h1><p>${t("Hesapsız yapılmış. Seninse hesabına ekleyelim; değilse bu cihazdan silinir, hesabındaki ilerleme aynen kalır.", "It was made without this account. If it is yours we add it to your account. If not, it is removed from this device and your account stays as it is.")}</p><button class="btn" id="h-ev">${t("Benim, hesabıma ekle", "Mine, add it")}</button><button class="btn alt" id="h-ha">${t("Benim değil, sil", "Not mine, remove it")}</button>`; $("#h-ev", el).onclick = () => r(1); $("#h-ha", el).onclick = () => r(0); });
    const ciz = () => {
      const y = kip == "yeni"; el.setAttribute("aria-label", y ? t("Hesap aç", "Create account") : t("Giriş yap", "Sign in"));
      el.innerHTML = `<div class="pbody"><div class="hs-b">${A.TRACE}<b>Devre Yolu</b><div><button class="pill" id="h-l">${t("EN", "TR")}</button><button class="pill" id="h-x" aria-label="${t("Kapat", "Close")}">${I_("x")}</button></div>${SAHNE}</div><div class="hs-f"><h1>${y ? t("Telefonda başla, bilgisayarda devam et", "Start on your phone, carry on at your computer") : t("Kaldığın yerden devam et", "Pick up where you left off")}</h1>
<div class="seg bs" role="group" aria-label="${t("Hesap", "Account")}">${[["yeni", t("Hesap aç", "Create account")], ["gir", t("Giriş yap", "Sign in")]].map(([k, a]) => `<button type="button" data-k="${k}" aria-pressed="${kip == k}"><span>${a}</span></button>`).join("")}</div>
<form novalidate><div class="hs-a"><label for="h-e">${t("E-posta", "E-mail")}</label><input id="h-e" name="email" type="email" inputmode="email" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" value="${esc(em)}"></div><div class="hs-a"><label for="h-s">${y ? t("Şifre, en az 8 karakter", "Password, at least 8 characters") : t("Şifre", "Password")}</label><div><input id="h-s" name="password" type="password" autocomplete="${y ? "new-password" : "current-password"}" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" value="${esc(si)}"><button type="button" id="h-g" aria-pressed="false">${t("Göster", "Show")}</button></div></div>
<div class="hs-u">${y ? `<span class="dim">${t("Ücretsiz. Reklam ve bülten yok.", "Free. No ads, no newsletter.")}</span>` : `<button type="button" class="lnk" id="h-u">${t("Şifremi unuttum", "Forgot password")}</button>`}</div>${KAPI()}<button class="btn" type="submit">${y ? t("Hesap aç", "Create account") : t("Giriş yap", "Sign in")}</button></form><p class="hs-m" role="status"></p>
${o.atla ? `<button type="button" class="lnk" id="h-a">${t("Şimdilik hesapsız dene", "Try without an account")}</button>` : ""}<details class="cr"><summary>${t("Neyi saklıyoruz?", "What is stored?")}</summary><p>${t("E-posta adresin ve ders ilerlemen. Şifrenin kendisi değil, geri okunamayan bir özeti saklanır; onu kimse göremez. Kayıtlar Google Firebase'de durur: giriş bilgisi ABD'de, ilerleme Avrupa'da. Google, güvenlik için giriş yapılan IP adresini birkaç hafta tutar. Hesabını Ayarlar'dan silebilirsin, ilerlemen de onunla silinir.", "Your e-mail address and lesson progress. Not your password itself, only a digest that cannot be read back. Records are kept on Google Firebase: sign-in data in the US, progress in Europe. For security Google keeps the IP address you sign in from for a few weeks. You can delete the account in Settings and the progress goes with it.")}</p></details></div></div>`;
      const E = $("#h-e", el), P = $("#h-s", el), kapi = $(".hs-k", el), fr = $("form", el), ok = $("[type=submit]", fr);
      const bak = () => { em = E.value.trim(); si = P.value; const a = EP.test(em), b = si.length >= (kip == "yeni" ? 8 : 1); kapi.classList.toggle("a1", a); kapi.classList.toggle("b1", b); fr.classList.toggle("on", a && b); $(".ta", kapi).textContent = +a; $(".tb", kapi).textContent = +b; return [a, b]; };
      E.onkeydown = e => { if (e.key == "Enter" && !P.value) { e.preventDefault(); P.focus(); } }; E.oninput = P.oninput = () => { bak(); de(""); }; E.onchange = P.onchange = bak; bak();
      E.onblur = () => { const k = EP.test(em) && oneri(em); if (k) de(t("Adres doğru mu?", "Is the address right?"), [t(`${k} yap`, `Use ${k}`), () => { E.value = k; bak(); de(""); P.focus(); }]); };
      $("#h-g", el).onclick = e => { const a = P.type == "password"; P.type = a ? "text" : "password"; e.target.textContent = a ? t("Gizle", "Hide") : t("Göster", "Show"); e.target.setAttribute("aria-pressed", a); P.focus(); };
      $("#h-l", el).onclick = () => { A.dil(); ciz(); }; $("#h-x", el).onclick = () => { if (!bekle) { kapat(); o.geri?.(); } }; if (o.atla) $("#h-a", el).onclick = () => { if (!bekle) { try { localStorage.dyhs0 = 1; } catch {} kapat(); o.atla(); } };
      $$("[data-k]", el).forEach(b => b.onclick = () => { if (!bekle && kip != b.dataset.k) { bak(); kip = b.dataset.k; ciz(); } });
      const u = $("#h-u", el); if (u) u.onclick = async () => { bak(); if (!EP.test(em)) { de(t("Önce yukarıya e-postanı yaz.", "Type your e-mail above first.")); return E.focus(); } u.disabled = true; try { await mektup(em); de(t(`${em} adresiyle bir hesap varsa şifre yenileme mektubu yola çıktı. ${GON} adresinden gelir; görünmüyorsa istenmeyen posta klasörüne bak.`, `If ${em} has an account, a reset e-mail is on its way from ${GON}. Check the spam folder if you do not see it.`)); } catch (e) { de(t(...HATA(e.kod))); } u.disabled = false; };
      fr.onsubmit = async e => { e.preventDefault(); if (bekle) return; const [a, b] = bak(); if (!a) { de(em ? t(...HATA("INVALID_EMAIL")) : t("E-postanı yaz.", "Type your e-mail.")); return E.focus(); } if (!b) { de(si ? t(...HATA("WEAK_PASSWORD")) : t("Şifreni yaz.", "Type your password.")); return P.focus(); }
        bekle = 1; ok.disabled = true; de(""); ok.textContent = kip == "yeni" ? t("Hesap açılıyor…", "Creating account…") : t("Giriş yapılıyor…", "Signing in…");
        try { const r = await gir(kip == "yeni", em, si, sor); si = ""; bekle = 0; kapat(); o.bitti?.(r); if (!A.mesgul()) A.home(); toast(r.yeni ? t("Hesabın açıldı. İlerlemen artık her cihazda.", "Account created. Your progress now follows you.") : r.n ? t(`Giriş yapıldı. ${r.n} dersin burada.`, `Signed in. Your ${r.n} lessons are here.`) : t("Giriş yapıldı.", "Signed in.")); }
        catch (x) { bekle = 0; if (x.kod == "EMAIL_EXISTS") { kip = "gir"; si = ""; ciz(); } else { ok.disabled = false; ok.textContent = kip == "yeni" ? t("Hesap aç", "Create account") : t("Giriş yap", "Sign in"); } de(t(...HATA(x.kod || "HATA"))); if (x.kod && !x.ag) $("#h-s", el).focus(); } };
      if (matchMedia("(hover:hover)").matches) (em ? P : E).focus({ preventScroll: true });
    };
    ciz();
  };

  // ---------- uygulamanın içindeki yerler / places inside the app ----------
  const saat = ms => { const d = new Date(ms), g = new Date(); return d.toDateString() == g.toDateString() ? d.toLocaleTimeString(t("tr-TR", "en-GB"), { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString(t("tr-TR", "en-GB"), { day: "numeric", month: "long" }); };
  const drm = () => is ? t("Kaydediliyor…", "Saving…") : !navigator.onLine || hata == "AG" ? t("İnternet yok. Yeni ilerleme bu cihazda duruyor, bağlanınca hesabına gider.", "You are offline. New progress stays on this device and is sent when you reconnect.") : hata == "OKUNAMADI" ? t("Hesabındaki kayıt bu sürümle okunamadı. Sayfayı yenile.", "The saved record could not be read by this version. Reload the page.") : hata ? t(`Sunucu şu an kaydetmedi, kendisi yeniden deneyecek. (${hata})`, `The server did not save just now; it will retry. (${hata})`) : O?.k ? t("Yeni ilerleme birazdan kaydedilecek.", "New progress will be saved shortly.") : O?.at ? t(`Bütün cihazlarında aynı. Son kayıt: ${saat(O.at)}`, `Same on all your devices. Last saved: ${saat(O.at)}`) : "";
  const durum = () => { const d = $("#hs-d"); if (d) d.textContent = drm(); const p = $("#b-hs"); if (p) p.classList.toggle("wt", var_() && !!(O.k || hata)); };
  const pil = () => `<button class="pill hs-p" id="b-hs" aria-label="${var_() ? t("Hesabım", "My account") : t("Giriş yap", "Sign in")}"><svg class="n" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2.500H16V11H8ZM3 21.500V16L6 13H18L21 16V21.500Z"/>${var_() ? `<path class="c" d="M9.500 17h5v2h-5z"/>` : ""}</svg><span class="lb">${var_() ? esc(O.em.split("@")[0]) : t("Giriş yap", "Sign in")}</span></button>`;
  const blok = () => var_() ? `<section class="hs-h"><h3>${t("Hesabım", "My account")}</h3><b>${esc(O.em)}</b><p id="hs-d" role="status">${drm()}</p><div class="row2"><button class="btn sm alt" id="hs-c">${t("Çıkış yap", "Sign out")}</button><button class="lnk" id="hs-r">${t("Şifremi değiştir", "Change password")}</button></div><details class="cr"><summary>${t("Hesabımı sil", "Delete my account")}</summary><p>${t("Hesabın ve sunucudaki ilerlemen kalıcı olarak silinir, geri gelmez. Bu cihazdaki ilerleme kalır.", "Your account and the progress on the server are deleted for good. Progress on this device stays.")}</p><form id="hs-x"><label for="hs-y">${t("Onaylamak için şifreni yaz", "Type your password to confirm")}</label><div><input id="hs-y" type="password" autocomplete="current-password"><button class="btn sm">${t("Kalıcı olarak sil", "Delete for good")}</button></div><p role="status"></p></form></details></section>`
    : `<section class="hs-h"><h3>${t("Hesap", "Account")}</h3><p>${t("İlerlemen şimdi yalnız bu cihazda. Hesap açarsan telefonda da bilgisayarda da kaldığın yerden devam edersin.", "Your progress is only on this device. With an account you carry on from the same place on your phone and computer.")}</p><div class="row2"><button class="btn sm" id="hs-n">${t("Hesap aç", "Create account")}</button><button class="btn sm alt" id="hs-g">${t("Giriş yap", "Sign in")}</button></div></section>`;
  const bag = () => { // düğmeler / handlers
    const q = (s, f) => { const b = $(s); if (b) b.onclick = f; }; q("#hs-n", () => ekran("yeni")); q("#hs-g", () => ekran("gir"));
    q("#hs-c", async e => { const b = e.target; b.disabled = true; if (O.k || is) await simdi(); if (O?.k && !b.dataset.e) { b.dataset.e = 1; b.disabled = false; b.textContent = t("Yine de çık", "Sign out anyway"); $("#hs-d").textContent = t("Son yaptıkların henüz hesabına kaydedilmedi. Şimdi çıkarsan bu cihazdan silinir.", "Your latest progress is not saved to your account yet. Signing out now removes it from this device."); return; } await cik(); toast(t("Çıkış yapıldı.", "Signed out.")); });
    q("#hs-r", async e => { e.target.disabled = true; try { await mektup(O.em); $("#hs-d").textContent = t(`Şifre değiştirme mektubu ${GON} adresinden yola çıktı. Görünmüyorsa istenmeyen posta klasörüne bak.`, `An e-mail to change your password is on its way from ${GON}. Check the spam folder if you do not see it.`); } catch (x) { toast(t(...HATA(x.kod))); } e.target.disabled = false; });
    const f = $("#hs-x"); if (f) f.onsubmit = async e => { e.preventDefault(); const i = $("#hs-y"), p = $("[role=status]", f), b = $(".btn", f); if (!i.value) return i.focus(); b.disabled = true; p.textContent = ""; try { await sil(i.value); i.blur(); A.home(); toast(t("Hesabın silindi.", "Your account was deleted.")); } catch (x) { b.disabled = false; p.textContent = t(...HATA(x.kod)); } };
  };
  // hesapsız çalışana bir kez hatırlatma; true dönerse kurma şeridi o gün çıkmaz / one reminder strip for guests
  const serit = h => { if (!h || var_() || localStorage.dyhs || !nDers(A.get()) && localStorage.dyhs0) return false; const n = nDers(A.get()); const d = document.createElement("div"); d.className = "kur hs-q"; d.innerHTML = `<div><b>${n ? t("İlerlemen yalnız bu cihazda", "Your progress is only on this device") : t("Her cihazda kaldığın yerden", "Carry on from any device")}</b><span>${n ? t("Tarayıcı temizlenirse gider. Hesap aç, her yerden devam et.", "Clearing the browser erases it. Create an account and carry on anywhere.") : t("Hesap aç, telefonda ve bilgisayarda aynı ilerlemeyi gör.", "Create an account to see the same progress on your phone and computer.")}</span></div><button class="btn sm">${t("Hesap aç", "Create account")}</button><button class="kx" aria-label="${t("Kapat", "Dismiss")}">${I_("x")}</button>`; $(".btn", d).onclick = () => ekran("yeni"); $(".kx", d).onclick = () => { try { localStorage.dyhs = 1; } catch {} A.home(); }; h.append(d); return true; };
  return { var: var_, ekran, degisti, simdi, pil, blok, bag, serit, basla, durum, _: { oturum: () => O, oneri, sira, esitle } };
};
