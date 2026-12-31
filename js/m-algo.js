// Algoritma: durum makinesi atölyesi ve FreeRTOS görevleriyle düşünmek / state machine workshop and thinking in FreeRTOS tasks
"use strict";
{
const t = TRACKS.find(x => x.id == "al");

// ===== Durum makinesi atölyesi =====
unitBefore(t, "Veri yapıları", "Durum makinesi atölyesi", "State machine workshop", "Kahve makinesinden tekne pompasına: switch, süre, giriş-çıkış işleri.", "From a coffee machine to a boat pump: switch, time, entry and exit work.", { img: "u-durum", sy: "rota", lv: 1 });
Intro(t, "Durum makinesi atölyesi", "tandm", ["Tanıtım: makineler nasıl karar verir?", "Introduction: how machines decide"],
["Çamaşır makinesi düşünmez. Ama hiç şaşırmaz.", "A washing machine does not think. Yet it never gets confused."], [
I("Çamaşır makinesine bak: su alıyor, yıkıyor, sıkıyor, bitti. Her an bunlardan **yalnız birinde**. Kapağı yıkarken açamazsın, su alırken sıkmaz.\nHiçbir yapay zekâ yok. Sadece şunu biliyor: *şu an neredeyim ve ne olursa nereye geçerim?*", "Watch a washing machine: filling, washing, spinning, done. At any moment it is in **exactly one** of them. The door will not open mid-wash, and it never spins while filling.\nNo intelligence involved. It only knows: *where am I now, and what moves me where?*", { h: ["Hiç şaşırmayan makine", "The machine that never gets confused"] }),
I("Asansör, trafik lambası, füze, bankamatik, telefonun kilit ekranı, robotun: hepsi içinde bir **durum makinesi** taşır.\nKodda kendini belli eder: `if` içinde `if` içinde `if` yazmaya başladıysan, aslında bir durum makinesi istiyorsun demektir.", "Lifts, traffic lights, rockets, cash machines, your phone's lock screen, your robot: all carry a **state machine** inside.\nYou can tell when code needs one: if you are writing an `if` inside an `if` inside an `if`, you really want a state machine.", { h: ["Her yerde var", "It is everywhere"], circ: "x_tl" }),
...Words(
  [["Durum", "State"], ["Makinenin şu an yaptığı iş. Aynı anda yalnız biri olur.", "What the machine is doing now. Only one at a time."], ["Şu an ne yapıyorum?", "What am I doing now?"]],
  [["Olay", "Event"], ["Dışarıdan gelen bir şey: düğme, sensör, süre doldu.", "Something from outside: a button, a sensor, time is up."], ["Dışarıdan gelen haber", "News from outside"]],
  [["Geçiş", "Transition"], ["Bir olay olunca bir durumdan ötekine atlamak.", "Jumping from one state to another when an event comes."], ["Bir durumdan ötekine atlama", "Jumping to another state"]],
  [["Zaman aşımı", "Timeout"], ["Beklenen olay hiç gelmezse kurtulmanı sağlayan süre.", "The time limit that rescues you if the event never comes."], ["Beklenen gelmezse kaçış", "The way out if nothing comes"]]),
Q("Robot “geri gidiyor” durumunda. Bu durumda **mutlaka** ne olmalı?", "A robot is in the state “reversing”. What must this state **always** have?", [["Onu bitiren bir olay ve gelmezse bir süre sınırı", "An event that ends it, and a time limit if it never comes"], ["Bir şarkı", "A song"], ["En az üç motor", "At least three motors"], ["Bir `delay`", "A `delay`"]], "Çıkışı olmayan durum tuzaktır. Robotların çoğu bu yüzden duvara dayanmış hâlde bulunur.", "A state without an exit is a trap. That is why many robots are found pushing against a wall."),
Flash("Bu bir **durum** mu, bir **olay** mı?", "Is it a **state** or an **event**?", ["Durum", "State"], ["Olay", "Event"], [[["Su dolduruluyor", "Filling with water"], 1], [["Düğmeye basıldı", "The button was pressed"], 0], [["Kapı açık bekliyor", "Waiting with the door open"], 1], [["Süre doldu", "Time is up"], 0], [["Şarj oluyor", "Charging"], 1], [["Engel göründü", "An obstacle appeared"], 0]], "Durum sürer (…yor), olay bir anda olur (…dı).", "A state goes on (…ing); an event happens at one instant.")
]);

LX("dm1", ["Kahve makinesi: enum ve switch", "A coffee machine: enum and switch"],
["Durum makinesinin iskeleti beş satırdır. Birlikte kuruyoruz.", "The skeleton of a state machine is five lines. We build it together."],
["`break`'i unutursan bir durumdan ötekine **düşersin**.", "Forget a `break` and you **fall** from one state into the next."], [
I("**Önce kâğıt.** Makinemiz ne yapıyor?\nBEKLE: düğmeyi bekliyor. ISIT: su 90 dereceye gelene kadar ısıtıyor. DOLDUR: bardak dolana kadar pompalıyor. HAZIR: bardak alınana kadar bekliyor.\nDört durum, dört olay. Kod bunun aynısı olacak.", "**Paper first.** What does our machine do?\nWAIT: waiting for the button. HEAT: heating until the water is 90 degrees. FILL: pumping until the cup is full. READY: waiting until the cup is taken.\nFour states, four events. The code will be the same thing.", { h: ["Dört durum, dört olay", "Four states, four events"] }),
P("Her durumu ondan çıkaran olayla eşle.", "Match each state with the event that ends it.", [["BEKLE", ["Düğmeye basıldı", "The button is pressed"]], ["ISIT", ["Su 90 dereceye geldi", "The water reached 90 degrees"]], ["DOLDUR", ["Bardak doldu", "The cup is full"]], ["HAZIR", ["Bardak alındı", "The cup was taken"]]], "Bu eşleştirme aslında programın kendisi.", "This table really is the program."),
I("**Değişkeni nasıl seçeriz?** Durumu `int durum = 2;` diye tutabilirsin ama 2 neydi?\n`enum` sayılara isim verir: BEKLE 0, ISIT 1, DOLDUR 2, HAZIR 3. Çip yine sayı görür, sen kelime okursun. Durum `static` ya da en üstte olmalı ki her turda hatırlansın.", "**Choosing the variable.** You could write `int state = 2;`, but what was 2?\nAn `enum` gives numbers names: BEKLE 0, ISIT 1, DOLDUR 2, HAZIR 3 (wait, heat, fill, ready). The chip still sees numbers, you read words. Keep it `static` or at the top so it is remembered between passes.", { h: ["Durum kutusu", "The state box"], c: c`
enum Durum { BEKLE, ISIT, DOLDUR, HAZIR };
Durum durum = BEKLE;` }),
Walk("switch, hangi durumdaysan yalnız o bölümü çalıştırır.", "switch runs only the section of the state you are in.", c`
void loop() {
  switch (durum) {
    case BEKLE:
      if (dugme()) durum = ISIT;
      break;
    case ISIT:
      isitici(1);
      if (derece() >= 90) {
        isitici(0);
        durum = DOLDUR;
      }
      break;
  }
}`, [
  ["2-4", ["Durum BEKLE. Düğmeye bakılır: basılmamış.", "The state is BEKLE (wait). Check the button: not pressed."], { v: "durum=BEKLE", p: "ısıtıcı|heater=0" }],
  ["5", ["`break`: switch'ten çık. ISIT bölümüne **hiç bakılmadı**.", "`break`: leave the switch. The ISIT section was **never looked at**."], { v: "durum=BEKLE", p: "ısıtıcı|heater=0" }],
  ["4", ["Bir sonraki turda düğme basılı. Durum kutusu değişti.", "On the next pass the button is pressed. The state box changes."], { v: "durum=ISIT", p: "ısıtıcı|heater=0" }],
  ["6-8", ["Yeni turda doğrudan ISIT'e gelindi. Isıtıcı açıldı. Su 40 derece, daha var.", "The next pass comes straight to ISIT (heat). The heater is on. The water is 40 degrees; not yet."], { v: "durum=ISIT derece()=40", p: "ısıtıcı|heater=1" }],
  ["8-11", ["Binlerce tur sonra 90. **Önce ısıtıcıyı kapat**, sonra durumu değiştir.", "Thousands of passes later it is 90. **Turn the heater off first**, then change state."], { v: "durum=DOLDUR derece()=90", p: "ısıtıcı|heater=0" }]]),
F("DOLDUR bölümünü yaz.", "Write the DOLDUR (fill) section.", c`
‹case› DOLDUR:
  pompa(1);
  if (‹bardakDolu()›) {
    pompa(‹0›);
    durum = ‹HAZIR›;
  }
  ‹break›;`, ["if", "BEKLE", "return", "1"], "Her bölüm aynı kalıpta: işi yap, bitti mi bak, bittiyse kapat ve geç.", "Every section has the same shape: do the work, check whether it is done, clean up, move on."),
B("Düğmeye basınca kahve hiç ısınmadan pompa çalışıyor. Suçlu satırın hemen **üstünde** bir şey eksik. Hangi satırın üstü?", "Pressing the button starts the pump without heating. Something is missing right **above** which line?", c`
case ISIT:
  isitici(1);
  if (derece() >= 90) durum = DOLDUR;
case DOLDUR:
  pompa(1);
  break;`, 4, "ISIT'in sonunda `break` yok. Program DOLDUR'a **düşer** ve pompayı açar. C'nin en ünlü tuzaklarından biri.", "ISIT has no `break`. The program **falls through** into DOLDUR and starts the pump. One of C's most famous traps."),
W("Ekrana ne yazar?", "What does it print?", "0123", "Her turda bir sonraki duruma geçer: 0, 1, 2, 3.", "Each pass moves to the next state: 0, 1, 2, 3.", { c: c`
enum { BEKLE, ISIT, DOLDUR, HAZIR };
int durum = BEKLE;
for (int i = 0; i < 4; i++) {
  printf("%d", durum);
  switch (durum) {
    case BEKLE:  durum = ISIT;   break;
    case ISIT:   durum = DOLDUR; break;
    case DOLDUR: durum = HAZIR;  break;
  }
}`, run: 1 }),
Q("Su deposu boş ve pompa hiç dolduramıyor. Kod ne yapar?", "The tank is empty and the cup never fills. What does the code do?", [["DOLDUR'da sonsuza dek kalır, pompa kuru çalışır ve yanar", "It stays in DOLDUR forever; the pump runs dry and burns"], ["Kendiliğinden BEKLE'ye döner", "It returns to BEKLE by itself"], ["Hata verir", "It reports an error"], ["Kahve soğuk olur", "The coffee gets cold"]], "Eksik olan bir çıkış daha: “10 saniyede dolmadıysa HATA'ya geç”. Bir sonraki ders bu.", "One more exit is missing: “if not full in 10 seconds go to ERROR”. That is the next lesson."),
Q("`default:` bölümüne ne yazarsın?", "What goes in the `default:` section?", [["Her şeyi kapat, BEKLE'ye dön", "Switch everything off, return to BEKLE"], ["Hiçbir şey, oraya gelinmez", "Nothing, it is never reached"], ["Isıtıcıyı aç", "Turn the heater on"], ["Programı baştan yaz", "Rewrite the program"]], "Bellek bozulursa durum 87 olabilir. Güvenli hâle dönen bir default, gerçek ürünlerde zorunlu tutulur.", "If memory is corrupted the state may be 87. A default that returns to safety is mandatory in real products.")
], { games: "fsm0 fsm1" });

LX("dm2", ["Süreli durumlar: delay'siz trafik lambası", "Timed states: a traffic light without delay"],
["Durumda ne kadar kaldığını bilmek, hem beklemeyi hem kurtulmayı sağlar.", "Knowing how long you have been in a state lets you wait and lets you escape."],
["Saati durumda **kalırken** değil, duruma **girerken** not al.", "Note the time when you **enter** a state, not while you are in it."], [
I("Fırına kek koyunca saate bakıp “14.10'da koydum” diye not alırsın. Sonra ara sıra bakarsın: “30 dakika oldu mu?”\nDurumda da aynısı: girerken `t0 = millis()` yaz. İçerideyken `millis() - t0` sana **kaç milisaniyedir burada olduğunu** söyler.", "When you put a cake in the oven you note “in at 14:10”. Then you glance over: “30 minutes yet?”\nA state works the same: write `t0 = millis()` on entry. Inside, `millis() - t0` tells you **how long you have been here**.", { h: ["Fırına koyduğun saat", "The time you put it in the oven"], circ: "x_tl" }),
Walk("Hiç `delay` yok, düğme hep dinleniyor.", "No `delay` anywhere, the button is always heard.", c`
void gec(Durum yeni) {
  durum = yeni;
  t0 = millis();
}
void loop() {
  unsigned long ne = millis() - t0;
  switch (durum) {
    case KIRMIZI:
      if (ne >= 5000) gec(YESIL);
      break;
    case YESIL:
      if (yaya() && ne >= 2000) gec(SARI);
      if (ne >= 9000) gec(SARI);
      break;
  }
}`, [
  ["6", ["Saat 3000, KIRMIZI'ya 0'da girilmişti. 3 saniyedir buradayız.", "The clock says 3000 and KIRMIZI (red) began at 0. We have been here 3 seconds."], { v: "millis=3000 t0=0 ne=3000", p: "K=1 S=0 Y=0" }],
  ["8-10", ["3000 < 5000. Çık, başka işler yapılsın.", "3000 < 5000. Leave and let other work run."], { v: "millis=3000 t0=0 ne=3000", p: "K=1 S=0 Y=0" }],
  ["9", ["Saat 5000: süre doldu, `gec(YESIL)`.", "At 5000 time is up: `gec(YESIL)` (go to green)."], { v: "millis=5000 t0=0 ne=5000", p: "K=1 S=0 Y=0" }],
  ["1-4", ["`gec` iki işi birden yapar: durumu değiştirir **ve saati sıfırlar**. Böylece unutamazsın.", "`gec` does two things: changes the state **and restarts the clock**. You cannot forget."], { v: "millis=5000 t0=5000 ne=0", p: "K=0 S=0 Y=1" }],
  ["11-12", ["Yaya 1 saniye sonra bastı ama yeşil en az 2 saniye yanmalı. Bekle.", "A pedestrian presses after 1 second, but green must last at least 2. Wait."], { v: "millis=6000 t0=5000 ne=1000", p: "K=0 S=0 Y=1 yaya|walk=1" }],
  ["12", ["2 saniye doldu, yaya hâlâ basılı: SARI'ya geç. **`delay` olsaydı 9 saniye beklerdi.**", "2 seconds have passed and the button is still down: go to SARI (yellow). **With `delay` it would have waited 9 seconds.**"], { v: "millis=7000 t0=7000 ne=0", p: "K=0 S=1 Y=0" }]]),
B("Lamba yeşilde takılıp kalıyor. Suçlu satır?", "The light gets stuck on green. Which line is to blame?", c`
case YESIL:
  t0 = millis();
  if (millis() - t0 >= 4000) gec(SARI);
  break;`, 2, "Saat her turda sıfırlanıyor, fark hep 0. Keki her baktığında “şimdi koydum” demek gibi.", "The clock restarts on every pass, so the difference is always 0. Like saying “just put it in” each time you look at the cake."),
F("Pompa 10 saniyede doldurmazsa hataya geç.", "If the pump does not fill the cup in 10 seconds, go to error.", c`
case DOLDUR:
  pompa(1);
  if (dolu()) {
    pompa(0); gec(‹HAZIR›);
  } ‹else if› (millis() - t0 ‹>=› 10000) {
    pompa(‹0›); gec(‹HATA›);
  }
  break;`, ["<", "1", "while"], "Her bekleyişin bir süre sınırı olsun. Sahada kurtaran satır budur.", "Give every wait a time limit. That is the line that saves you in the field."),
W("Sahte saatle dene: kaç kez geçiş yapar?", "Try it with a fake clock: how many transitions?", "4", "250'de, 500'de, 750'de ve 1000'de geçer.", "At 250, 500, 750 and 1000.", { c: c`
unsigned long t0 = 0; int gecis = 0;
for (unsigned long ms = 0; ms <= 1000; ms += 10) {
  if (ms - t0 >= 250) { t0 = ms; gecis++; }
}
printf("%d", gecis);`, run: 1 }),
N("Kırmızı 5 s, yeşil 4 s, sarı 1 s. Saatte kaç tam tur olur?", "Red 5 s, green 4 s, yellow 1 s. How many full cycles in an hour?", 360, 0, ["tur", "cycles"], "3600 ÷ 10 = 360.", "3600 ÷ 10 = 360."),
V("Hangi durumda zaman aşımı **şart**?", "Which state **needs** a timeout?", ["Şart", "Needed"], ["Gerekmez", "Not needed"], [[["Motor, kapı kapanana kadar dönüyor", "Motor turning until the door is closed"], true], [["Düğme bekleniyor, her şey kapalı", "Waiting for a button, all off"], false], [["GPS konumu bekleniyor", "Waiting for a GPS fix"], true], [["Karşı karttan cevap bekleniyor", "Waiting for another board's reply"], true], [["Kırmızı ışık yanıyor (zaten süreli)", "Red light on (already timed)"], false]], "Dış dünyaya güvenen her bekleyiş bir gün cevapsız kalır.", "Every wait that relies on the outside world will one day get no answer."),
Q("Zaman aşımı kaç saniye olmalı?", "How long should the timeout be?", [["Normal sürenin 2–3 katı: önce ölç, sonra yaz", "2–3 times the normal duration: measure first, then write it"], ["Hep 1 saniye", "Always 1 second"], ["Olabildiğince uzun, 1 saat", "As long as possible, an hour"], ["Rastgele", "Random"]], "Kapı normalde 4 saniyede kapanıyorsa 10 saniye. Çok kısa: boşuna alarm. Çok uzun: motor yanar.", "If the door closes in 4 seconds, use 10. Too short: false alarms. Too long: a burnt motor."),
O("Karttan cevap bekleyen durum.", "A state that waits for a reply.", [["Duruma girince mesajı gönder, saati not al", "On entry send the message and note the time"], ["Cevap geldiyse işle, HAZIR'a geç", "If a reply came, process it and go to READY"], ["100 ms geçtiyse yeniden gönder, deneme sayısını artır", "After 100 ms send again and count the try"], ["3 denemede de cevap yoksa HATA'ya geç", "After 3 tries without a reply go to ERROR"]], "“Bekle, yeniden dene, vazgeç”: internetin de tekneyle konuşmanın da kalıbı.", "“Wait, retry, give up”: the pattern behind the internet and behind talking to a boat.")
], { games: "fsm1 rtos0" });

LX("dm3", ["Girerken, sürerken, çıkarken", "On entry, during, on exit"],
["Motorun açık unutulmasını imkânsız hâle getirmek.", "Making it impossible to leave a motor running by accident."],
["Durumdan çıkmanın üç yolu varsa motoru üç yerde kapatma. **Çıkışta** kapat.", "If a state has three exits, do not turn the motor off in three places. Do it **on exit**."], [
I("Odaya girerken ışığı açarsın, çıkarken kapatırsın. İçerideyken sürekli düğmeye basmazsın.\nDurumların da üç ânı var. **Giriş**: bir kez (motoru aç, saati not al). **Sürerken**: her turda (sensöre bak). **Çıkış**: bir kez (motoru kapat).", "You switch the light on when entering a room and off when leaving. You do not keep pressing the switch while inside.\nStates have three moments too. **Entry**: once (motor on, note the time). **During**: every pass (check the sensor). **Exit**: once (motor off).", { h: ["Işığı açmak ve kapatmak", "Switching the light on and off"] }),
I("Asansör kapısı. Düğmeye bas, kapanırken araya elini koy, acil durdurmayı dene. Sarı kutu hangi durumda olduğunu gösterir.", "A lift door. Press the button, put your hand in while it closes, try the emergency stop. The yellow box is the current state.", { h: ["Kapıyla oyna", "Play with the door"], sim: "kapi" }),
V("Bu iş hangi âna ait?", "Which moment does this belong to?", ["Giriş ya da çıkış", "Entry or exit"], ["Sürerken", "During"], [[["Motoru açmak", "Turning the motor on"], true], [["Engel sensörüne bakmak", "Checking the obstacle sensor"], false], [["Saati not almak", "Noting the time"], true], [["Kapı kapandı mı diye bakmak", "Checking whether the door is shut"], false], [["Motoru kapatmak", "Turning the motor off"], true]], "Bir kez yetiyorsa giriş ya da çıkış, dünya değişebiliyorsa sürerken.", "Once is enough: entry or exit. The world may change: during."),
Walk("Bütün geçişler tek kapıdan: `gec()`.", "Every transition goes through one door: `gec()`.", c`
void cikis(Durum d) {
  if (d == ACILIYOR) motor(0);
  if (d == KAPANIYOR) motor(0);
}
void giris(Durum d) {
  if (d == ACILIYOR) motor(+1);
  if (d == KAPANIYOR) motor(-1);
}
void gec(Durum yeni) {
  cikis(durum);
  durum = yeni;
  t0 = millis();
  giris(yeni);
}`, [
  ["9", ["Kapı kapanıyor, araya el girdi. `gec(ACILIYOR)` çağrıldı.", "The door is closing and a hand appears. `gec(ACILIYOR)` (opening) is called."], { v: "durum=KAPANIYOR", p: "motor=1" }],
  ["10", ["Önce **eski** durumun çıkış işi.", "First the exit work of the **old** state."], { v: "durum=KAPANIYOR", p: "motor=1" }],
  ["3", ["Kapanma motoru durdu. Nereye gidildiği önemli değil, hep durur.", "The closing motor stops. Wherever we go next, it always stops."], { v: "durum=KAPANIYOR", p: "motor=0" }],
  ["11-12", ["Durum değişti, saat not alındı.", "The state changes, the time is noted."], { v: "durum=ACILIYOR", p: "motor=0" }],
  ["13", ["Yeni durumun giriş işi: motor ters yöne.", "Entry work of the new state: motor the other way."], { v: "durum=ACILIYOR", p: "motor=1" }],
  ["6", ["Kapı açılıyor. El kurtuldu.", "The door opens. The hand is safe."], { v: "durum=ACILIYOR", p: "motor=1" }]]),
Q("Kapanma durumundan üç çıkış var: kapandı, engel, acil dur. Motoru kapatan satır kaç yerde yazılmalı?", "The closing state has three exits: closed, obstacle, emergency. In how many places should the motor-off line be written?", [["1: çıkış işinde", "1: in the exit work"], ["3: her geçişte ayrı", "3: at every transition"], ["0", "0"], ["4", "4"]], "Üç yere yazarsan bir gün dördüncü geçişi ekler ve birini unutursun.", "Write it three times and one day you add a fourth transition and forget it."),
B("Kapı motoru sürekli “tık tık” ediyor. Sürerken yapılmaması gereken satır?", "The door motor keeps clicking. Which line does not belong in “during”?", c`
case ACILIYOR:
  motor(0);
  motor(+1);
  if (tamAcik()) gec(ACIK);
  break;`, 2, "Her turda kapatıp açıyor. Bu iki satır girişte bir kez yapılmalı.", "It switches off and on at every pass. That belongs in the entry work, once."),
F("Acil durdurma her durumda çalışsın. Yeri neresi?", "The emergency stop must work in every state. Where does it go?", c`
void loop() {
  if (‹acil()› && durum != KILITLI) ‹gec(KILITLI)›;
  ‹switch› (durum) {
    // ... durumlar
  }
}`, ["case", "delay(100)", "gec(ACIK)"], "switch'ten önce tek satır. Her durumun içine ayrı yazsaydın sekiz kopya olurdu.", "One line before the switch. Written inside every state it would be eight copies."),
Q("Acil düğmesi bırakıldı. Kapı ne yapmalı?", "The emergency button is released. What should the door do?", [["KILITLI'de kalmalı, biri bilerek kilidi açana kadar", "Stay in KILITLI (locked) until someone releases it on purpose"], ["Kaldığı yerden kapanmaya devam etmeli", "Carry on closing where it left off"], ["Tam hızla açılmalı", "Open at full speed"], ["Rastgele", "Something random"]], "Acil durumdan kendiliğinden çıkan makine tehlikelidir. Sanayide kural budur: ayrı bir “reset” gerekir.", "A machine that leaves an emergency by itself is dangerous. Industry requires a separate reset."),
W("Giriş ve çıkış işleri hangi sırayla yazılır?", "In which order do the entry and exit messages print?", "g1c1g2c2g3", "Her geçişte önce eskinin çıkışı, sonra yeninin girişi.", "At each transition the old state's exit first, then the new one's entry.", { c: c`
int d = 0;
for (int yeni = 1; yeni <= 3; yeni++) {
  if (d) printf("c%d", d);
  d = yeni;
  printf("g%d", d);
}`, run: 1 }),
O("Düğme → açıl → bekle → kapan. Kapının olayları.", "Button → open → wait → close. The door's events.", [["Düğmeye basıldı: ACILIYOR", "Button pressed: opening"], ["Üst sınır anahtarı: ACIK", "Open limit switch: open"], ["3 saniye geçti: KAPANIYOR", "3 seconds passed: closing"], ["Engel görüldü: yeniden ACILIYOR", "Obstacle seen: opening again"], ["Engel kalktı, süre doldu: KAPANIYOR", "Obstacle gone, time is up: closing"], ["Alt sınır anahtarı: KAPALI", "Closed limit switch: closed"]], "Bu, bindiğin her asansörün içindeki program.", "This is the program inside every lift you ride.")
], { games: "fsm1 fsm2" });

LX("dm4", ["Baştan sona: teknenin su pompası", "Start to finish: the boat's bilge pump"],
["İstekten çalışan koda. Bu sefer kararları sen veriyorsun.", "From requirement to working code. This time you make the decisions."],
["Sensör dalgada titrer. Tek ölçümle karar verme.", "The sensor jitters in the waves. Do not decide on one reading."], [
I("**İstek (tekneciden):** “Dipte su birikince pompa çalışsın. Su bitince dursun. Ama motoru yakma.”\nBu cümlede üç gizli soru var. Ne kadar su “birikme”? Dalgada sensör ıslanıp kuruyunca? Pompa çalışıyor ama su **azalmıyorsa**?", "**Request (from the boat owner):** “Run the pump when water collects. Stop when it is gone. And do not burn the motor.”\nThree questions hide in that sentence. How much water is “collects”? What if waves wet and dry the sensor? What if the pump runs and the water does **not** go down?", { h: ["Gizli sorular", "The hidden questions"] }),
M("Hangi durumlara ihtiyacın var?", "Which states do you need?", 4, [["KURU: pompa kapalı, sensör izleniyor", "DRY: pump off, watching the sensor"], ["EMIN_OL: su görüldü, 2 saniye bekleniyor", "CONFIRM: water seen, waiting 2 seconds"], ["POMPALA: pompa açık", "PUMP: pump on"], ["TIKALI: 60 saniyede bitmedi, dinlen ve haber ver", "BLOCKED: not done in 60 seconds, rest and report"], ["SENSOR_OKU: her ölçüm için", "READ_SENSOR: for every reading"], ["LED_YAK: ışığı açmak için", "LED_ON: for turning a light on"]], "“Oku” ve “yak” sürerken yapılan işlerdir, durum değildir. Durum, makinenin **beklediği** yerdir.", "“Read” and “light” are actions, not states. A state is where the machine **waits**."),
T("Geçiş tablosunu tamamla. Süreleri sen yaz (saniye).", "Complete the transition table. Write the times (seconds).", [[["Durum", "State"], ["Olay", "Event"], ["Yeni", "Next"], ["Süre", "Time"]], ["KURU", ["su var", "water"], "EMIN_OL", ["hemen", "at once"]], ["EMIN_OL", ["hâlâ su var", "still water"], "POMPALA", [_(2, 0), "s"]], ["POMPALA", ["su bitti", "no water"], "KURU", ["hemen", "at once"]], ["POMPALA", ["bitmiyor", "not going down"], "TIKALI", [_(60, 0), "s"]]], "Süreler istekten geldi: 2 saniye emin olmak, 60 saniye motoru korumak için.", "The times come from the requirement: 2 seconds to be sure, 60 to protect the motor."),
Q("EMIN_OL durumunda su **kayboldu** (dalgaydı). Nereye?", "In EMIN_OL (confirm) the water **disappears**; it was a wave. Where to?", [["KURU'ya geri dön", "Back to KURU (dry)"], ["POMPALA", "To POMPALA (pump)"], ["TIKALI", "To TIKALI (blocked)"], ["EMIN_OL'da kal", "Stay in EMIN_OL"]], "Tabloda yazmıyordu. Tablo kurmanın faydası bu: boş hücre, düşünmediğin durumdur.", "It was not in the table. That is why tables help: an empty cell is a case you had not thought of."),
Walk("Kod. Tabloyla yan yana oku.", "The code. Read it next to the table.", c`
switch (durum) {
case KURU:
  if (su()) gec(EMIN_OL);
  break;
case EMIN_OL:
  if (!su()) gec(KURU);
  else if (ne() > 2000) gec(POMPALA);
  break;
case POMPALA:
  if (!su()) gec(KURU);
  else if (ne() > 60000) gec(TIKALI);
  break;
case TIKALI:
  if (ne() > 300000) gec(POMPALA);
  break;
}`, [
  ["2-3", ["Dalga geldi, sensör ıslandı.", "A wave wets the sensor."], { v: "su=1 durum=EMIN_OL ne=0", p: "pompa|pump=0" }],
  ["5-6", ["0,4 saniye sonra kurudu. Pompa hiç çalışmadı. **Dalga elendi.**", "0.4 seconds later it is dry. The pump never ran. **The wave was filtered out.**"], { v: "su=0 durum=KURU ne=400", p: "pompa|pump=0" }],
  ["7", ["Bu sefer su 2 saniye kaldı. Gerçek.", "This time the water stays 2 seconds. It is real."], { v: "su=1 durum=POMPALA ne=2001", p: "pompa|pump=1" }],
  ["10-11", ["Pompa çalışıyor ama su bitmiyor. 60 saniye geçti.", "The pump runs but the water stays. 60 seconds pass."], { v: "su=1 durum=TIKALI ne=60001", p: "pompa|pump=0 alarm=1" }],
  ["13-14", ["5 dakika dinlen, motor soğusun, yeniden dene.", "Rest 5 minutes, let the motor cool, try again."], { v: "su=1 durum=POMPALA ne=300001", p: "pompa|pump=1" }]]),
W("Dalgalı deniz: 1 = ıslak, her hane 1 saniye. Pompa kaç kez çalışmaya başlar?", "Rough sea: 1 = wet, each digit is a second. How many times does the pump start?", "1", "Yalnız ortadaki uzun ıslaklık 2 saniyeyi aşar. Tek tek 1'ler dalgadır.", "Only the long wet stretch passes 2 seconds. The single 1s are waves.", { c: c`
const char *su = "0100101111110010";
int islak = 0, pompa = 0, basla = 0;
for (int i = 0; su[i]; i++) {
  if (su[i] == '1') islak++;
  else { islak = 0; pompa = 0; }
  if (islak > 2 && !pompa) { pompa = 1; basla++; }
}
printf("%d", basla);`, run: 1 }),
Q("Sensörün kablosu koptu, hep “kuru” okuyor. Tekne batıyor. Tasarımda ne eksik?", "The sensor's wire breaks and it always reads “dry”. The boat is sinking. What did the design miss?", [["Sensörün sağlam olduğunu anlayan bir kontrol: ikinci sensör ya da kopuk kabloyu “ıslak” sayan bağlantı", "A way to know the sensor is alive: a second sensor, or wiring that reads “wet” when cut"], ["Daha hızlı işlemci", "A faster processor"], ["Daha büyük pompa", "A bigger pump"], ["Daha çok durum", "More states"]], "Buna güvenli arıza denir: kablo koparsa pompa boşuna çalışsın ama tekne batmasın.", "This is called failing safe: if the wire breaks, let the pump run for nothing rather than let the boat sink."),
O("Bu makineyi masada nasıl sınarsın?", "How do you test this machine on the bench?", [["Sensör yerine bir anahtar koy", "Replace the sensor with a switch"], ["Kısa kısa bas: pompa çalışmamalı", "Tap briefly: the pump must stay off"], ["3 saniye bas: pompa çalışmalı", "Hold 3 seconds: the pump must run"], ["Basılı tut: 60 saniyede TIKALI olmalı", "Keep holding: BLOCKED after 60 seconds"], ["Hepsi geçince gerçek sensörü tak", "When all pass, fit the real sensor"]], "Süreleri sınarken 60 yerine 6 saniye yaz; her denemede bir dakika bekleme.", "While testing write 6 seconds instead of 60, so you do not wait a minute every time."),
Q("Aynı kartta pompa, ışıklar ve telsiz var. Üç durum makinesini nasıl çalıştırırsın?", "One board runs the pump, the lights and the radio. How do you run three state machines?", [["loop içinde sırayla: `pompa(); isik(); telsiz();` hiçbiri beklemez", "In turn inside loop: `pump(); lights(); radio();` none of them waits"], ["Üç kart alırım", "Buy three boards"], ["Hepsini tek switch'e yazarım", "Write everything in one switch"], ["Her birine `delay` koyarım", "Give each a `delay`"]], "4 × 4 × 4 = 64 durumluk tek switch yerine 4'er durumlu üç küçük makine. İşler büyüyünce sıradaki bölüm: FreeRTOS görevleri.", "Three small machines of 4 states instead of one switch with 64. When it grows further, the next unit: FreeRTOS tasks.")
], { games: "fsm2 rover2" });

// ===== FreeRTOS =====
unitBefore(t, "Veri yapıları", "Görevlerle düşünmek: FreeRTOS", "Thinking in tasks: FreeRTOS", "Önce ne hazırlanır, hangi iş görev olur, değişken kimindir: satır satır.", "What to prepare first, which work becomes a task, who owns a variable: line by line.", { img: "u-rtos", sy: "cekirdek", lv: 2 });
Intro(t, "Görevlerle düşünmek: FreeRTOS", "tanrt", ["Tanıtım: tek mutfak, çok aşçı", "Introduction: one kitchen, many cooks"],
["Tek işlemci, beş iş. Hepsi aynı anda çalışıyormuş gibi nasıl görünür?", "One processor, five jobs. How do they seem to run at once?"], [
I("1997'de Mars'a inen Pathfinder birkaç gün sonra kendi kendine yeniden başlamaya başladı. Donanım sağlamdı. Sorun, önemsiz bir görevin önemli bir görevi bekletmesiydi.\nMühendisler hatayı Dünya'da taklit edip düzeltmeyi Mars'a **radyoyla** gönderdi. Bu bölümde o hatayı yapmamayı öğreneceksin.", "In 1997 the Pathfinder lander on Mars began restarting itself after a few days. The hardware was fine. An unimportant task was holding up an important one.\nEngineers reproduced the fault on Earth and **radioed** the fix to Mars. In this unit you learn not to make that mistake.", { h: ["Mars'taki hata", "The bug on Mars"] }),
I("Mutfakta bir ocak var ama üç aşçı: biri çorbayı karıştırıyor, biri salata yapıyor, biri kapıya bakıyor. Ocak sırayla paylaşılıyor ve en acil işi olan öne geçiyor.\nOcak **işlemci**, aşçılar **görev** (task), sırayı belirleyen şef de **zamanlayıcı** (scheduler). FreeRTOS işte bu şeftir.", "The kitchen has one stove and three cooks: one stirs the soup, one makes salad, one answers the door. They take turns at the stove and the most urgent goes first.\nThe stove is the **processor**, the cooks are **tasks** and the chef who decides the order is the **scheduler**. FreeRTOS is that chef.", { h: ["Bir ocak, üç aşçı", "One stove, three cooks"], circ: "x_task" }),
...Words(
  [["Görev (task)", "Task"], ["Kendi sonsuz döngüsü ve kendi küçük belleği olan iş.", "A job with its own endless loop and its own small memory."], ["Kendi döngüsü olan iş", "A job with its own loop"]],
  [["Öncelik", "Priority"], ["İki görev aynı anda hazırsa kim çalışır? Büyük sayı kazanır.", "When two tasks are ready, who runs? The bigger number wins."], ["Kim önce çalışır?", "Who runs first?"]],
  [["Kuyruk", "Queue"], ["Görevlerin birbirine veri bıraktığı güvenli kutu sırası.", "A safe line of boxes where tasks leave data for each other."], ["Görevler arası posta", "Mail between tasks"]],
  [["Mutex", "Mutex"], ["Tek anahtarlı kapı. Anahtar kimdeyse o kullanır.", "A door with one key. Whoever holds it may use the thing inside."], ["Tek anahtarlı kapı", "A door with one key"]]),
Q("RTOS'taki “gerçek zamanlı” ne demek?", "What does “real-time” mean in RTOS?", [["İşin söz verilen süre içinde bitmesi", "The job finishes within the promised time"], ["Çok hızlı çalışmak", "Running very fast"], ["Saatin doğru olması", "The clock being correct"], ["İnternete bağlı olmak", "Being connected to the internet"]], "Hava yastığı “ortalama hızlı” olamaz; her seferinde on milisaniyeler içinde açılmalı.", "An airbag cannot be fast on average; it must open within tens of milliseconds every single time."),
V("Bu projede FreeRTOS'a gerek var mı?", "Does this project need FreeRTOS?", ["Gerek var", "Yes"], ["loop yeter", "loop is enough"], [[["Yalnız LED yakıp söndüren süs", "A decoration that blinks an LED"], false], [["Aynı anda kontrol, telsiz, ekran ve kayıt yapan tekne", "A boat doing control, radio, display and logging"], true], [["Sıcaklık yazan termometre", "A thermometer that prints a value"], false], [["Uzun ağ işleri varken motoru 100 Hz süren robot", "A robot driving motors at 100 Hz during long network jobs"], true]], "Araç, sorun ortaya çıkınca seçilir. Bir LED için RTOS kurmak çivi için vinç çağırmaktır.", "Choose the tool when the problem appears. An RTOS for one LED is a crane for a nail.")
]);

LX("rt1", ["Önce kâğıt: hangi işler görev olur?", "Paper first: which jobs become tasks?"],
["Koda başlamadan önce doldurulan tablo. Zor kararların hepsi burada.", "The table you fill before coding. All the hard decisions live here."],
["Her fonksiyonu görev yapma. **Temposu ve acelesi** farklı olan işleri ayır.", "Do not make every function a task. Separate jobs with a different **pace and urgency**."], [
I("Tekne kontrolcüsü yazacağız. İstek: “Pusulayı oku, rotada tut, telsizden komut al, ekrana durum yaz, her şeyi karta kaydet.”\nİlk hareket klavyeye sarılmak değil. Her iş için dört soru: **Ne sıklıkta? Ne kadar sürer? Geç kalırsa ne olur? Kime veri verir?**", "We will write a boat controller. The request: “Read the compass, hold the course, take radio commands, show status on a screen, log everything to a card.”\nThe first move is not the keyboard. For every job ask four things: **How often? How long? What if it is late? Who gets its data?**", { h: ["Dört soru", "Four questions"], circ: "x_task" }),
T("Her işin işlemciyi ne kadar meşgul ettiğini bul (süre ÷ periyot).", "Find how much each job loads the processor (time ÷ period).", [[["İş", "Job"], ["Periyot", "Period"], ["Süre", "Time"], ["Yük", "Load"]], [["Pusula", "Compass"], "10 ms", "1 ms", [_(10, 0), "%"]], [["Rota kontrolü", "Course control"], "20 ms", "4 ms", [_(20, 0), "%"]], [["Ekran", "Display"], "200 ms", "30 ms", [_(15, 0), "%"]], [["Kayıt", "Logging"], "1000 ms", "50 ms", [_(5, 0), "%"]]], "Toplam yüzde 50. Yüzde 70'in üstünde sıkışma başlar.", "50 percent in all. Above about 70 percent things get tight."),
I("**Önceliği kim alır?** En önemli olan değil, **en az bekleyebilen**.\nKayıt önemlidir ama yarım saniye bekleyebilir. Pusula 10 ms bekleyemez, sonraki ölçüm gelir. Kural: periyodu kısa olan yüksek öncelik alır. Büyük sayı, yüksek öncelik demektir.", "**Who gets priority?** Not the most important one, but the one that **can wait the least**.\nLogging matters, yet it can wait half a second. The compass cannot wait 10 ms, the next reading arrives. The rule: the shorter the period, the higher the priority. In FreeRTOS a bigger number means higher.", { h: ["En önemli değil, en aceleci", "Not the most important, the most urgent"] }),
O("Görevleri en yüksek öncelikten en düşüğe sırala.", "Order the tasks from highest to lowest priority.", [["Pusula okuma, 10 ms", "Compass reading, 10 ms"], ["Rota kontrolü, 20 ms", "Course control, 20 ms"], ["Telsiz komutları, 50 ms", "Radio commands, 50 ms"], ["Ekran, 200 ms", "Display, 200 ms"], ["Karta kayıt, 1000 ms", "Logging to card, 1000 ms"]], "Buna “rate monotonic” denir; elli yıllık ve hâlâ en iyi başlangıç noktası.", "It is called rate monotonic; fifty years old and still the best starting point."),
I("İki görevi oynat. Sarı taralı bloklar geç kalan kontrol işi. Kutucuk ekran işini öne alır.", "Play with two tasks. The hatched blocks are late control jobs. The box gives the display priority.", { h: ["Önceliği yanlış verince", "When priority is wrong"], sim: "gorev" }),
Tune("Kontrol işi 10 ms'de bir 3 ms çalışıyor. Ekran işi **en az 20 ms**. Kontrol **hiç gecikmesin**.", "Control runs 3 ms every 10 ms. The display job takes **at least 20 ms**. Control must **never be late**.", "gorev", (p, s, m) => p.pc != 10 ? ["Kontrol periyodunu 10 ms yap.", "Set the control period to 10 ms."] : p.cc != 3 ? ["Kontrol işini 3 ms yap.", "Set the control work to 3 ms."] : p.ce < 20 ? ["Ekran işi en az 20 ms olmalı.", "The display job must be at least 20 ms."] : m.m(s).late ? [`Kontrol ${m.m(s).late} kez geç kaldı.`, `Control was late ${m.m(s).late} times.`] : true, { pc: 10, cc: 3, ce: 20, up: false }, "Ekran 20 ms sürse de kontrol gelince işlemciyi ona bırakır. Buna öncelikli kesme (preemption) denir.", "The display takes 20 ms, but it gives up the processor whenever control needs it. That is preemption."),
V("Bu iş kendi görevini hak ediyor mu?", "Does this deserve its own task?", ["Kendi görevi", "Own task"], ["Bir görevin içinde fonksiyon", "A function inside a task"], [[["Telsizden gelen baytları beklemek", "Waiting for radio bytes"], true], [["Dereceyi radyana çevirmek", "Converting degrees to radians"], false], [["SD karta yazmak (bazen 100 ms takılır)", "Writing to the SD card (may stall 100 ms)"], true], [["PID hesabı", "The PID calculation"], false], [["20 ms'de bir motorları sürmek", "Driving motors every 20 ms"], true]], "Görev olmak bir şeyi **beklemekle** ilgilidir. Beklemeyen hesap, fonksiyondur.", "Being a task is about **waiting** for something. A calculation that never waits is a function."),
Q("Bir arkadaşın 23 görev açmış, her sensöre ve her LED'e bir tane. Sorun?", "A friend created 23 tasks, one per sensor and LED. What is the problem?", [["Her görev yığın belleği yer, aralarındaki veri paylaşımı içinden çıkılmaz olur", "Each takes stack memory, and sharing data between them becomes a maze"], ["FreeRTOS en çok 5 görev açar", "FreeRTOS allows 5 tasks at most"], ["LED'ler sönük yanar", "The LEDs get dim"], ["Sorun yok", "None"]], "Küçük bir araç için 4–7 görev çoğu zaman yeter. Aynı tempodaki sensörler tek görevde okunur.", "A small vehicle usually needs 4–7. Sensors with the same pace are read in one task."),
N("Pusula 1 ms, kontrol 4 ms, ikisi aynı anda hazır, pusula öncelikli. Kontrol en erken kaç ms sonra biter?", "The compass takes 1 ms and control 4 ms. Both become ready together and the compass has priority. After how many ms does control finish?", 5, 0, "ms", "Önce 1 ms pusula, sonra 4 ms kontrol. 20 ms'lik süresine rahat yetişir.", "First 1 ms of compass, then 4 ms of control. Easily within its 20 ms.")
], { games: "rtos0 rtos1" });

LX("rt2", ["Görevi yazmak", "Writing a task"],
["Her görevin üç bölümü var: hazırlık, sonsuz döngü, bekleme.", "Every task has three parts: preparation, endless loop, waiting."],
["Görev fonksiyonu asla **bitmez**. `return` yazarsan sistem çöker.", "A task function never **ends**. A `return` crashes the system."], [
I("Arduino'da `setup` ve `loop` vardı. FreeRTOS'ta **her görevin kendi setup'ı ve kendi loop'u** vardır.\nFonksiyonun üst kısmı bir kez çalışır (hazırlık). Sonra `for (;;)` gelir: sonsuz döngü. Döngünün içinde mutlaka bir **bekleme** olur, yoksa düşük öncelikli görevlere hiç sıra gelmez.", "Arduino had `setup` and `loop`. In FreeRTOS **every task has its own setup and its own loop**.\nThe top of the function runs once (preparation). Then comes `for (;;)`, the endless loop. Inside there must be a **wait**, or lower tasks never get a turn.", { h: ["Her görevin kendi loop'u", "A loop for every task"] }),
Walk("20 ms'de bir çalışan kontrol görevi.", "A control task that runs every 20 ms.", c`
void kontrolGorevi(void *arg) {
  TickType_t son = xTaskGetTickCount();
  float integral = 0;
  for (;;) {
    float aci = pusulaOku();
    motorSur(hesapla(aci, &integral));
    vTaskDelayUntil(&son,
                    pdMS_TO_TICKS(20));
  }
}`, [
  ["1", ["Görev sıradan bir fonksiyondur. `arg` ile ona açılışta bir şey verebilirsin.", "A task is an ordinary function. `arg` lets you hand it something at start."], {}],
  ["2-3", ["**Hazırlık, bir kez.** Saati not al. `integral` bu görevin kendi kutusu, başkası göremez.", "**Preparation, once.** Note the time. `integral` is this task's own box; nobody else can see it."], { v: "son=1000 integral=0" }],
  ["4-6", ["Sonsuz döngü: oku, hesapla, sür. 3 ms sürdü.", "The endless loop: read, compute, drive. It took 3 ms."], { v: "tick=1003 son=1000 integral=0.4" }],
  ["7-8", ["“1020'ye kadar uyandırma.” İşlemci bu 17 ms'yi **başka görevlere** verir.", "“Do not wake me until 1020.” The processor gives those 17 ms to **other tasks**."], { v: "tick=1003 son=1020 integral=0.4" }],
  ["4-5", ["1020'de uyandı. İş 3 ms de sürse 5 ms de sürse uyanış hep 20'nin katında.", "Awake at 1020. Whether the work took 3 ms or 5, waking always lands on multiples of 20."], { v: "tick=1020 son=1020 integral=0.4" }]]),
Q("`vTaskDelay(20)` ile `vTaskDelayUntil(&son, 20)` farkı?", "What is the difference between `vTaskDelay(20)` and `vTaskDelayUntil(&son, 20)`?", [["Biri işten **sonra** 20 bekler, öbürü periyodu sabit tutar", "One waits 20 **after** the work, the other keeps the period fixed"], ["Hiçbiri", "None"], ["İkincisi işlemciyi meşgul eder", "The second keeps the processor busy"], ["İlki daha doğru", "The first is more accurate"]], "İş 3 ms sürerse `vTaskDelay` ile periyot 23 ms olur ve her turda kayar.", "If the work takes 3 ms, `vTaskDelay` gives a 23 ms period, and it drifts."),
P("`xTaskCreate(kontrolGorevi, \"kontrol\", 256, NULL, 3, NULL)` Eşle.", "`xTaskCreate(kontrolGorevi, \"kontrol\", 256, NULL, 3, NULL)` Match.", [["`kontrolGorevi`", ["Çalışacak fonksiyon", "The function to run"]], ["`\"kontrol\"`", ["Hata ararken gördüğün isim", "The name you see while debugging"]], ["`256`", ["Görevin yığın belleği", "The task's stack"]], ["`3`", ["Öncelik", "Priority"]]], "İlk NULL göreve verilen parametre, sonuncusu görevin tutamacı (sonra durdurmak istersen).", "The first NULL is the argument, the last the handle (in case you want to stop it later)."),
N("STM32'de FreeRTOS yığını **kelime** olarak sayar, bir kelime 4 bayt. 256 kaç bayt?", "On an STM32, FreeRTOS counts the stack in **words** of 4 bytes. How many bytes is 256?", 1024, 0, ["bayt", "bytes"], "256 × 4 = 1024. ESP32'nin sürümünde ise sayı doğrudan **bayttır**: 256 yazarsan çöker.", "256 × 4 = 1024. In the ESP32's version the number is **bytes**: write 256 and it crashes."),
B("Bu görev çalışınca ekran ve kayıt görevleri tamamen duruyor. Eksik olan şey hangi satırdan **sonra** gelmeliydi?", "With this task running, the display and logging tasks stop completely. After which line should something have come?", c`
void tuslar(void *arg) {
  for (;;) {
    if (dugme()) olayGonder(BAS);
  }
}`, 3, "Bekleme yok. Öncelikli görev hiç durmadan döner, ötekiler aç kalır. `vTaskDelay(pdMS_TO_TICKS(10));` ekle.", "There is no wait. The high-priority task spins forever and starves the rest. Add `vTaskDelay(pdMS_TO_TICKS(10));`."),
F("Saniyede 5 kez ekran yazan görev.", "A task that updates the display 5 times a second.", c`
void ekranGorevi(void *arg) {
  ekranAc();
  ‹for (;;)› {
    ekranYaz(durum);
    ‹vTaskDelay›(pdMS_TO_TICKS(‹200›));
  }
}`, ["delay", "5", "return"], "1000 ÷ 5 = 200 ms. Hazırlık (`ekranAc`) döngünün üstünde.", "1000 ÷ 5 = 200 ms. The preparation (`ekranAc`) sits above the loop."),
Q("Görevin işi bitti, artık gerekmiyor. Ne yazarsın?", "A task's work is finished for good. What do you write?", ["`vTaskDelete(NULL);`", "`return;`", "`break;`", "`exit(0);`"], "NULL “beni sil” demektir. `return` ile çıkarsan işlemci nereye döneceğini bilmez.", "NULL means “delete me”. After a `return` the processor does not know where to go."),
V("Görev fonksiyonunda doğru mu?", "Is this right in a task function?", ["Doğru", "Right"], ["Yanlış", "Wrong"], [[["Sensörü `for (;;)` öncesinde bir kez başlatmak", "Starting the sensor once before `for (;;)`"], true], [["500 baytlık diziyi 256 baytlık yığında açmak", "Opening a 500-byte array on a 256-byte stack"], false], [["Döngüde `vTaskDelayUntil` kullanmak", "Using `vTaskDelayUntil` in the loop"], true], [["Süre tutmak için boş `while` döndürmek", "Spinning an empty `while` to pass time"], false], [["Aynı fonksiyondan iki görev açmak", "Creating two tasks from one function"], true]], "Aynı fonksiyon, farklı `arg`: sol motor görevi ve sağ motor görevi.", "One function, different `arg`: a left motor task and a right motor task.")
], { games: "rtos1 rtos0" });

LX("rt3", ["Değişken kimin? Yerel, kuyruk, mutex", "Whose variable is it? Local, queue, mutex"],
["İki görev aynı kutuya dokunursa ne olur ve nasıl önlenir?", "What happens when two tasks touch the same box, and how do you prevent it?"],
["Sıra: önce **yerel** yap. Olmuyorsa **kuyruk**. Mecbursan **mutex**.", "In this order: make it **local**. If not, a **queue**. Only if you must, a **mutex**."], [
I("Mutfakta tek not defteri var. Sen “2 yumurta, 1 bardak süt” yazarken kapı çaldı, yarım bıraktın. Öbür aşçı defterdeki **yarım** tarifi okuyup pişirdi.\nİki görev aynı değişkene dokunursa olan budur. Yazan yarıda kesilir, okuyan yarısı eski yarısı yeni bir şey görür.", "The kitchen has one notebook. You were writing “2 eggs, 1 cup of milk” when the door rang, so you stopped half way. The other cook read the **half** recipe and cooked it.\nThat is what happens when two tasks touch one variable. The writer is interrupted and the reader sees half old, half new.", { h: ["Yarım kalan tarif", "The half-written recipe"] }),
I("Bir değişkeni nereye koyacağına üç soruyla karar ver:\n1. Yalnız **bir görev** mi kullanıyor? → Görevin içinde **yerel**.\n2. Biri üretip öbürü mü tüketiyor? → **Kuyruk**.\n3. İkisi de aynı şeyi (ekran, I2C hattı) mi kullanıyor? → **Mutex**.", "Decide where a variable lives with three questions:\n1. Does only **one task** use it? → **Local**, inside the task.\n2. Does one produce and another consume? → A **queue**.\n3. Do both use the same thing (a display, an I2C bus)? → A **mutex**.", { h: ["Üç soru", "Three questions"], circ: "x_task" }),
Walk("Pusula görevi üretir, kontrol görevi tüketir.", "The compass task produces, the control task consumes.", c`
QueueHandle_t q;   // Olcum tasir

void pusula(void *arg) {
  for (;;) {
    Olcum o = { pusulaOku(), millis() };
    xQueueSend(q, &o, 0);
    vTaskDelay(pdMS_TO_TICKS(10));
  }
}
void kontrol(void *arg) {
  Olcum o;
  for (;;) {
    xQueueReceive(q, &o, portMAX_DELAY);
    motorSur(o.aci);
  }
}`, [
  ["12-13", ["Kontrol görevi kuyruğa baktı: boş. **Uyudu.** İşlemciyi hiç yormuyor.", "Control looks in the queue: empty. It **sleeps** and costs no processor time."], { v: "kuyruk|queue=[] kontrol|control=uyuyor|asleep" }],
  ["5", ["Pusula görevi ölçtü. `o` onun **yerel** kutusu.", "The compass task measures. `o` is its **local** box."], { v: "o=31.5 kuyruk|queue=[] kontrol|control=uyuyor|asleep" }],
  ["6", ["Kuyruğa ölçümün **kopyası** kondu. Yarım ölçüm diye bir şey olamaz.", "A **copy** goes into the queue. There can be no half measurement."], { v: "kuyruk|queue=[31.5] kontrol|control=hazır|ready" }],
  ["13", ["Veri gelince FreeRTOS kontrolü uyandırdı, kopyayı onun `o`'suna koydu.", "Data arrived, so FreeRTOS woke control and copied it into its own `o`."], { v: "kuyruk|queue=[] o=31.5 kontrol|control=çalışıyor|running" }],
  ["14", ["Motor sürüldü. İki görev hiçbir değişkeni paylaşmadı.", "The motor is driven. The two tasks shared no variable at all."], { v: "kuyruk|queue=[] o=31.5" }]]),
V("Bu değişken nerede durmalı?", "Where should this live?", ["Görevin içinde yerel", "Local to the task"], ["Paylaşılan: kuyruk ya da mutex", "Shared: queue or mutex"], [[["PID'in integral toplamı", "The PID's integral sum"], true], [["Pusuladan kontrole giden açı", "The angle from compass to control"], false], [["Ekran görevinin sayfa numarası", "The display task's page number"], true], [["İki görevin de kullandığı I2C hattı", "An I2C bus used by two tasks"], false], [["Döngü sayacı `i`", "A loop counter `i`"], true]], "Yerel değişken bedava korumadır: kimse dokunamaz.", "A local variable is free protection: nobody else can touch it."),
B("Ekranda bazen “Hız: 1Aç:9” gibi karışık yazılar çıkıyor. İki görev de bu fonksiyonu çağırıyor. Kilit hangi satırdan **önce** alınmalı?", "The screen sometimes shows garbled text. Two tasks call this function. Before which line must the lock be taken?", c`
void satirYaz(int y, const char *s) {
  ekranKonum(0, y);
  ekranBas(s);
}`, 2, "Konum ile basma arasında öbür görev araya giriyor. `xSemaphoreTake(kilit, portMAX_DELAY)` en başa, `xSemaphoreGive(kilit)` en sona.", "The other task slips in between position and print. `xSemaphoreTake(lock, portMAX_DELAY)` at the top, `xSemaphoreGive(lock)` at the end."),
F("I2C hattını koru.", "Protect the I2C bus.", c`
if (‹xSemaphoreTake›(i2cKilit, pdMS_TO_TICKS(50))) {
  deger = sensorOku();
  ‹xSemaphoreGive›(i2cKilit);
} else {
  hataSay‹++›;
}`, ["xQueueSend", "vTaskDelete", "--"], "Sonsuza dek beklemek yerine 50 ms ver. Hat takılırsa görev yine yaşar.", "Wait 50 ms instead of forever. If the bus hangs, the task still lives."),
Q("Düşük öncelikli görev anahtarı aldı. Yüksek öncelikli bekliyor. Araya orta öncelikli girip işlemciyi kapıyor. Mars'taki hata buydu. Çözüm?", "A low task holds the key, a high task waits, and a middle task grabs the processor. That was the bug on Mars. The fix?", [["Öncelik mirası: anahtarı tutan, bekleyenin önceliğini ödünç alır", "Priority inheritance: the holder borrows the waiter's priority"], ["Anahtarı atmak", "Throw the key away"], ["Orta görevi silmek", "Delete the middle task"], ["Daha hızlı işlemci", "A faster processor"]], "FreeRTOS'ta `xSemaphoreCreateMutex` bunu kendiliğinden yapar, `xSemaphoreCreateBinary` yapmaz.", "In FreeRTOS `xSemaphoreCreateMutex` does this for you; `xSemaphoreCreateBinary` does not."),
W("Korunmasız sayaç: iki görev aynı anda okur, 1 ekler, yazar. Sonuç kaç?", "An unprotected counter: two tasks read, add 1 and write at the same time. What is the result?", "1", "İkisi de 0 okudu, ikisi de 1 yazdı. Bir artış kayboldu. Buna yarış durumu denir.", "Both read 0 and both wrote 1. One increment was lost. That is a race condition.", { c: c`
int sayac = 0;
int a = sayac;   // gorev A okudu
int b = sayac;   // araya B girdi, o da okudu
sayac = a + 1;   // A yazdi
sayac = b + 1;   // B yazdi
printf("%d", sayac);`, run: 1 }),
Q("Kuyruk doldu, pusula yeni ölçümü koyamıyor. Kontrol için hangisi doğru?", "The queue is full and the compass cannot add a new reading. What is right for control?", [["Tek kutuluk kuyruk ve `xQueueOverwrite`: hep en yeni ölçüm", "A queue of one with `xQueueOverwrite`: always the newest reading"], ["Eskileri sırayla işlemek", "Process the old ones in order"], ["Kuyruğu 1000 yapmak", "Make the queue 1000 long"], ["Ölçmeyi bırakmak", "Stop measuring"]], "Kontrol için 1 saniye önceki açı zararlıdır. Kayıt görevi için ise hiçbirini kaçırmamak gerekir: o zaman uzun kuyruk.", "For control, an angle from a second ago is harmful. A logger must not miss any, so it gets a long queue.")
], { games: "rtos1 rtos2" });

LX("rt4", ["Açılış sırası: önce ne hazırlanır?", "Start-up order: what comes first?"],
["`main` içindeki beş adımın sırası neden öyle, bozulursa ne olur?", "Why the five steps in `main` go in that order, and what breaks otherwise."],
["Kuyruğu görevden **önce** yarat. Görev açılır açılmaz kullanmak ister.", "Create the queue **before** the task. The task wants it the moment it starts."], [
I("Lokanta açılışı: önce elektrik ve gaz, sonra dolaplar ve tabaklar, sonra aşçılar gelir, en son kapı müşteriye açılır. Aşçıyı tabaktan önce çağırırsan boş durur, müşteriyi gazdan önce alırsan rezil olursun.\nÇipte de sıra budur: **donanım, ortak kutular, görevler, zamanlayıcı.**", "Opening a restaurant: first power and gas, then cupboards and plates, then the cooks arrive, and last the door opens. Call the cooks before the plates and they stand idle; let guests in before the gas and it is a disgrace.\nA chip follows the same order: **hardware, shared boxes, tasks, scheduler.**", { h: ["Lokanta açılışı", "Opening a restaurant"], circ: "x_boot" }),
O("`main` içindeki sıra.", "The order inside `main`.", [["Saat ve pinleri ayarla", "Set up the clock and pins"], ["Seri port ve sensörleri başlat", "Start the serial port and sensors"], ["Kuyrukları ve mutex'leri yarat", "Create queues and mutexes"], ["Görevleri yarat", "Create the tasks"], ["`vTaskStartScheduler()` çağır", "Call `vTaskStartScheduler()`"]], "Son satırdan sonra `main` bir daha çalışmaz. Artık şef FreeRTOS'tur.", "After the last line `main` never runs again. FreeRTOS is the chef now."),
Walk("Gerçek bir `main`.", "A real `main`.", c`
int main(void) {
  donanimAc();
  q = xQueueCreate(1, sizeof(Olcum));
  kilit = xSemaphoreCreateMutex();
  if (!q || !kilit) hata();
  xTaskCreate(pusula,  "pus", 256, 0, 4, 0);
  xTaskCreate(kontrol, "kon", 512, 0, 3, 0);
  xTaskCreate(ekran,   "ekr", 512, 0, 1, 0);
  vTaskStartScheduler();
  hata();
}`, [
  ["2", ["Saat, pinler, seri port. Bundan önce hiçbir şey konuşamaz.", "Clock, pins, serial port. Before this nothing can talk."], { v: "kuyruk|queue=yok|none görev|tasks=0" }],
  ["3-4", ["Ortak kutular. Henüz kimse kullanmıyor.", "The shared boxes. Nobody uses them yet."], { v: "kuyruk|queue=var|ready görev|tasks=0" }],
  ["5", ["**Bellek yetmediyse NULL döner.** Şimdi kontrol et, denizde değil.", "**With too little memory you get NULL.** Check it now, not at sea."], { v: "kuyruk|queue=var|ready görev|tasks=0" }],
  ["6-8", ["Üç görev yaratıldı ama hiçbiri **daha çalışmıyor**, sırada bekliyorlar.", "Three tasks exist, but none is **running yet**. They wait in line."], { v: "kuyruk|queue=var|ready görev|tasks=3" }],
  ["9", ["Kapı açıldı. En yüksek öncelikli `pusula` hemen başladı.", "The door opens. `pusula`, the highest priority, starts at once."], { v: "çalışan|running=pusula görev|tasks=3" }],
  ["10", ["Buraya normalde **hiç gelinmez**. Gelindiyse bellek yetmemiştir.", "Normally you **never get here**. If you do, memory ran out."], { v: "çalışan|running=pusula görev|tasks=3" }]]),
B("Kart açılınca hemen çöküyor. Suçlu satır (yeri yanlış olan)?", "The board crashes at once. Which line is in the wrong place?", c`
donanimAc();
xTaskCreate(kontrol, "kon", 512, 0, 3, 0);
vTaskStartScheduler();
q = xQueueCreate(1, sizeof(Olcum));`, 4, "Zamanlayıcıdan sonraki satır hiç çalışmaz. Kontrol görevi var olmayan kuyruktan okumaya çalışır ve çöker.", "The line after the scheduler never runs. Control reads from a queue that does not exist and crashes."),
C("Bu açılış sırasında kuyrukların yaratıldığı adıma dokun.", "Tap the step where the queues are created.", "x_boot", "b2", "Görevlerden önce. Önce kutular, sonra onları kullanacak olanlar.", "Before the tasks. First the boxes, then those who use them."),
Q("Pusula açılışta cevap vermiyor. En iyi tasarım?", "The compass does not answer at start-up. The best design?", [["3 kez dene, olmazsa hata durumunda aç ve kumandaya bildir", "Try 3 times, then start in a fault state and tell the operator"], ["Sonsuza dek bekle", "Wait forever"], ["Yokmuş gibi devam et", "Carry on as if nothing happened"], ["Kartı kapat", "Switch the board off"]], "Pusulasız tekne elle sürülebilir. Tamamen ölü bir kart hiçbir işe yaramaz.", "A boat without a compass can still be steered by hand. A dead board is useless."),
T("Bellek hesabı: çipte 20 KB RAM var (kelime = 4 bayt).", "The memory budget: the chip has 20 KB of RAM (a word is 4 bytes).", [[["Ne", "What"], ["Kelime", "Words"], ["Bayt", "Bytes"]], [["pusula yığını", "compass stack"], "256", [_(1024, 0), ""]], [["kontrol yığını", "control stack"], "512", [_(2048, 0), ""]], [["ekran yığını", "display stack"], "512", [_(2048, 0), ""]], [["Toplam yığın", "All stacks"], "1280", [_(5120, 0), ""]]], "Dörtte biri gitti. Yığınlar RTOS'un en büyük bellek kalemidir.", "A quarter is gone. Stacks are the biggest memory item in an RTOS."),
Q("Yığın boyunu nasıl seçersin?", "How do you choose a stack size?", [["Bol başla, `uxTaskGetStackHighWaterMark` ile en az kaç kaldığını ölç, sonra kıs", "Start generous, measure the least free space with `uxTaskGetStackHighWaterMark`, then trim"], ["Hep 128 yazarım", "Always write 128"], ["Tahmin ederim", "Guess"], ["RAM'in hepsini veririm", "Give it all the RAM"]], "Taşan yığın komşu değişkeni bozar; hata bambaşka bir yerde görünür. En zor bulunan hatalardan.", "An overflowing stack corrupts its neighbour and the fault shows up somewhere else. Among the hardest bugs to find."),
V("Zamanlayıcı başlamadan önce yapılabilir mi?", "Can you do this before the scheduler starts?", ["Yapılır", "Yes"], ["Yapılmaz", "No"], [[["Pin yönlerini ayarlamak", "Setting pin directions"], true], [["Kuyruk yaratmak", "Creating a queue"], true], [["`vTaskDelay` ile beklemek", "Waiting with `vTaskDelay`"], false], [["Görev yaratmak", "Creating a task"], true], [["Kuyruktan `portMAX_DELAY` ile okumak", "Reading a queue with `portMAX_DELAY`"], false]], "Uyumak için seni uyandıracak bir şef gerekir; şef henüz gelmedi.", "To sleep you need a chef who wakes you, and the chef has not arrived.")
], { games: "graf0 rtos1" });

LX("rt5", ["Kesmeden göreve", "From an interrupt to a task"],
["Kesme kapıyı çalar, işi görev yapar.", "The interrupt rings the bell, the task does the work."],
["Kesme içinde yalnız adı **FromISR** ile biten fonksiyonlar çağrılır.", "Inside an interrupt call only functions ending in **FromISR**."], [
I("Kapı zili çalınca aşçı ocağı bırakıp kapıda yarım saat sohbet etmez. Zile bakar, “misafir var” diye not bırakır ve işine döner.\n**Kesme** (ISR) o zildir. Her şeyi durdurur, o yüzden çok kısa olmalı: veriyi al, kuyruğa koy, çık. Uzun işi bir görev yapar.", "When the bell rings a cook does not leave the stove to chat at the door for half an hour. They look, leave a note saying “guest here” and go back.\nAn **interrupt** (ISR) is that bell. It stops everything, so it must be very short: take the data, put it in the queue, leave. A task does the long work.", { h: ["Zil ve not", "The bell and the note"] }),
Walk("Seri porttan bir bayt geldi.", "A byte arrives on the serial port.", c`
void USART2_IRQHandler(void) {
  BaseType_t uyandi = pdFALSE;
  uint8_t b = USART2->DR;
  xQueueSendFromISR(q, &b, &uyandi);
  portYIELD_FROM_ISR(uyandi);
}
void telsiz(void *arg) {
  uint8_t b;
  for (;;) {
    xQueueReceive(q, &b, portMAX_DELAY);
    paketCoz(b);
  }
}`, [
  ["10", ["Telsiz görevi uyuyor. Ekran görevi çalışıyor.", "The radio task sleeps. The display task is running."], { v: "çalışan|running=ekran|display kuyruk|queue=[]" }],
  ["1-3", ["**Bayt geldi!** Donanım her şeyi durdurup buraya atladı. Baytı al.", "**A byte arrives!** The hardware stops everything and jumps here. Take the byte."], { v: "çalışan|running=ISR b=0xA5 kuyruk|queue=[]" }],
  ["4", ["Kuyruğa koy. Bekleyen telsiz görevi hazır oldu, `uyandi` bunu söyledi.", "Put it in the queue. The waiting radio task becomes ready, and `uyandi` (woken) says so."], { v: "çalışan|running=ISR kuyruk|queue=[A5] uyandi=1" }],
  ["5", ["“Daha önemli biri uyandıysa kesmeden çıkınca **doğrudan ona** geç.”", "“If someone more important woke up, go **straight to them** when leaving.”"], { v: "çalışan|running=ISR kuyruk|queue=[A5] uyandi=1" }],
  ["10-11", ["Ekran hâlâ bekliyor, telsiz baytı işliyor. Kesme toplam birkaç mikrosaniye sürdü.", "The display still waits while the radio task handles the byte. The interrupt took a few microseconds."], { v: "çalışan|running=telsiz|radio b=0xA5 kuyruk|queue=[]" }]]),
V("Kesme içinde yapılır mı?", "May you do this inside an interrupt?", ["Yapılır", "Yes"], ["Yapılmaz", "No"], [[["Baytı kuyruğa koymak (FromISR)", "Putting a byte in a queue (FromISR)"], true], [["`printf` ile yazı yazmak", "Printing with `printf`"], false], [["Mutex beklemek", "Waiting for a mutex"], false], [["Sayaç artırmak", "Incrementing a counter"], true], [["Bütün paketi çözüp ekrana basmak", "Parsing a whole packet and drawing it"], false]], "Kesme beklerse bütün sistem bekler.", "If an interrupt waits, the whole system waits."),
B("Sistem rastgele donuyor. Kesmedeki suçlu satır?", "The system freezes at random. Which line in the interrupt is to blame?", c`
void EXTI0_IRQHandler(void) {
  EXTI->PR = 1;
  xQueueSend(q, &olay, portMAX_DELAY);
}`, 3, "Kesme içinde `FromISR` olmayan fonksiyon, üstelik sonsuz beklemeyle. Kuyruk doluysa sistem kilitlenir.", "A function without `FromISR` inside an interrupt, and waiting forever at that. If the queue is full, everything locks."),
F("Düğme kesmesi.", "A button interrupt.", c`
void EXTI0_IRQHandler(void) {
  BaseType_t uyandi = ‹pdFALSE›;
  EXTI->PR = 1;
  ‹xQueueSendFromISR›(q, &olay, &uyandi);
  ‹portYIELD_FROM_ISR›(uyandi);
}`, ["xQueueSend", "vTaskDelay", "NULL"], "Bu dört satır neredeyse her projede aynıdır.", "These four lines look the same in almost every project."),
N("115200 baud'da saniyede 11520 bayt gelir. Her bayt için kesme 2 µs sürüyor. İşlemcinin yüzde kaçı gider? (bir ondalık)", "At 115200 baud 11520 bytes arrive each second. Each interrupt takes 2 µs. What percentage of the processor is that? (one decimal)", 2.3, .05, "%", "11520 × 2 µs = 23 ms, saniyenin yüzde 2,3'ü. 1 Mbaud'da yüzde 20 olurdu: o zaman DMA kullanılır.", "11520 × 2 µs = 23 ms, 2.3 percent of a second. At 1 Mbaud it would be 20 percent, and then you use DMA."),
Q("`portYIELD_FROM_ISR` satırını unuttun. Ne olur?", "You forget the `portYIELD_FROM_ISR` line. What happens?", [["Çalışır ama telsiz görevi bir sonraki tick'e kadar (1 ms) gecikebilir", "It works, but the radio task may be delayed until the next tick (1 ms)"], ["Hiç çalışmaz", "It does not work at all"], ["Çip yanar", "The chip burns"], ["Bayt kaybolur", "The byte is lost"]], "Hata vermeyen, yalnızca bazen geç kalan bir sistem. Bulması en zor türden.", "A system that shows no error, only now and then runs late. The hardest kind to find."),
Q("STM32'de bir kesmenin önceliği çok yüksek ayarlandı (0) ve içinden FreeRTOS fonksiyonu çağrılıyor. Sonuç?", "On an STM32 an interrupt has a very high priority (0) and calls a FreeRTOS function. The result?", [["FreeRTOS kendi listelerini korurken araya girebilir, sistem bozulur", "It may cut in while FreeRTOS protects its own lists, and the system is corrupted"], ["Daha hızlı ve güvenli olur", "Faster and safer"], ["Kesme hiç gelmez", "The interrupt never fires"], ["Hiçbir şey", "Nothing"]], "`configMAX_SYSCALL_INTERRUPT_PRIORITY` değerinden daha acil kesmeler FreeRTOS çağıramaz. CubeMX'in 5 değeri buradan gelir.", "Interrupts more urgent than `configMAX_SYSCALL_INTERRUPT_PRIORITY` may not call FreeRTOS. That is where the 5 in CubeMX comes from."),
O("Bir baytın yolculuğu.", "The journey of one byte.", [["Donanım baytı aldı, kesme bayrağı kalktı", "The hardware has the byte and raises the flag"], ["ISR baytı kuyruğa koydu", "The ISR puts it in the queue"], ["Telsiz görevi uyandı", "The radio task wakes"], ["Paket tamamlandı, komut kuyruğuna yazıldı", "The packet is complete and goes to the command queue"], ["Kontrol görevi yeni hedefi aldı", "The control task takes the new target"]], "Her adım kısa, her adımın sahibi belli.", "Every step is short and has a clear owner.")
], { games: "rtos2 bit1" });

LX("rt6", ["Baştan sona: teknenin beyni", "Start to finish: the boat's brain"],
["Öğrendiğin her şey tek projede. Kararlar senin.", "Everything you learned in one project. You decide."],
["En kötü ânı tasarla: hepsi aynı anda hazır olursa?", "Design for the worst moment: what if everything is ready at once?"], [
I("**İstek:** Tekne rotasını tutsun. Kumandadan komut gelsin. Kumanda 1 saniye susarsa motorlar dursun. Ekranda durum görünsün. Her şey SD karta yazılsın.\nKâğıdı al. Görevleri, tempolarını ve aralarındaki okları çiz. Sonra buraya dön.", "**Request:** The boat holds its course. Commands come from a remote. If the remote is silent for 1 second the motors stop. A screen shows status. Everything is logged to an SD card.\nTake paper. Draw the tasks, their pace and the arrows between them. Then come back.", { h: ["Kâğıt zamanı", "Paper time"] }),
C("Çizimde, hiçbir kuyruğu beklemeden en hızlı çalışması gereken parça hangisi?", "In the drawing, which part must run fastest and never wait?", "x_task", "isr", "Kesme. Kısa, hemen biter, işi göreve bırakır.", "The interrupt. Short, done at once, and it leaves the work to a task."),
P("Veriyi doğru araçla eşle.", "Match the data to the right tool.", [[["Son pusula açısı", "The latest compass angle"], ["1 kutuluk kuyruk, üstüne yaz", "A queue of 1, overwritten"]], [["Kayda gidecek satırlar", "Lines for the log"], ["Uzun kuyruk", "A long queue"]], [["Ekran ve pusulanın paylaştığı I2C", "I2C shared by screen and compass"], "Mutex"], [["PID integrali", "The PID integral"], ["Görevin yerel değişkeni", "A local variable of the task"]]], "Araç, verinin ne istediğine göre seçilir: en yenisi mi, hepsi mi, yoksa sıra mı?", "Pick the tool by what the data needs: the newest, all of it, or turns?"),
Walk("Kalp: kontrol görevi ve kumanda kaybı.", "The heart: the control task and losing the remote.", c`
for (;;) {
  Komut k;
  if (xQueueReceive(komutQ, &k, 0)) {
    hedef = k.aci;
    sonKomut = xTaskGetTickCount();
  }
  bool canli = xTaskGetTickCount()
    - sonKomut < pdMS_TO_TICKS(1000);
  xQueuePeek(aciQ, &aci, 0);
  if (canli) motorSur(pid(hedef - aci));
  else       motorSur(0);
  vTaskDelayUntil(&son, pdMS_TO_TICKS(20));
}`, [
  ["3-6", ["Komut geldi mi? Bekleme süresi 0: yoksa hemen geç. Bu sefer 90 derece geldi.", "Any command? Waiting time 0: if not, move on. This time 90 degrees arrives."], { v: "tick=5000 hedef=90 sonKomut=5000" }],
  ["7-8", ["Son komuttan beri 0 ms geçti: kumanda canlı.", "0 ms since the last command: the remote is alive."], { v: "tick=5000 sonKomut=5000 canli=1" }],
  ["9-10", ["En yeni açıya bak, PID hesapla, motoru sür.", "Look at the newest angle, run the PID, drive the motor."], { v: "hedef=90 aci=82 canli=1", p: "motor=1" }],
  ["12", ["20 ms'lik tempoya kadar uyu.", "Sleep until the next 20 ms beat."], { v: "tick=5003 canli=1", p: "motor=1" }],
  ["3", ["50 tur boyunca komut yok. Kumandanın pili bitti.", "50 rounds without a command. The remote's battery is dead."], { v: "tick=6001 sonKomut=5000", p: "motor=1" }],
  ["7-11", ["1001 ms oldu: `canli` = 0. **Motor durdu.** Kimsenin düğmeye basması gerekmedi.", "1001 ms: `canli` (alive) = 0. **The motor stops.** Nobody had to press anything."], { v: "tick=6001 sonKomut=5000 canli=0", p: "motor=0" }]]),
T("En kötü an: hepsi birden hazır. Her iş kaçıncı ms'de biter? Ekran çalışırken pusula 10 ms'de bir, kontrol 20 ms'de bir araya girer.", "The worst moment: all ready at once. At which ms does each finish? While the display works, the compass cuts in every 10 ms and control every 20 ms.", [[["Görev", "Task"], ["Periyot", "Period"], ["Süre", "Time"], ["Bitiş", "Done at"]], [["Pusula", "Compass"], "10 ms", "1 ms", [_(1, 0), "ms"]], [["Kontrol", "Control"], "20 ms", "4 ms", [_(5, 0), "ms"]], [["Telsiz", "Radio"], "50 ms", "2 ms", [_(7, 0), "ms"]], [["Ekran", "Display"], "200 ms", "30 ms", [_(49, 0), "ms"]]], "Ekran 7. ms'de başlar ve 30 ms ister. Bu arada pusula 4 kez (10, 20, 30, 40), kontrol 2 kez (20, 40) araya girer: 7 + 30 + 4 + 8 = 49. 200 ms'lik süresine rahat yeter.", "The display starts at 7 ms and needs 30. Meanwhile the compass cuts in 4 times (10, 20, 30, 40) and control twice (20, 40): 7 + 30 + 4 + 8 = 49. Well inside its 200 ms."),
Q("SD kart bazen 200 ms takılıyor. Kontrol etkilenir mi?", "The SD card sometimes stalls for 200 ms. Is control affected?", [["Hayır: kayıt en düşük öncelikte ve kendi kuyruğundan yazıyor", "No: logging has the lowest priority and writes from its own queue"], ["Evet, tekne durur", "Yes, the boat stops"], ["Evet, pusula bozulur", "Yes, the compass breaks"], ["SD kart kullanılamaz", "You cannot use an SD card"]], "Takılan yalnız kayıt görevidir. Kuyruğu 200 ms'lik satırı tutacak kadar uzun olmalı.", "Only the logging task stalls. Its queue must be long enough to hold 200 ms of lines."),
N("Kayıt saniyede 50 satır üretiyor. Kart 200 ms takılırsa kuyrukta en az kaç satırlık yer gerekir?", "The log produces 50 lines a second. If the card stalls for 200 ms, how many lines must the queue hold at least?", 10, 0, ["satır", "lines"], "50 × 0,2 = 10. Pay bırak, 20 yap.", "50 × 0.2 = 10. Leave margin and use 20."),
Q("Watchdog'u (bekçi köpeği) kim beslemeli?", "Who should feed the watchdog?", [["Bütün görevlerin “yaşıyorum” dediğini gören tek bir yer", "One place that has seen every task say “alive”"], ["Bir zamanlayıcı kesmesi", "A timer interrupt"], ["En hızlı görev", "The fastest task"], ["Boştaki (idle) görev", "The idle task"]], "Kesme beslerse kontrol görevi ölse bile köpek uyur. Köpek ancak **hepsi** yaşıyorsa beslenmeli.", "If an interrupt feeds it, the dog sleeps even when control is dead. Feed it only when **all** are alive."),
O("Projeyi hangi sırayla kurarsın?", "In which order do you build it?", [["Yalnız LED yakan tek görev: RTOS çalışıyor mu?", "One task blinking an LED: does the RTOS run?"], ["Pusula görevi, seri porta yaz", "The compass task, printing to serial"], ["Kuyruk ve kontrol görevi, motor bağlı değil", "The queue and control task, motor disconnected"], ["Kumanda ve kumanda kaybı testi", "The remote and the lost-remote test"], ["Motoru bağla, tekne kızakta", "Connect the motor with the boat on its stand"], ["Ekran ve kayıt en son", "Screen and logging last"]], "Güvenlik (kumanda kaybı) motordan **önce** gelir.", "Safety (losing the remote) comes **before** the motor."),
M("Denize çıkmadan önce masada neleri bozarsın?", "What do you break on the bench before going to sea?", 4, [["Kumandayı kapat", "Switch the remote off"], ["Pusula kablosunu çek", "Pull the compass cable"], ["SD kartı çalışırken çıkar", "Remove the SD card while running"], ["Bir göreve sonsuz döngü koy, watchdog'u dene", "Put an endless loop in a task to test the watchdog"], ["Tekneyi boyatmak", "Paint the boat"], ["Kodun yorumlarını silmek", "Delete the comments"]], "Arızayı sen seçersen masada görürsün. Seçmezsen onu deniz seçer.", "Choose the fault yourself and you see it on the bench. Otherwise the sea chooses it.")
], { games: "rtos2 rtos1" });
}
