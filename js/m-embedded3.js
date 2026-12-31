// Gömülü: ilk projeler ve C'ye yumuşak giriş / first projects and a gentle way into C
"use strict";
{
const t = TRACKS.find(x => x.id == "g");

addEnd("g-degisken",
V("Bu değer `byte` kutusuna (0–255) sığar mı?", "Does this value fit in a `byte` (0–255)?", ["Sığar", "Fits"], ["Sığmaz", "Does not"], [[["LED parlaklığı: 200", "LED brightness: 200"], true], [["`analogRead` sonucu: 870", "An `analogRead` result: 870"], false], [["Sıcaklık: −5", "Temperature: −5"], false], [["Yüzde olarak pil: 100", "Battery percent: 100"], true], [["Geçen süre: 60000 ms", "Elapsed time: 60000 ms"], false]], "`byte` eksi sayı tutmaz ve 255'te biter.", "A `byte` holds no negatives and ends at 255."),
Q("Kart kaç milisaniyedir açık? Bu sayı için hangi kutu?", "How many milliseconds has the board been on? Which box for that number?", ["`unsigned long`", "`byte`", "`int`", "`bool`"], "`int` Uno'da 32767'de biter, yani 33 saniyede taşar. `unsigned long` 49 gün yeter.", "On the Uno an `int` ends at 32767, so it overflows in 33 seconds. `unsigned long` lasts 49 days."),
C("Değişken kutuların nerede duruyor? O bölüme dokun.", "Where do your variable boxes live? Tap that part.", "x_chip", "ram", "RAM: 2 KB. Kart kapanınca silinir. Programın kendisi flash'ta kalır.", "RAM: 2 KB, wiped when the power goes. The program itself stays in flash."));

// ===== İlk projeler =====
unitBefore(t, "Temeller", "İlk projeler", "First projects", "Beş küçük alet yap: parça seç, bağla, kodla, arızasını bul.", "Build five small devices: pick parts, wire, code, debug.", { img: "u-proje", sy: "kart", lv: 0 });
Intro(t, "İlk projeler", "tan3", ["Tanıtım: mühendis gibi başlamak", "Introduction: starting like an engineer"],
["Beş küçük alet yapacağız. Her birinde bir kez takılacaksın, bu bilerek.", "We build five small devices. You will get stuck once in each, on purpose."], [
I("Kötü soru: “Fanı nasıl çalıştırırım?”\nİyi soru: “Kutunun içi 45 dereceyi geçmesin. Fan 12 V, 0,4 A. Elimde 5 V'luk bir kart var. Fan sürekli açılıp kapanmasın.”\nİkinci cümlede cevabın yarısı var. Mühendislik, soruyu ölçülebilir hâle getirmektir.", "A poor question: “How do I run a fan?”\nA good one: “The box must stay below 45 degrees. The fan is 12 V, 0.4 A. I have a 5 V board. The fan must not keep switching.”\nThe second already holds half the answer. Engineering is making the question measurable.", { h: ["Soruyu ölçülebilir yap", "Make the question measurable"] }),
Tour("Her projede aynı beş adımı izleyeceğiz.", "Every project follows the same five steps.", [
  [["1. Ne istiyorum?", "1. What do I want?"], ["Sayılarla yaz: kaç derece, kaç santim, kaç saniye.", "In numbers: how many degrees, centimetres, seconds."]],
  [["2. Hangi parça?", "2. Which part?"], ["Datasheet'e bak: gerilimi, akımı ve menzili yetiyor mu?", "Read the datasheet: is the voltage, current and range enough?"]],
  [["3. Nasıl bağlanır?", "3. How is it wired?"], ["Önce kâğıda çiz. Pil en son takılır.", "Draw it first. The battery goes in last."]],
  [["4. Kod", "4. Code"], ["Oku, karar ver, yap. Her sayıya bir isim ver.", "Read, decide, act. Give every number a name."]],
  [["5. Neden olmadı?", "5. Why did it fail?"], ["İlk deneme nadiren çalışır. Tahmin etme, ölç.", "First tries rarely work. Do not guess, measure."]]]),
O("Bir projeye hangi sırayla başlanır?", "In which order do you start a project?", [["İstediğini sayılarla yaz", "Write what you want in numbers"], ["Parçaların datasheet'ine bak", "Check the parts' datasheets"], ["Devreyi kâğıda çiz", "Draw the circuit on paper"], ["Kabloları tak, elektriği en son ver", "Wire it, power it last"], ["Kodu küçük parçalarla yaz ve dene", "Write and test the code in small pieces"]], "Hepsini birden yapıp sonunda açan kişi hatanın nerede olduğunu bilemez.", "If you do it all at once and switch on at the end, you cannot tell where the fault is."),
V("Bu istek ölçülebilir mi?", "Is this requirement measurable?", ["Ölçülür", "Measurable"], ["Ölçülmez", "Not"], [[["Mesafe 20 cm'nin altına inince dursun", "Stop when the distance drops below 20 cm"], true], [["Hızlı tepki versin", "It should react fast"], false], [["Düğmeye basınca 50 ms içinde yansın", "Light within 50 ms of a press"], true], [["Pil uzun gitsin", "The battery should last long"], false], [["Pil en az 2 saat gitsin", "The battery lasts at least 2 hours"], true]], "“Hızlı” ve “uzun” kişiye göre değişir. Sayı değişmez.", "“Fast” and “long” depend on the person. A number does not."),
Q("Projen çalışmadı. İlk ne yaparsın?", "Your project does not work. What do you do first?", [["En küçük parçayı tek başına dene: yalnız LED, yalnız sensör", "Test the smallest piece alone: only the LED, only the sensor"], ["Bütün kodu silip baştan yazarım", "Delete all the code and start over"], ["Bütün parçaları değiştiririm", "Swap every part"], ["Daha büyük pil takarım", "Fit a bigger battery"]], "Hatayı bulmak, alanı ikiye bölmektir: bu yarı çalışıyor mu? Evetse hata öbür yarıda.", "Finding a fault means halving the space: does this half work? Then it is in the other half.")
]);

LX("p-gece", ["Proje 1: gece lambası", "Project 1: a night light"],
["Hava kararınca kendiliğinden yanan lamba. Kolay görünür, ta ki titremeye başlayana kadar.", "A lamp that comes on when it gets dark. It looks easy, until it starts to flicker."],
["Lambanın ışığı kendi sensörüne düşerse ne olur?", "What if the lamp's light falls on its own sensor?"], [
I("**İstek:** Koridor kararınca LED yansın, aydınlanınca sönsün.\nIşığı ölçen parça bir **LDR**: ışık arttıkça direnci düşen küçük bir disk. Aydınlıkta yaklaşık 1 kΩ, karanlıkta 40 kΩ ve üstü.\nÇip direnç ölçemez, yalnız gerilim ölçer. O yüzden LDR'yi ikinci bir dirençle **gerilim bölücü** yaparız.", "**Requirement:** the LED comes on when the corridor is dark and goes off when it is bright.\nThe light sensor is an **LDR**: a small disc whose resistance falls as light grows. About 1 kΩ in light, 40 kΩ and more in the dark.\nThe chip cannot measure resistance, only voltage. So we pair the LDR with a second resistor as a **voltage divider**.", { h: ["Işığı gerilime çevir", "Turn light into voltage"] }),
T("LDR 5 V ile A0 arasında, 10 kΩ direnç A0 ile GND arasında. A0'daki gerilimi ve okunan sayıyı bul.", "The LDR sits between 5 V and A0, a 10 kΩ resistor between A0 and GND. Find the voltage at A0 and the reading.", [[["Ortam", "Place"], "LDR", "A0", "analogRead"], [["Aydınlık", "Bright"], "1 kΩ", [_(4.55, .1), "V"], [_(930, 15), ""]], [["Karanlık", "Dark"], "40 kΩ", [_(1, .05), "V"], [_(205, 10), ""]]], "V = 5 × 10 / (10 + LDR). Sayı = V ÷ 5 × 1023.", "V = 5 × 10 / (10 + LDR). Reading = V ÷ 5 × 1023."),
Q("Aydınlıkta 930, karanlıkta 205 okuyorsun. Eşiği nereye koyarsın?", "You read 930 in light and 205 in the dark. Where do you put the threshold?", [["Ortalara, örneğin 400", "Somewhere between, say 400"], ["205'e", "At 205"], ["1023'e", "At 1023"], ["0'a", "At 0"]], "Uçlara koyarsan ufak bir değişim kararı bozar. Ortada iki yana da pay kalır.", "At the ends a small change breaks the decision. In the middle there is margin on both sides."),
F("İlk sürüm.", "The first version.", c`
int isik = analogRead(‹A0›);
if (isik ‹<› 400) {
  digitalWrite(LED, ‹HIGH›);
} else {
  digitalWrite(LED, LOW);
}`, [">", "D13", "OUTPUT"], "Karanlıkta sayı küçülür, o yüzden `<`.", "In the dark the number drops, hence `<`."),
Q("Taktın. Akşam olunca LED deli gibi titremeye başladı. Neden?", "You install it. At dusk the LED starts flickering like mad. Why?", [["LED yanınca kendi sensörünü aydınlatıyor, sönünce yine karanlık", "The LED lights its own sensor, then goes off and it is dark again"], ["Pil bitti", "The battery is flat"], ["LDR yandı", "The LDR burned"], ["Kod çok hızlı, delay gerekir", "The code is too fast, it needs a delay"]], "Yanınca “aydınlık” diyor, sönüyor; sönünce “karanlık” diyor, yanıyor. Lamba kendisiyle kavga ediyor.", "On: “bright”, so off. Off: “dark”, so on. The lamp is fighting itself."),
I("Çözüm iki ayrı eşik kullanmak. **300'ün altında yan, 500'ün üstünde sön, arada hiçbir şey yapma.**\nAradaki boşluğa **histerezis** denir. Evindeki termostat, buzdolabı, şarj aletin hep bunu kullanır.", "The fix is two separate thresholds. **On below 300, off above 500, and in between do nothing.**\nThe gap is called **hysteresis**. Your thermostat, your fridge and your charger all use it.", { h: ["İki eşik: histerezis", "Two thresholds: hysteresis"] }),
Walk("Aynı titreme, bu sefer iki eşikle.", "The same dusk, now with two thresholds.", c`
bool yanik = false;
void loop() {
  int isik = analogRead(A0);
  if (isik < 300) yanik = true;
  if (isik > 500) yanik = false;
  digitalWrite(LED, yanik);
}`, [
  ["3", ["Akşam oluyor: 420. İki eşiğin arasındayız.", "Dusk: 420. We are between the thresholds."], { v: "isik=420 yanik=false", p: "LED=0" }],
  ["4-6", ["İki şart da tutmadı. `yanik` olduğu gibi kaldı.", "Neither test is true. `yanik` stays as it was."], { v: "isik=420 yanik=false", p: "LED=0" }],
  ["4", ["Karardı: 280. 300'ün altında, `yanik` = true.", "Dark: 280. Below 300, so `yanik` = true."], { v: "isik=280 yanik=true", p: "LED=1" }],
  ["3-5", ["LED'in kendi ışığı sensöre düştü: 390 oldu. Ama 500'ü geçmedi. **Lamba yanık kaldı.**", "The LED's own light hits the sensor: 390. But that is not above 500. **The lamp stays on.**"], { v: "isik=390 yanik=true", p: "LED=1" }],
  ["5", ["Sabah: 700. 500'ün üstünde, söndü.", "Morning: 700. Above 500, so off."], { v: "isik=700 yanik=false", p: "LED=0" }]]),
N("LED'in kendi ışığı sayıyı 110 artırıyor. Lamba 300'de yanıyor. Sönme eşiği **en az** kaçın üstünde olmalı?", "The LED's own light adds 110. The lamp comes on at 300. The off threshold must be above **at least** what?", 410, 0, "", "300 + 110 = 410. Üstüne biraz pay bırakıp 500 seçtik.", "300 + 110 = 410. We chose 500 to leave some margin."),
M("Bu lambayı daha iyi yapacak işler hangileri?", "Which changes improve this lamp?", 3, [["LDR'yi LED'i görmeyecek yere koymak", "Placing the LDR where it cannot see the LED"], ["Birkaç ölçümün ortalamasını almak", "Averaging a few readings"], ["Eşikleri gerçek yerde ölçüp yazmak", "Measuring the thresholds on site"], ["LED'in direncini çıkarmak", "Removing the LED's resistor"], ["Kodu tek satıra sıkıştırmak", "Squeezing the code onto one line"]], "İlki en ucuzu: bazen en iyi yazılım düzeltmesi, sensörü başka yere koymaktır.", "The first is cheapest: sometimes the best software fix is moving the sensor.")
], { games: "rover1" });

LX("p-park", ["Proje 2: park sensörü", "Project 2: a parking sensor"],
["Yaklaştıkça daha sık öten kutu. Arabadakinin aynısı.", "A box that beeps faster as you get closer. Just like in a car."],
["Yankı hiç gelmezse program ne kadar bekler?", "If the echo never returns, how long does the program wait?"], [
I("**İstek:** 1 metreden yakınsa ötmeye başlasın, yaklaştıkça sıklaşsın, 10 cm'nin altında sürekli ötsün.\nSensör HC-SR04. Trig bacağına kısa bir vuruş verirsin, sensör ses yollar. Echo bacağı, ses gidip gelene kadar HIGH kalır. O süreyi ölçersin.", "**Requirement:** start beeping under 1 metre, beep faster as it closes in, beep continuously under 10 cm.\nThe sensor is the HC-SR04. Give its Trig pin a short pulse and it sends a sound. The Echo pin stays HIGH until the sound returns. You measure that time.", { h: ["Yankıyı ölçmek", "Timing the echo"] }),
Ds("Trig'e ne kadarlık vuruş vermelisin? O satıra dokun.", "How long a pulse does Trig need? Tap the row.", "sr04", "trg", "En az 10 µs. Kodda `delayMicroseconds(10)` bu satırdan geliyor.", "At least 10 µs. The `delayMicroseconds(10)` in the code comes from this row."),
N("Ses havada 1 cm'yi yaklaşık 29 µs'de gider. Yankı 1160 µs sonra geldi. Engel kaç cm uzakta?", "Sound covers 1 cm of air in about 29 µs. The echo came after 1160 µs. How far is the obstacle in cm?", 20, .5, "cm", "Ses gitti **ve döndü**: 1160 ÷ 29 ÷ 2 = 20 cm. Kodlarda gördüğün `/ 58` buradan gelir.", "The sound went **and came back**: 1160 ÷ 29 ÷ 2 = 20 cm. That is where the `/ 58` in example code comes from."),
Walk("Bir ölçüm baştan sona.", "One measurement from start to end.", c`
digitalWrite(TRIG, HIGH);
delayMicroseconds(10);
digitalWrite(TRIG, LOW);
long us = pulseIn(ECHO, HIGH, 25000);
int cm = us / 58;
if (cm == 0) return;
int ara = cm * 8;`, [
  ["1-3", ["Trig'e 10 µs'lik vuruş. Sensör 8 kısa ses gönderir, kulağın duymaz.", "A 10 µs pulse on Trig. The sensor sends 8 short sounds you cannot hear."], { p: "TRIG=1 ECHO=0" }],
  ["4", ["`pulseIn` Echo'nun HIGH kaldığı süreyi sayar.", "`pulseIn` counts how long Echo stays HIGH."], { p: "TRIG=0 ECHO=1", v: "us=..." }],
  ["4", ["Yankı döndü: 2900 µs.", "The echo is back: 2900 µs."], { p: "TRIG=0 ECHO=0", v: "us=2900" }],
  ["5", ["2900 ÷ 58 = 50 cm.", "2900 ÷ 58 = 50 cm."], { v: "us=2900 cm=50" }],
  ["6", ["0 gelirse yankı hiç dönmemiş demektir. “0 cm” sanıp ötmeyelim, bu turu atla.", "0 means no echo came back. Do not take it for “0 cm”; skip this round."], { v: "us=2900 cm=50" }],
  ["7", ["Yakınsa kısa ara, uzaksa uzun ara: 50 cm için 400 ms.", "Near means a short gap, far a long one: 400 ms for 50 cm."], { v: "cm=50 ara=400" }]]),
T("`ara = cm * 8` ile bip araları kaç ms olur?", "With `ara = cm * 8`, what are the gaps in ms?", [[["Mesafe", "Distance"], ["Ara", "Gap"]], ["100 cm", [_(800, 0), "ms"]], ["40 cm", [_(320, 0), "ms"]], ["12 cm", [_(96, 0), "ms"]]], "Yakınlaştıkça ara kısalır, kulak bunu “tehlike” diye duyar.", "The gap shrinks as you get closer, and the ear reads it as danger."),
Q("`pulseIn(ECHO, HIGH)` yazıp sonundaki 25000'i unuttun. Önünde engel yokken ne olur?", "You write `pulseIn(ECHO, HIGH)` and forget the 25000. What happens with nothing ahead?", [["Program her ölçümde 1 saniyeye kadar donar", "The program freezes for up to a second per reading"], ["Kart yanar", "The board burns"], ["0 cm yazar ve hemen geçer", "It returns 0 cm at once"], ["Sensör kapanır", "The sensor shuts down"]], "Sınır vermezsen 1 saniye bekler. Hareket eden robotta bu, 1 saniye gözü kapalı gitmek demek. 25000 µs, sensörün 4 metre menziline yeter.", "Without a limit it waits 1 second. On a moving robot that is one second blind. 25000 µs is enough for the sensor's 4 metre range."),
V("Bu engeli ultrasonik sensör iyi görür mü?", "Does an ultrasonic sensor see this well?", ["Görür", "Sees it"], ["Zorlanır", "Struggles"], [[["Düz duvar, tam karşıda", "A flat wall, straight ahead"], true], [["Kalın perde", "A thick curtain"], false], [["45 derece eğik düz levha", "A flat panel at 45 degrees"], false], [["Cam kapı", "A glass door"], true], [["Karton kutu", "A cardboard box"], true]], "Yumuşak yüzey sesi yutar, eğik yüzey başka yere yansıtır. Camı ise ışıkla çalışan sensörler göremez, ses görür.", "Soft surfaces swallow the sound and tilted ones reflect it away. Glass fools light sensors, not sound."),
Q("Aynı sensörü Raspberry Pi'ye takacaksın. Pi'nin pinleri 3,3 V ister. Echo bacağı ise 5 V verir. Ne yaparsın?", "You will connect the same sensor to a Raspberry Pi, whose pins take 3.3 V. Echo gives 5 V. What do you do?", [["Echo'yu iki dirençle bölüp yaklaşık 3,3 V'a indiririm", "Divide Echo down to about 3.3 V with two resistors"], ["Doğrudan bağlarım, 1,7 V fark önemsiz", "Connect it directly, 1.7 V does not matter"], ["Echo'yu GND'ye bağlarım", "Tie Echo to GND"], ["Trig'i bölerim", "Divide Trig"]], "Fazla gerilim Pi'nin pinini bozar. Trig'i bölmeye gerek yok: 3,3 V'u sensör HIGH olarak kabul eder.", "The extra voltage damages the Pi's pin. Trig needs no divider: the sensor accepts 3.3 V as HIGH."),
B("Kutu, engel yokken de sürekli ötüyor. Suçlu satır?", "The box beeps continuously even with nothing ahead. Which line is to blame?", c`
long us = pulseIn(ECHO, HIGH, 25000);
int cm = us / 58;
if (cm < 10) surekliOt();
else biple(cm * 8);`, 3, "Yankı gelmeyince cm = 0 olur ve 0 < 10 doğrudur. Önce `cm == 0` durumunu ayır.", "With no echo cm is 0, and 0 < 10 is true. Handle `cm == 0` first.")
], { games: "dalga0 bit0" });

LX("p-reaksiyon", ["Proje 3: reaksiyon oyunu", "Project 3: a reaction game"],
["LED rastgele bir anda yanar, sen basarsın. Kaç milisaniye?", "The LED lights at a random moment and you press. How many milliseconds?"],
["Erken basan hile yapmıştır. Program bunu nasıl anlar?", "Someone who presses early is cheating. How does the program know?"], [
I("İnsan bir ışığı görüp düğmeye basana kadar ortalama 250 milisaniye geçer. Arduino bu sürede birkaç milyon işlem yapar.\nYani kronometre için fazlasıyla hızlı. Arkadaşlarınla yarışabileceğin bir oyun yapıyoruz: rastgele bekle, LED'i yak, basana kadar say.", "A person takes about 250 milliseconds from seeing a light to pressing a button. In that time an Arduino does a few million operations.\nMore than fast enough to be a stopwatch. We build a game to play with friends: wait a random time, light the LED, count until the press.", { h: ["250 milisaniye", "250 milliseconds"] }),
O("Bir turun adımları.", "The steps of one round.", [["Rastgele 1–4 saniye bekle", "Wait a random 1–4 seconds"], ["LED'i yak ve saati not al", "Light the LED and note the time"], ["Düğmeye basılana kadar bekle", "Wait until the button is pressed"], ["Saate yine bak, farkı al", "Look at the clock again, take the difference"], ["Sonucu yaz, LED'i söndür", "Print the result, turn the LED off"]], "Kronometre = iki saat okuması arasındaki fark.", "A stopwatch is the difference between two clock readings."),
Walk("Bir tur oynayalım.", "Let us play one round.", c`
delay(random(1000, 4000));
digitalWrite(LED, HIGH);
unsigned long t0 = millis();
while (digitalRead(DUGME) == HIGH) {
}
unsigned long sure = millis() - t0;
Serial.println(sure);`, [
  ["1", ["1000 ile 4000 arasında rastgele bir sayı: bu sefer 2370 ms.", "A random number between 1000 and 4000: 2370 ms this time."], { v: "millis=2370", p: "LED=0 düğme|button=0" }],
  ["2-3", ["LED yandı, saat not alındı.", "The LED is on, the time is noted."], { v: "millis=2370 t0=2370", p: "LED=1 düğme|button=0" }],
  ["4-5", ["İçi boş döngü: “basılmadıysa bekle.” Boşta HIGH, basınca LOW olduğunu hatırla.", "An empty loop: “wait while it is not pressed.” Remember, idle is HIGH, pressed is LOW."], { v: "millis=2500 t0=2370", p: "LED=1 düğme|button=0" }],
  ["4", ["Bastın! Döngü bitti.", "You press! The loop ends."], { v: "millis=2612 t0=2370", p: "LED=1 düğme|button=1" }],
  ["6-7", ["2612 − 2370 = 242 ms. Fena değil.", "2612 − 2370 = 242 ms. Not bad."], { v: "sure=242", out: "242", p: "LED=1 düğme|button=1" }]]),
F("Üç denemenin ortalaması.", "The average of three tries.", c`
long toplam = ‹0›;
for (int i = 0; i < ‹3›; i++) {
  toplam += ‹birTur()›;
}
Serial.println(toplam ‹/› 3);`, ["1", "*", "millis"], "Tek deneme şansa bağlıdır. Ortalama daha dürüsttür.", "A single try is luck. An average is more honest."),
Q("Arkadaşın LED yanmadan önce düğmeye basıp tutuyor. Program ne yazar?", "Your friend holds the button down before the LED lights. What does the program print?", [["Yaklaşık 0 ms, dünya rekoru", "About 0 ms, a world record"], ["Hata", "An error"], ["4000", "4000"], ["Hiçbir şey", "Nothing"]], "`while` hemen biter çünkü düğme zaten basılı. Hile! Programın bunu yakalamalı.", "`while` ends at once because the button is already down. Cheating! The program must catch it."),
Q("Hileyi nasıl yakalarsın?", "How do you catch the cheat?", [["`delay` yerine `millis` ile bekler, beklerken düğmeye bakarım", "Wait with `millis` instead of `delay` and watch the button while waiting"], ["Daha uzun `delay` koyarım", "Use a longer `delay`"], ["Düğmeyi sökerim", "Remove the button"], ["LED'i daha parlak yaparım", "Make the LED brighter"]], "`delay` sırasında program kördür. Beklerken bakmak istiyorsan saati kendin tut.", "During `delay` the program is blind. To watch while waiting, keep the time yourself."),
F("Beklerken bakan sürüm.", "The version that watches while waiting.", c`
unsigned long bas = ‹millis()›;
long bekle = random(1000, 4000);
while (millis() - bas ‹<› bekle) {
  if (digitalRead(DUGME) == ‹LOW›) {
    Serial.println("erken bastin!");
    ‹return›;
  }
}`, ["HIGH", "delay", ">"], "Süre dolana kadar dönüp duruyor ama her turda düğmeye bakıyor.", "It spins until time is up, but looks at the button on every pass."),
Q("Her açılışta “rastgele” süreler hep aynı sırayla geliyor. Neden?", "The “random” times come in the same order after every power-up. Why?", [["Çipin rastgelesi bir listedir, hep aynı yerden başlar", "The chip's random is a list that always starts at the same place"], ["Çip bozuk", "The chip is faulty"], ["`random` çalışmıyor", "`random` does not work"], ["Pil zayıf", "The battery is weak"]], "Boşta kalan bir analog pinin gürültüsüyle başlatırsan her seferinde farklı olur: `randomSeed(analogRead(A5));`. Havada kalan pin bu kez işe yaradı.", "Seed it with the noise of an unconnected analog pin and it differs each time: `randomSeed(analogRead(A5));`. For once a floating pin is useful."),
N("Skorların 260, 240 ve 220 ms. Ortalaman kaç?", "Your scores are 260, 240 and 220 ms. What is your average?", 240, 0, "ms", "720 ÷ 3 = 240 ms.", "720 ÷ 3 = 240 ms.")
], { games: "fsm0 rtos0" });

LX("p-fan", ["Proje 4: sıcaklıkla çalışan fan", "Project 4: a temperature-controlled fan"],
["12 voltluk fanı 5 voltluk kartla çalıştır. İlk gerçek güç devren.", "Run a 12 volt fan from a 5 volt board. Your first real power circuit."],
["Pin en çok 20 mA verir. Fan 400 mA istiyor.", "A pin gives 20 mA at most. The fan wants 400 mA."], [
I("**İstek:** Kutunun içi 30 dereceyi geçince fan çalışsın, 27'nin altına inince dursun. Fan 12 V, 0,4 A.\nPin 5 V ve 20 mA verebilir; fan 12 V ve 400 mA istiyor. Arada bir **musluk** lazım: küçük bir işaretle büyük akımı açan parça. Adı **MOSFET**.", "**Requirement:** the fan starts when the box passes 30 degrees and stops below 27. The fan is 12 V, 0.4 A.\nThe pin can give 5 V and 20 mA; the fan wants 12 V and 400 mA. We need a **tap** between them: a part that opens a large current with a small signal. It is called a **MOSFET**.", { h: ["Küçük el, büyük musluk", "A small hand, a big tap"], circ: "s_mos" }),
Q("Fanı neden doğrudan pine bağlayamayız?", "Why can the fan not be wired straight to a pin?", [["Hem gerilim (12 V) hem akım (400 mA) pinin gücünü aşar", "Both the voltage (12 V) and the current (400 mA) exceed the pin"], ["Pin çok yavaş", "The pin is too slow"], ["Fan yalnız analog pinde döner", "The fan only turns on analog pins"], ["Kod karışır", "The code gets messy"]], "Pinin güvenli sınırı 20 mA, fan bunun 20 katını ister.", "The pin's safe limit is 20 mA; the fan needs 20 times that."),
Ds("Elinde bu MOSFET var. Pinin yalnız 5 V verebiliyor. Bu parçanın **5 V'ta tam açılacağına söz vermediğini** gösteren satıra dokun.", "You have this MOSFET. Your pin gives only 5 V. Tap the row showing that it does **not promise** to turn fully on at 5 V.", "irfz", "r10", "Açık direnci yalnız VGS = 10 V için yazılmış. 5 V için hiçbir söz yok; o durumda ısınır.", "Its on resistance is given only at VGS = 10 V. There is no promise for 5 V, where it runs hot."),
Ds("Bu da ikinci seçenek. **5 V'ta da tam açıldığını** gösteren satıra dokun.", "Here is the second option. Tap the row showing that it **is fully on at 5 V**.", "irlz", "r5", "5 V'ta en çok 25 mΩ. Bu tür parçalara **lojik seviye** MOSFET denir, adındaki L buradan gelir.", "At most 25 mΩ at 5 V. Parts like this are called **logic level**; the L in the name comes from that."),
J("Fanı bağla (şemada motor olarak görünüyor). Diyotu ve ortak GND'yi unutma.", "Wire the fan (drawn as a motor). Do not forget the diode and the common GND.", "b_mos", [["D9 R1.a", "R1.b Q1.G R2.a", "R2.b Q1.S GND 12V-", "Q1.D M1.b D1.A", "12V+ M1.a D1.K"], ["D9 R1.a R2.a", "R1.b Q1.G", "R2.b Q1.S GND 12V-", "Q1.D M1.b D1.A", "12V+ M1.a D1.K"]], ["R1", "R2", "M1"], "R2 gate'i boşta GND'ye çeker: kart açılırken fan kendiliğinden dönmez.", "R2 pulls the gate to GND when idle, so the fan does not spin by itself at start-up."),
N("MOSFET açıkken direnci 25 mΩ, akım 0,4 A. Üstünde kaç mW ısı oluşur? (P = I² × R)", "The MOSFET is 25 mΩ when on and carries 0.4 A. How many mW of heat? (P = I² × R)", 4, .2, "mW", "0,4 × 0,4 × 0,025 = 0,004 W. Elinle dokunsan fark etmezsin, soğutucu gerekmez.", "0.4 × 0.4 × 0.025 = 0.004 W. You would not feel it; no heatsink needed."),
F("Kod: 30'da aç, 27'de kapat.", "The code: on at 30, off at 27.", c`
float c = sicaklikOku();
if (c ‹>› 30) fan = true;
if (c ‹<› 27) fan = false;
digitalWrite(FAN, ‹fan›);`, ["==", "c", "30"], "Gece lambasındaki iki eşik burada da çalışıyor. İyi bir fikir her yerde işe yarar.", "The two thresholds from the night light work here too. A good idea works everywhere."),
W("Sıcaklık sırayla 26, 29, 31, 29, 28, 26 oldu. Fan durumunu yan yana yaz (1 açık, 0 kapalı).", "The temperature goes 26, 29, 31, 29, 28, 26. Write the fan state in a row (1 on, 0 off).", "001110", "31'de açılır, 29 ve 28'de **açık kalır**, 26'da kapanır.", "It turns on at 31, **stays on** at 29 and 28, and turns off at 26.", { c: c`
int c[6] = {26, 29, 31, 29, 28, 26};
int fan = 0;
for (int i = 0; i < 6; i++) {
  if (c[i] > 30) fan = 1;
  if (c[i] < 27) fan = 0;
  printf("%d", fan);
}`, run: 1 }),
Q("Fan döndüğünde sıcaklık okuması zıplıyor: 29, 34, 27, 35… Sensörün ve fanın GND kablosu aynı ince tel. Sebep?", "When the fan runs the temperature jumps: 29, 34, 27, 35… The sensor and the fan share one thin GND wire. Why?", [["Fanın akımı ortak telde gerilim oluşturuyor, sensörün sıfırı kayıyor", "The fan's current creates a voltage on the shared wire and shifts the sensor's zero"], ["Sensör çok ısındı", "The sensor overheated"], ["Kod yanlış", "The code is wrong"], ["Fan rüzgârı sayıyı değiştiriyor", "The wind changes the number"]], "GND “sıfır” noktasıdır. Büyük akım taşıyan telin sıfırı oynar. Sensör GND'sini ayrı telle karta götür.", "GND is the zero point. On a wire carrying a big current that zero moves. Take the sensor's GND to the board on its own wire."),
M("Bu devreyi kutuya koymadan önce neyi denersin?", "What do you test before closing the box?", 3, [["Sensör kablosu çıkarsa fan ne yapıyor", "What the fan does if the sensor wire falls off"], ["Kart yeniden başlarken fan kapalı mı", "Whether the fan stays off during a restart"], ["1 saat çalışınca MOSFET ısınıyor mu", "Whether the MOSFET warms up after an hour"], ["Kutunun rengi", "The colour of the box"], ["Kodun satır sayısı", "How many lines the code has"]], "İyi mühendis “çalışıyor mu?” kadar “bozulunca ne yapıyor?” diye de sorar.", "A good engineer asks not only “does it work?” but “what does it do when it breaks?”")
], { games: "parca0 pin1" });

LX("p-pil", ["Proje 5: pil bekçisi", "Project 5: a battery guard"],
["Pil bitmeden haber ver. LiPo pilini kurtaran en ucuz devre.", "Warn before the battery runs out. The cheapest circuit that saves a LiPo."],
["Motor kalkarken gerilim bir an düşer. Bu, pil bitti demek değildir.", "Voltage dips for a moment when a motor starts. That does not mean the battery is empty."], [
I("LiPo pil çok boşaltılırsa kalıcı bozulur, hatta şişer. 3 hücreli bir pil doluyken **12,6 V**, boşalma sınırında yaklaşık **10,5 V**'tur (hücre başına 3,5 V).\n**İstek:** Gerilim 10,5 V'un altına inerse ve 3 saniye orada kalırsa ses çıkar.", "Drain a LiPo too far and it is ruined, it may even swell. A 3-cell pack is **12.6 V** when full and about **10.5 V** at the safe limit (3.5 V per cell).\n**Requirement:** beep if the voltage stays below 10.5 V for 3 seconds.", { h: ["12,6 dolu, 10,5 dur", "12.6 full, 10.5 stop"] }),
Q("Pili doğrudan A0'a bağlasak?", "What if we connect the battery straight to A0?", [["12,6 V pini yakar, pin en çok 5 V kaldırır", "12.6 V burns the pin, which takes 5 V at most"], ["1023'ten büyük sayı okur", "It reads a number above 1023"], ["Daha doğru ölçer", "It measures better"], ["Hiçbir şey okumaz ama zarar vermez", "It reads nothing but does no harm"]], "Önce gerilimi bölmek gerekir. İki direnç yeter.", "The voltage must be divided first. Two resistors are enough."),
J("Bölücüyü kur: R1 30 kΩ, R2 10 kΩ.", "Build the divider: R1 30 kΩ, R2 10 kΩ.", "b_div", ["VBAT R1.a", "R1.b R2.a ADC", "R2.b GND"], ["R1", "R2"], "ADC'ye pilin dörtte biri gelir: 10 / (30 + 10).", "A quarter of the battery reaches the ADC: 10 / (30 + 10)."),
T("Pil gerilimi pinde kaç volt olur, `analogRead` kaç verir?", "What voltage reaches the pin and what does `analogRead` give?", [[["Pil", "Battery"], ["Pin", "Pin"], "analogRead"], ["12,6 V", [_(3.15, .03), "V"], [_(644, 6), ""]], ["10,5 V", [_(2.625, .03), "V"], [_(537, 6), ""]]], "Dörde böl, sonra ÷ 5 × 1023.", "Divide by four, then ÷ 5 × 1023."),
B("Ekrana hep 0.00 yazıyor. Suçlu satır hangisi?", "It always prints 0.00. Which line is to blame?", c`
int ham = analogRead(A0);
float volt = ham / 1023 * 5.0 * 4;
Serial.println(volt);`, 2, "`ham / 1023` iki tam sayının bölümüdür: 644 / 1023 = **0**, virgülden sonrası atılır. Doğrusu `ham / 1023.0`.", "`ham / 1023` divides two whole numbers: 644 / 1023 = **0**, the fraction is thrown away. Write `ham / 1023.0`."),
W("Doğru sürüm. Ekrana ne yazar?", "The correct version. What does it print?", ["12.6", "12,6"], "644 / 1023 × 5 × 4 ≈ 12,59, bir basamağa yuvarlanınca 12.6.", "644 / 1023 × 5 × 4 ≈ 12.59, rounded to one digit: 12.6.", { c: c`
int ham = 644;
float volt = ham / 1023.0 * 5.0 * 4;
printf("%.1f", volt);`, run: 1 }),
Q("Tekne kalkarken 12,1 V'luk pil bir an 10,2 V'a düşüp geri geliyor. Neden?", "As the boat sets off a 12.1 V pack dips to 10.2 V for a moment and recovers. Why?", [["Motor kalkışta çok akım çeker, pilin iç direncinde gerilim düşer", "The motor draws a large starting current and voltage drops across the pack's internal resistance"], ["Pil bir an bitip doluyor", "The battery empties and refills"], ["ADC bozuk", "The ADC is broken"], ["Kablo uzuyor", "The wire gets longer"]], "Pilin içinde küçük bir direnç vardır. 40 A × 0,05 Ω = 2 V kayıp. Akım kesilince gerilim geri gelir.", "A battery has a small resistance inside. 40 A × 0.05 Ω = 2 V lost. It comes back when the current stops."),
Walk("Yanlış alarm vermeyen bekçi.", "A guard that gives no false alarm.", c`
if (volt >= 10.5) {
  son = millis();
}
if (millis() - son > 3000) {
  alarm();
}`, [
  ["1-3", ["12,1 V. Her şey yolunda, “en son iyi gördüğüm an” notu yenilendi.", "12.1 V. All is well; the note “last time it was fine” is refreshed."], { v: "volt=12.1 millis=5000 son=5000" }],
  ["1", ["Motor kalktı: 10,2 V. Not yenilenmedi.", "The motor starts: 10.2 V. The note is not refreshed."], { v: "volt=10.2 millis=5400 son=5000" }],
  ["4", ["Ama yalnız 400 ms geçti, 3000'den az. Alarm yok.", "But only 400 ms have passed, less than 3000. No alarm."], { v: "volt=10.2 millis=5400 son=5000" }],
  ["1-3", ["Gerilim toparlandı, not yenilendi. **Yanlış alarm önlendi.**", "The voltage recovers and the note is refreshed. **False alarm avoided.**"], { v: "volt=12.0 millis=5900 son=5900" }],
  ["4-6", ["Yarım saat sonra: 10,3 V ve 3 saniyedir öyle. Bu sefer gerçek. **Alarm.**", "Half an hour later: 10.3 V for 3 seconds. This time it is real. **Alarm.**"], { v: "volt=10.3 millis=1803100 son=1800000", p: "alarm=1" }]]),
N("Bölücü (40 kΩ) pile hep bağlı. 12 V'ta kaç µA çeker?", "The divider (40 kΩ) is always connected. How many µA does it draw at 12 V?", 300, 10, "µA", "12 ÷ 40000 = 0,0003 A = 300 µA. Az ama hiç durmaz: 6 ayda 1,3 Ah eder.", "12 ÷ 40000 = 0.0003 A = 300 µA. Small, but it never stops: 1.3 Ah in six months."),
M("Bu bekçiyi gerçek teknede kullanmadan önce hangileri şart?", "Which are musts before using this guard on a real boat?", 3, [["Ölçümü multimetreyle karşılaştırmak", "Comparing the reading with a multimeter"], ["Alarmdan sonra ne olacağına karar vermek: yavaşla, eve dön", "Deciding what follows the alarm: slow down, go home"], ["Pil çıkışına sigorta koymak", "Fitting a fuse at the battery output"], ["Ekrana logo koymak", "Showing a logo on the screen"], ["Alarm sesini şarkı yapmak", "Making the alarm a song"]], "Alarm tek başına bir şey kurtarmaz. Ardından ne yapılacağı tasarımın yarısıdır.", "An alarm alone saves nothing. What happens next is half the design.")
], { games: "parca1 kcl0" });

// ===== C'ye yumuşak giriş =====
unitBefore(t, "Kesme ve zaman", "C'ye yumuşak giriş", "Easing into C", "Adres, pointer ve struct. Korkutucu denen üç konu, bu sefer yavaş yavaş.", "Addresses, pointers and structs. The three scary topics, slowly this time.", { img: "u-adres", sy: "yazilim", lv: 1 });
Intro(t, "C'ye yumuşak giriş", "tan4", ["Tanıtım: bellek bir sokaktır", "Introduction: memory is a street"],
["Pointer korkulacak bir şey değil. Bir kâğıda yazılmış ev adresi.", "A pointer is nothing to fear. It is a house address written on paper."], [
I("Bir arkadaşına evini göstermek istiyorsun. Evi sırtlanıp götürmezsin; bir kâğıda **adresini** yazıp verirsin.\nPointer tam olarak bu kâğıttır. İçinde bir değer değil, değerin **nerede durduğu** yazar. Bu bölümden “aa bu kadarmış” diyerek çıkacaksın.", "You want to show a friend your house. You do not carry the house over; you write its **address** on paper.\nA pointer is that piece of paper. It does not hold a value but **where** the value is. You will leave this unit saying “oh, that is all?”.", { h: ["Evi taşıma, adresini ver", "Do not carry the house, give the address"] }),
I("Bellek uzun bir sokak, her bayt bir ev. Evlerin numarası 0'dan başlar ve sırayla gider.\nBir değişken açtığında çip ona boş bir ev verir, büyükse yan yana birkaç ev. Adını sen bilirsin, numarasını çip.", "Memory is a long street and every byte is a house. House numbers start at 0 and go up.\nWhen you open a variable the chip gives it an empty house, or a few in a row if it is large. You know its name, the chip knows its number.", { h: ["Bayt sokağı", "Byte street"], circ: "x_mem" }),
...Words(
  [["Adres", "Address"], ["Bir değişkenin bellekteki ev numarası. `&x` “x'in adresi” demektir.", "A variable's house number in memory. `&x` means “the address of x”."], ["Bellekteki ev numarası", "A house number in memory"]],
  [["Pointer", "Pointer"], ["İçinde adres yazan kutu. Türkçesi işaretçi. `int *p` “p, bir int'in adresini tutar” demektir.", "A box that holds an address. `int *p` means “p holds the address of an int”."], ["Adres yazılı kâğıt", "Paper with an address on it"]],
  [["Struct", "Struct"], ["Birbirine ait kutuları tek pakette toplamak: motorun pini, hızı, yönü.", "Packing boxes that belong together: a motor's pin, speed and direction."], ["Tek pakette birkaç kutu", "Several boxes in one package"]]),
Q("Fonksiyona 1000 elemanlı bir diziyi mi kopyalamak iyi, adresini mi vermek?", "Is it better to copy a 1000-element array into a function, or give its address?", [["Adresini vermek: birkaç bayt yeter", "Give the address: a few bytes are enough"], ["Kopyalamak: daha güvenli", "Copy it: safer"], ["İkisi de olmaz", "Neither works"], ["Diziyi ikiye bölmek", "Split the array"]], "Uno'nun 2 KB'lık belleğinde 1000 elemanı kopyalayacak yer zaten yok.", "In the Uno's 2 KB there is no room to copy 1000 elements anyway."),
Flash("Bu bir **değer** mi, bir **adres** mi?", "Is this a **value** or an **address**?", ["Adres", "Address"], ["Değer", "Value"], [[["Lale Sokak, 12 numara", "12 Tulip Street"], 1], [["Evde 4 kişi yaşıyor", "4 people live in the house"], 0], ["`&hiz`", 1], ["`hiz`", 0], [["Kitabın 57. sayfası", "Page 57 of the book"], 1], [["O sayfada yazan cümle", "The sentence on that page"], 0]], "Adres “nerede”, değer “ne” sorusunun cevabıdır.", "An address answers “where”, a value answers “what”.")
]);

LX("adres", ["Her kutunun bir adresi var", "Every box has an address"],
["Değişkenlerin bellekte nerede oturduğunu gör.", "See where your variables live in memory."],
["`&` işareti “adresi” diye okunur.", "Read `&` as “the address of”."], [
I("`int hiz = 42;` yazdın. Çip 0x102 ve 0x103 numaralı iki baytı ayırdı, içine 42 koydu.\n`hiz` dersen **42** gelir. `&hiz` dersen **0x102** gelir. Başındaki 0x, sayının on altılık yazıldığını gösterir; şimdilik “ev numarası” diye oku.", "You write `int hiz = 42;` (hiz means speed). The chip reserves bytes 0x102 and 0x103 and puts 42 there.\nSay `hiz` and you get **42**. Say `&hiz` and you get **0x102**. The 0x in front means the number is written in hexadecimal; for now read it as “house number”.", { h: ["İsim ve numara", "Name and number"], circ: "x_mem" }),
P("Uno'da kutuların kaç ev tuttuğunu eşle.", "Match how many houses each box takes on the Uno.", [["`byte`", ["1 bayt", "1 byte"]], ["`int`", ["2 bayt", "2 bytes"]], ["`long`", ["4 bayt", "4 bytes"]], ["`int dizi[5]`", ["10 bayt", "10 bytes"]]], "Aynı `int` bilgisayarda ve ESP32'de 4 bayttır. Emin olmak için `sizeof` kullanılır.", "The same `int` is 4 bytes on a PC and on an ESP32. Use `sizeof` to be sure."),
Q("`x` 0x200'de duruyor ve içinde 42 var. `&x` ne verir?", "`x` lives at 0x200 and holds 42. What does `&x` give?", ["0x200", "42", "0x242", "x"], "`&` “nerede?” diye sorar.", "`&` asks “where?”."),
N("`int olcum[4];` Uno'da 0x100'den başlıyor, her `int` 2 bayt. `olcum[3]`'ün adresi 0x100'den kaç bayt sonra?", "On the Uno `int olcum[4];` starts at 0x100, each `int` is 2 bytes. How many bytes after 0x100 is `olcum[3]`?", 6, 0, ["bayt", "bytes"], "Önünde 3 kutu var, her biri 2 bayt: 6.", "Three boxes come before it, 2 bytes each: 6."),
W("Ekrana ne yazar?", "What does it print?", "3", "Dizinin toplam boyu ÷ bir elemanın boyu = eleman sayısı. Bu kalıbı her yerde göreceksin.", "Size of the array ÷ size of one element = number of elements. You will see this pattern everywhere.", { c: c`
int a[3] = {5, 6, 7};
printf("%d", (int)(sizeof a / sizeof a[0]));`, run: 1 }),
V("Doğru mu?", "True?", ["Doğru", "True"], ["Yanlış", "False"], [[["Dizi elemanları yan yana durur", "Array elements sit side by side"], true], [["`&x` x'in içindeki değerdir", "`&x` is the value inside x"], false], [["Kart kapanınca RAM'deki değerler silinir", "Values in RAM vanish when the board is off"], true], [["Her değişken 1 bayt tutar", "Every variable takes 1 byte"], false], [["İki değişken aynı adreste olamaz", "Two variables cannot share an address"], true]], "Yan yana durma özelliği dizileri hızlı yapar: adres hesapla, git.", "Sitting side by side is what makes arrays fast: compute the address and go."),
B("`long` için 2 bayt ayıran bu hesapta suçlu satır hangisi?", "This buffer is meant to hold 10 `long` values on the Uno. Which line is wrong?", c`
// 10 tane long saklanacak, long = 4 bayt
const int ADET = 10;
byte tampon[ADET * 2];
kaydet(tampon, ADET);`, 3, "10 × 4 = 40 bayt gerekir, 20 ayrılmış. Taşan 20 bayt yandaki değişkenlerin üstüne yazılır.", "It needs 10 × 4 = 40 bytes and reserves 20. The other 20 overwrite the neighbours.")
], { games: "bit0" });

LX("ptr", ["Pointer: adres tutan kutu", "A pointer: a box that holds an address"],
["Yıldız işaretinin iki anlamı var. Karışıklığın hepsi buradan çıkıyor.", "The star has two meanings. That is where all the confusion comes from."],
["Tanımlarken `*` “bu bir adres kutusu”, kullanırken “o adrese git” demektir.", "When defining, `*` means “this box holds an address”; when using, “go to that address”."], [
I("Üç işaret, üç cümle:\n`int *p;` → “p adında bir **adres kâğıdı** aç.”\n`p = &x;` → “x'in adresini kâğıda **yaz**.”\n`*p = 7;` → “kâğıttaki adrese **git**, oradaki kutuya 7 koy.”", "Three signs, three sentences:\n`int *p;` → “open an **address slip** called p.”\n`p = &x;` → “**write** the address of x on it.”\n`*p = 7;` → “**go** to that address and put 7 in the box there.”", { h: ["Üç cümle", "Three sentences"] }),
Walk("Kâğıt ve kutu, adım adım.", "The slip and the box, step by step.", c`
int x = 5;
int y = 9;
int *p = &x;
*p = 7;
p = &y;
*p = 1;`, [
  ["1-2", ["İki kutu açıldı. x 0x100'de, y 0x102'de.", "Two boxes. x at 0x100, y at 0x102."], { v: "x=5 y=9" }],
  ["3", ["p kâğıdına x'in adresi yazıldı.", "The address of x is written on p."], { v: "x=5 y=9 p=0x100" }],
  ["4", ["Kâğıttaki adrese git, 7 koy. **x'in adını hiç anmadık ama x değişti.**", "Go to the address on the slip and put 7. **We never named x, yet x changed.**"], { v: "x=7 y=9 p=0x100" }],
  ["5", ["Bu sefer kâğıdın kendisi değişti: artık y'yi gösteriyor. y'ye dokunulmadı.", "Now the slip itself changes: it points to y. y is untouched."], { v: "x=7 y=9 p=0x102" }],
  ["6", ["Yine “git ve koy”: bu kez y değişti.", "“Go and put” again: this time y changes."], { v: "x=7 y=1 p=0x102" }]]),
P("`int x = 5; int *p = &x;` Eşle.", "`int x = 5; int *p = &x;` Match.", [["`x`", "5"], ["`&x`", ["x'in ev numarası", "The house number of x"]], ["`*p`", ["Kâğıttaki adreste duran değer", "The value at that address"]], ["`int *p`", ["Yeni bir adres kâğıdı", "A new address slip"]]], "`*p` ile `x` aynı kutudur, iki farklı yoldan ulaşırsın.", "`*p` and `x` are the same box, reached two ways."),
W("Ekrana ne yazar?", "What does it print?", "12", "`*p` x'in kendisidir: 10 + 2.", "`*p` is x itself: 10 + 2.", { c: c`
int x = 10;
int *p = &x;
*p = *p + 2;
printf("%d", x);`, run: 1 }),
W("Peki bu? (arada boşluk bırak)", "And this? (leave a space)", "3 8", "`b = *p` o anki değeri kopyaladı. Sonra a değişse de b eski kopyada kaldı.", "`b = *p` copied the value of that moment. a changed later, b kept the copy.", { c: c`
int a = 3;
int *p = &a;
int b = *p;
*p = 8;
printf("%d %d", b, a);`, run: 1 }),
F("Pointer ile LED'in parlaklığını değiştir.", "Change the brightness through a pointer.", c`
int parlaklik = 100;
int ‹*›p = ‹&parlaklik›;
‹*p› = 200;
analogWrite(9, parlaklik);`, ["parlaklik", "p", "&p"], "Sonunda `parlaklik` 200 olur, adı hiç geçmese de.", "In the end `parlaklik` is 200, though we never named it."),
B("Program bazen çöküyor, bazen saçma değer yazıyor. Suçlu satır?", "The program sometimes crashes and sometimes prints nonsense. Which line is to blame?", c`
int hiz = 0;
int *p;
*p = 50;
Serial.println(hiz);`, 3, "p'ye adres yazılmadı, kâğıtta ne varsa oraya 50 koyuyor. Önce `p = &hiz;` gerekirdi.", "p was never given an address, so 50 goes wherever the slip happens to say. It needed `p = &hiz;` first."),
Q("`int *p = NULL;` ne işe yarar?", "What is `int *p = NULL;` good for?", [["“Kâğıt boş” demek: kullanmadan önce kontrol edebilirsin", "It says “the slip is empty”, so you can check before using it"], ["p'yi siler", "It deletes p"], ["p'ye 0 değeri koyar ve kullanabilirsin", "It puts the value 0 there and you may use it"], ["Belleği temizler", "It clears the memory"]], "`if (p != NULL) *p = 50;` yazmak bir alışkanlıktır ve seni kurtarır.", "Writing `if (p != NULL) *p = 50;` is a habit that will save you."),
V("`int x = 5; int *p = &x;` Doğru mu?", "`int x = 5; int *p = &x;` True?", ["Doğru", "True"], ["Yanlış", "False"], [["`*p == 5`", true], ["`p == 5`", false], ["`p == &x`", true], [["`p = 7;` x'i 7 yapar", "`p = 7;` makes x 7"], false], [["`*p = 7;` x'i 7 yapar", "`*p = 7;` makes x 7"], true]], "Yıldızsız p adrestir, yıldızlı p kutunun içidir.", "p without a star is the address, with a star the box's content.")
], { games: "bit1" });

LX("ptrf", ["Fonksiyona adres vermek", "Giving a function an address"],
["Fonksiyon senin kutunu değiştirsin istiyorsan ona kutunun yerini söyle.", "If a function must change your box, tell it where the box is."],
["Fonksiyona giden her şey **kopyadır**. Adres de kopyalanır ama aynı evi gösterir.", "Everything passed to a function is a **copy**. A copied address still shows the same house."], [
I("Arkadaşına ödevinin **fotokopisini** verirsen onun düzeltmeleri seninkinde görünmez. Defterinin **yerini** söylersen gelip doğrudan düzeltir.\nC'de fonksiyona verdiğin sayı fotokopidir. Değiştirilsin istiyorsan adresini verirsin.", "Give a friend a **photocopy** of your homework and their corrections do not appear in yours. Tell them **where your notebook is** and they correct it directly.\nIn C a number passed to a function is a photocopy. If it should be changed, pass its address.", { h: ["Fotokopi mi, defterin yeri mi?", "A photocopy, or where the notebook is?"] }),
Walk("Önce olmayan sürüm: fotokopi.", "First the version that fails: the photocopy.", c`
void artir(int n) {
  n = n + 1;
}

int sayac = 5;
artir(sayac);
Serial.println(sayac);`, [
  ["5-6", ["Kutuda 5 var. Fonksiyon çağrılıyor.", "The box holds 5. The function is called."], { v: "sayac=5" }],
  ["1", ["`n` yeni bir kutu; içine 5'in **kopyası** kondu.", "`n` is a new box holding a **copy** of 5."], { v: "sayac=5 n=5" }],
  ["2", ["Kopya 6 oldu. Asıl kutuya dokunulmadı.", "The copy becomes 6. The original is untouched."], { v: "sayac=5 n=6" }],
  ["7", ["`n` silindi. Ekrana 5 yazar.", "`n` is gone. It prints 5."], { v: "sayac=5", out: "5" }]]),
Walk("Şimdi olan sürüm: adres.", "Now the version that works: the address.", c`
void artir(int *n) {
  *n = *n + 1;
}

int sayac = 5;
artir(&sayac);
Serial.println(sayac);`, [
  ["5-6", ["Bu kez `&sayac` gidiyor: kutunun yeri.", "This time `&sayac` goes in: where the box is."], { v: "sayac=5" }],
  ["1", ["`n` bir adres kâğıdı, üstünde sayac'ın yeri yazıyor.", "`n` is a slip with the place of sayac on it."], { v: "sayac=5 n=0x100" }],
  ["2", ["O adrese git, 1 ekle. **Asıl kutu değişti.**", "Go to that address, add 1. **The original changes.**"], { v: "sayac=6 n=0x100" }],
  ["7", ["Ekrana 6 yazar.", "It prints 6."], { v: "sayac=6", out: "6" }]]),
F("İki kutunun içini değiş tokuş eden ünlü fonksiyon.", "The famous function that swaps two boxes.", c`
void degistir(int ‹*›a, int *b) {
  int gecici = ‹*a›;
  *a = ‹*b›;
  *b = ‹gecici›;
}`, ["&", "a", "b"], "Geçici kutu olmadan ilk değeri kaybederdin: iki bardağı değiştirmek için üçüncü bardak gerekir.", "Without the spare box you would lose the first value: swapping two glasses takes a third."),
W("Ekrana ne yazar?", "What does it print?", "7 2", "Adresleri gitti, içleri değişti.", "Their addresses went in, their contents swapped.", { c: c`
void degistir(int *a, int *b) { int g = *a; *a = *b; *b = g; }
int main(void) {
  int x = 2, y = 7;
  degistir(&x, &y);
  printf("%d %d", x, y);
}`, cpp: 1 }),
Q("Bir sensör fonksiyonu hem sıcaklık hem nem vermeli. `return` tek değer döndürür. Nasıl yaparsın?", "A sensor function must give temperature and humidity. `return` carries one value. How?", ["`oku(&sicaklik, &nem);`", "`oku(sicaklik, nem);`", "`return sicaklik, nem;`", "`oku() + oku();`"], "İki kutunun yerini verirsin, fonksiyon ikisini de doldurur. Sensör kütüphaneleri hep böyle yazılır.", "You give the places of two boxes and it fills both. Sensor libraries are all written this way."),
Q("`int a[5]; doldur(a, 5);` Dizide `&` neden yok?", "`int a[5]; doldur(a, 5);` Why is there no `&` for the array?", [["Dizinin adı zaten ilk elemanın adresidir", "An array's name already is the address of its first element"], ["Diziler kopyalanır", "Arrays are copied"], ["Unutulmuş, hata verir", "It was forgotten, it errors"], ["5 varsa gerekmez", "The 5 makes it unnecessary"]], "Bu yüzden eleman sayısını ayrıca vermek gerekir: fonksiyon yalnız nerede başladığını bilir.", "That is why the count is passed separately: the function only knows where it starts."),
B("`oku(sicaklik)` çağrısından sonra sıcaklık hep 0. Suçlu satır?", "After the call the temperature is always 0. Which line is to blame?", c`
void oku(float t) {
  t = sensorDegeri();
}
float sicaklik = 0;
oku(sicaklik);`, 1, "`float t` fotokopi alıyor. `void oku(float *t)` ve içinde `*t = …` olmalı, çağrıda da `&sicaklik`.", "`float t` takes a photocopy. It should be `void oku(float *t)` with `*t = …`, called with `&sicaklik`."),
O("Son 3 ölçümü fonksiyona doldurt, sonra yazdır.", "Let a function fill 3 readings, then print them.", ["int m[3];", "doldur(m, 3);", "for (int i = 0; i < 3; i++) {", "  Serial.println(m[i]);", "}"], "Dizi bir kez açılır, adresi verilir, fonksiyon doğrudan içine yazar.", "The array is opened once, its address given, and the function writes straight into it.")
], { games: "bit0 rover1" });

LX("struct", ["Struct: birbirine ait kutular", "Struct: boxes that belong together"],
["Dört motor, her birinin pini, hızı ve yönü. 12 ayrı değişken mi?", "Four motors, each with a pin, speed and direction. Twelve variables?"],
["Kutunun kendisi varsa nokta `.`, adresi varsa ok `->`.", "With the box itself use a dot `.`, with its address an arrow `->`."], [
I("Bir kimlik kartında ad, soyad ve numara birlikte durur, çünkü aynı kişiye aittir. Üçünü ayrı kâğıtlara yazmazsın.\n`struct` programın kimlik kartıdır. Motorun pini, hızı ve yönü tek pakettir; paketi bir fonksiyona tek seferde verirsin.", "An ID card keeps first name, last name and number together because they belong to one person. You do not write them on three slips.\nA `struct` is a program's ID card. A motor's pin, speed and direction are one package, and you hand it to a function in one go.", { h: ["Kimlik kartı", "An ID card"], c: c`
struct Motor {
  int pin;
  int hiz;
  bool ileri;
};

struct Motor sol = {5, 0, true};
sol.hiz = 120;` }),
Walk("Paketin içine nokta ile girersin.", "You reach inside the package with a dot.", c`
struct Motor { int pin; int hiz; };
struct Motor sol = {5, 0};
struct Motor sag = {6, 0};
sol.hiz = 120;
sag.hiz = sol.hiz - 20;
struct Motor *m = &sol;
m->hiz = 0;`, [
  ["1", ["Bu satır kutu açmaz, yalnız **kalıbı** tarif eder.", "This line opens no box, it only describes the **mould**."], {}],
  ["2-3", ["Kalıptan iki motor çıktı.", "Two motors come out of the mould."], { v: "sol.pin=5 sol.hiz=0 sag.pin=6 sag.hiz=0" }],
  ["4", ["Sol motorun hızı. Sağa dokunulmadı.", "The left motor's speed. The right one is untouched."], { v: "sol.pin=5 sol.hiz=120 sag.pin=6 sag.hiz=0" }],
  ["5", ["120 − 20 = 100.", "120 − 20 = 100."], { v: "sol.pin=5 sol.hiz=120 sag.pin=6 sag.hiz=100" }],
  ["6-7", ["`m` sol'un adresi. Adresten içeri girerken ok kullanılır: `m->hiz`.", "`m` is the address of sol. To enter through an address use the arrow: `m->hiz`."], { v: "sol.pin=5 sol.hiz=0 sag.pin=6 sag.hiz=100" }]]),
F("Motoru süren fonksiyon.", "The function that drives a motor.", c`
void sur(struct Motor ‹*›m, int hiz) {
  m‹->›hiz = hiz;
  analogWrite(m->‹pin›, hiz);
}
sur(‹&sol›, 150);`, [".", "sol", "Motor"], "Tek fonksiyon bütün motorlara yeter. Dört motor için dört fonksiyon yazmazsın.", "One function serves every motor. You do not write four."),
W("Ekrana ne yazar?", "What does it print?", "30", "10 + 20. Struct'lar da dizi olabilir.", "10 + 20. Structs can be put in arrays too.", { c: c`
struct Olcum { int sicaklik; int nem; };
struct Olcum d[2] = {{10, 40}, {20, 50}};
printf("%d", d[0].sicaklik + d[1].sicaklik);`, run: 1 }),
V("`struct Motor sol; struct Motor *m = &sol;` Yazım doğru mu?", "`struct Motor sol; struct Motor *m = &sol;` Is it written correctly?", ["Doğru", "Correct"], ["Yanlış", "Wrong"], [["`sol.hiz = 5;`", true], ["`m->hiz = 5;`", true], ["`m.hiz = 5;`", false], ["`sol->hiz = 5;`", false], ["`(*m).hiz = 5;`", true]], "`m->hiz` aslında `(*m).hiz`'ın kısa yazılışıdır.", "`m->hiz` is just short for `(*m).hiz`."),
Q("Bir teknede 6 sensör var. En derli toplu yol?", "A boat has 6 sensors. What is the tidiest way?", [["`struct Sensor s[6];` ve bir `for` döngüsü", "`struct Sensor s[6];` and a `for` loop"], ["18 ayrı değişken", "18 separate variables"], ["6 ayrı program", "6 separate programs"], ["Hepsini tek `int`'e yazmak", "Putting them all in one `int`"]], "Yedinci sensör gelince diziyi bir büyütürsün, döngüye dokunmazsın.", "When a seventh arrives you make the array one larger and leave the loop alone."),
B("Motorun hızı değişmiyor. Suçlu satır?", "The motor's speed never changes. Which line is to blame?", c`
void dur(struct Motor m) {
  m.hiz = 0;
}
dur(sol);`, 1, "Paketin tamamı fotokopilendi, fotokopideki hız sıfırlandı. `struct Motor *m` ile adres al.", "The whole package was photocopied and the copy's speed set to 0. Take the address with `struct Motor *m`."),
N("`struct { byte id; int deger; long zaman; }` Uno'da kaç bayt? (byte 1, int 2, long 4; Uno boşluk bırakmaz)", "`struct { byte id; int deger; long zaman; }` How many bytes on the Uno? (byte 1, int 2, long 4; the Uno leaves no gaps)", 7, 0, ["bayt", "bytes"], "1 + 2 + 4. 32 bit çiplerde araya boşluk girer; bunu “C tuzakları” bölümünde göreceksin.", "1 + 2 + 4. On 32-bit chips gaps appear; you will meet that in “C traps”.")
], { games: "bit1 rover1" });
moveUnit(t, "C tuzakları", "C++ ile gömülü");
}
