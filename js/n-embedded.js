// Gömülü: sonradan eklenen dersler / lessons added later. Ders adları sabit (g-...), araya yenisi eklenebilir.
"use strict";
{
const t = TRACKS.find(x => x.id == "g");
unitBefore(t, "Temeller", "Sıfırdan: Arduino ile", "From zero: with Arduino", "Kart, ilk program, LED, buton, seri port", "The board, first sketch, LED, button, serial port");
LX("kart", ["Karta bakalım", "Meet the board"],
["Arduino kartının üstünde ne var, hangisi ne iş yapar.", "What sits on an Arduino board and what each part does."],
["“Arduino” kartın ve kolay kütüphanelerin adı. Asıl beyin, üstündeki küçük siyah çip.", "“Arduino” names the board and its easy libraries. The brain is the small black chip."], [
I("Mikrodenetleyici, tek çipe sığmış küçük bir bilgisayardır: işlemci, bellek ve dış dünyaya açılan **pinler**. Arduino Uno'da bu çip ATmega328P'dir. Bilgisayarda yazdığın program USB'den çipe yüklenir ve elektrik geldiği her an baştan çalışır.", "A microcontroller is a small computer on one chip: processor, memory and **pins** to the outside world. On an Arduino Uno it is the ATmega328P. You write the program on your PC, upload it over USB, and it runs from the start every time power arrives."),
P("Parçayı işine eşle.", "Match the part to its job.", [[["USB girişi", "USB port"], ["Program yükler, güç verir", "Uploads code, gives power"]], [["Dijital pin", "Digital pin"], ["0 V ya da 5 V", "0 V or 5 V"]], [["Analog giriş", "Analog input"], ["Gerilimi sayıya çevirir", "Turns voltage into a number"]], [["GND", "GND"], ["Devrenin 0 noktası", "The circuit's zero point"]]], "Her devrede akımın geri dönebileceği bir GND bağlantısı gerekir.", "Every circuit needs a GND connection for current to return."),
Q("Karttaki reset düğmesine bastın. Programa ne olur?", "You press the board's reset button. What happens to the program?", [["Baştan çalışmaya başlar, silinmez", "It restarts, it is not erased"], ["Silinir", "It is erased"], ["Kaldığı yerden sürer", "It continues where it was"], ["Bilgisayara geri gider", "It goes back to the PC"]], "Program flash bellektedir; güç kesilse de kalır. Değişkenler ise RAM'dedir ve sıfırlanır.", "Code lives in flash and survives power loss. Variables live in RAM and are lost."),
V("Bu iş için Arduino gibi bir kart uygun mu?", "Is a board like Arduino a good fit?", ["Uygun", "Good fit"], ["Uygun değil", "Poor fit"], [[["Isıya göre fan açmak", "Switching a fan by temperature"], true], [["Motorun hızını ayarlamak", "Controlling motor speed"], true], [["4K kameradan yüz tanımak", "Face recognition from a 4K camera"], false], [["Web tarayıcısı çalıştırmak", "Running a web browser"], false]], "Uno'da 2 KB RAM var. Bir 4K kare ise megabaytlar tutar.", "The Uno has 2 KB of RAM. One 4K frame takes megabytes."),
O("Yeni başlayan için ilk çalıştırma sırası.", "The first-run order for a beginner.", [["Kartı USB ile bağla", "Connect the board by USB"], ["Kart türünü ve portu seç", "Pick board type and port"], ["Programı yaz ve derle", "Write and compile the sketch"], ["Yükle", "Upload"], ["LED'e ya da seri monitöre bakıp doğrula", "Verify on the LED or serial monitor"]], "“Port bulunamadı” hatasında ilk şüpheli, yalnız şarj eden USB kablosudur.", "On “port not found”, first suspect a charge-only USB cable.") ]);
LX("setup", ["setup ve loop", "setup and loop"],
["Her Arduino programının iki parçası.", "The two parts of every sketch."],
["`setup` bir kez, `loop` sonsuza dek çalışır. Yanlış yere yazılan satır en sık başlangıç hatasıdır.", "`setup` runs once, `loop` forever. A line in the wrong one is the classic first mistake."], [
I("`setup()` açılışta **bir kez** çalışır: pinleri ayarlarsın. `loop()` bitince **yeniden başlar**, durmadan. Her komut `;` ile biter; `{ }` bir grubu sarar; `//` sonrası nottur, çalışmaz.", "`setup()` runs **once** at power-up: configure pins there. `loop()` **starts again** whenever it ends. Each statement ends with `;`, `{ }` wraps a group, and text after `//` is a note."),
O("LED yakan en kısa programı kur.", "Build the shortest program that lights an LED.", ["void setup() {", "  pinMode(13, OUTPUT);", "  digitalWrite(13, HIGH);", "}", "void loop() {}"], "LED'in yanması için loop'ta bir şey gerekmez; pin son değerini korur.", "Nothing is needed in loop; a pin keeps its last value."),
Q("`Serial.println(\"merhaba\")` satırını `loop` içine yazdın. Ne görürsün?", "You put `Serial.println(\"hello\")` in `loop`. What do you see?", [["Durmadan akan “merhaba” satırları", "“hello” lines streaming endlessly"], ["Tek “merhaba”", "One “hello”"], ["Hiçbir şey", "Nothing"], ["Derleme hatası", "A compile error"]], "Bir kez istiyorsan yeri `setup`.", "If you want it once, it belongs in `setup`."),
B("Derlenmiyor. Hangi satırda eksik var?", "It does not compile. Which line is missing something?", c`
void setup() {
  pinMode(13, OUTPUT);
  digitalWrite(13, HIGH)
}
void loop() {}`, 3, "Noktalı virgül yok. Derleyici hatayı çoğu zaman bir **sonraki** satırda gösterir.", "The semicolon is missing. Compilers often report it on the **next** line."),
W("`setup` içinde `x = 0`, `loop` içinde `x = x + 2`. loop 5 kez döndü. x kaç?", "`x = 0` in `setup`, `x = x + 2` in `loop`. After 5 loops, x is?", "10", "Her turda 2 eklenir: 5 · 2.", "Each pass adds 2: 5 · 2.") ]);
LX("blink", ["LED yakıp söndürmek", "Blinking an LED"],
["Gömülünün “merhaba dünya”sı.", "The “hello world” of embedded."],
["`delay` beklerken çip başka hiçbir şey yapmaz. Bu, ileride en çok canını sıkacak konu.", "During `delay` the chip does nothing else. This will bother you most later."], [
I("`digitalWrite(13, HIGH)` pine 5 V verir, `LOW` 0 V. `delay(500)` 500 milisaniye bekletir; 1000 ms = 1 saniye. Yakıp söndürmek için iki bekleme gerekir: biri yanık, biri sönük süre.", "`digitalWrite(13, HIGH)` puts 5 V on the pin, `LOW` 0 V. `delay(500)` waits 500 milliseconds; 1000 ms = 1 second. Blinking needs two waits: one lit, one dark."),
B("LED hep yanık görünüyor. Kodda ne eksik, hangi satırdan sonra?", "The LED looks always on. After which line is something missing?", c`
void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
}`, 4, "LOW'dan sonra bekleme yok; loop hemen başa döner ve LED mikrosaniyeler içinde yeniden yanar.", "No wait after LOW; loop restarts and the LED turns on again within microseconds."),
N("LED saniyede 2 kez yanıp sönsün, yanık ve sönük süre eşit. Her `delay` kaç ms?", "Blink twice per second with equal on and off times. Each `delay` is how many ms?", 250, 0, "ms", "Bir tur 500 ms, yarısı 250.", "One cycle is 500 ms, half is 250."),
Q("`delay(5000)` sürerken butona kısa bastın. Program fark eder mi?", "You tap a button during `delay(5000)`. Does the program notice?", [["Hayır, o sırada pine bakmıyor", "No, it is not looking at the pin"], ["Evet, hemen", "Yes, at once"], ["Evet, delay kısalır", "Yes, the delay shortens"], ["Kart resetlenir", "The board resets"]], "Çözümü birkaç adım sonra: `millis()` ile beklemeden zaman tutmak.", "The fix comes a few steps later: timing with `millis()` instead of waiting."),
F("SOS'in S harfi: üç kısa yanma. Tamamla.", "The S in SOS: three short flashes. Complete it.", c`
for (int i = 0; ‹i < 3›; i++) {
  digitalWrite(13, ‹HIGH›);
  delay(200);
  digitalWrite(13, ‹LOW›);
  delay(200);
}`, ["i <= 3", "i > 3"], "i = 0, 1, 2: üç tur. `<=` yazsan dört olurdu.", "i = 0, 1, 2: three passes. `<=` would give four.") ]);
LX("degisken", ["Değişken ve tür", "Variables and types"],
["Sayıyı bir kutuda saklamak ve kutunun boyunu seçmek.", "Storing a number in a box and choosing its size."],
["Kutu küçükse sayı taşar ve başa döner. Hata mesajı çıkmaz.", "If the box is too small the number wraps around. No error appears."], [
I("`int sayac = 0;` “sayac adında, tam sayı tutan bir kutu aç, içine 0 koy” demektir. `=` eşitlik değil, **atama**dır. Uno'da `byte` 0–255, `int` −32768–32767, `long` yaklaşık ±2 milyar tutar. `float` ondalıklı, `bool` doğru/yanlış.", "`int count = 0;` means “open a box named count holding an integer, put 0 in it”. `=` is **assignment**, not equality. On the Uno `byte` holds 0–255, `int` −32768–32767, `long` about ±2 billion. `float` has decimals, `bool` is true/false."),
P("Veriyi uygun türe eşle.", "Match the data to a type.", [[["Kapı açık mı?", "Is the door open?"], ["bool", "bool"]], [["LED parlaklığı 0–255", "LED brightness 0–255"], ["byte", "byte"]], [["23,7 derece", "23.7 degrees"], ["float", "float"]], [["Açılıştan beri geçen ms", "Milliseconds since power-up"], ["unsigned long", "unsigned long"]]], "Uno'da `int` 32767'de dolar; ms sayacı yalnız 32 saniye dayanır.", "On the Uno `int` fills at 32767, so a ms counter lasts only 32 seconds."),
W("Ekrana ne basar?", "What does it print?", "6", "x önce 5, sonra kendisi + 1 olur.", "x starts at 5, then becomes itself + 1.", { c: c`
int x = 5;
int y = x;
x = x + 1;
y = x;
printf("%d", y);`, run: 1 }),
W("`byte b = 250;` sonra 10 kez `b = b + 1`. b kaç olur?", "`byte b = 250;` then ten times `b = b + 1`. What is b?", "4", "255'ten sonra 0 gelir: 260 − 256 = 4.", "After 255 comes 0: 260 − 256 = 4."),
W("Ekrana ne basar? (tam sayı bölmesi)", "What does it print? (integer division)", "3 1", "7/2 tam sayılarda 3'tür, kalan `%` ile bulunur.", "7/2 is 3 in integers; `%` gives the remainder.", { c: c`
int a = 7, b = 2;
printf("%d %d", a / b, a % b);`, run: 1 }) ]);
LX("buton", ["Buton okumak", "Reading a button"],
["Dış dünyadan 0 ya da 1 almak ve karar vermek.", "Reading a 0 or 1 from outside and deciding."],
["`INPUT_PULLUP` ile basılı buton **LOW** okunur. Ters gelir ama doğrudur.", "With `INPUT_PULLUP` a pressed button reads **LOW**. It feels inverted but is right."], [
I("Boşta duran giriş pini anten gibidir: rastgele 0 ve 1 okur. `pinMode(2, INPUT_PULLUP)` çipin içindeki dirençle pini 5 V'a bağlar. Buton pini GND'ye çeker. Yani basmazken HIGH, basınca LOW.", "An unconnected input acts like an antenna and reads random values. `pinMode(2, INPUT_PULLUP)` ties the pin to 5 V through an internal resistor. The button pulls it to GND: HIGH when released, LOW when pressed."),
F("Butona basılıyken LED yansın.", "Light the LED while the button is pressed.", c`
void setup() {
  pinMode(2, ‹INPUT_PULLUP›);
  pinMode(13, OUTPUT);
}
void loop() {
  if (digitalRead(2) ‹==› ‹LOW›)
    digitalWrite(13, HIGH);
  else
    digitalWrite(13, LOW);
}`, ["OUTPUT", "=", "HIGH"], "Karşılaştırma iki eşittir ister: `==`.", "Comparison needs two equal signs: `==`."),
B("LED hep yanıyor, butonun etkisi yok. Hangi satır?", "The LED is always on whatever the button does. Which line?", c`
int durum = digitalRead(2);
if (durum = 1) {
  digitalWrite(13, HIGH);
} else {
  digitalWrite(13, LOW);
}`, 2, "Tek `=` atar: durum 1 olur, koşul hep doğru. Derleyici uyarılarını açık tut.", "A single `=` assigns: durum becomes 1 and the test is always true. Keep compiler warnings on."),
Q("Butona bir kez bastın, sayaç 5 arttı. En olası neden?", "One press raised the counter by 5. Most likely cause?", [["Kontak birkaç ms zıplıyor ve loop çok hızlı", "The contact bounces for a few ms and loop is fast"], ["Buton bozuk", "A broken button"], ["Pin 5 V'a dayanmıyor", "The pin cannot take 5 V"], ["Değişken int değil", "The variable is not int"]], "Lab bölümündeki “Buton sıçraması” ile bunu görebilirsin.", "See it in “Button bounce” in the Lab."),
M("`&&` (ve), `||` (veya), `!` (değil). a = true, b = false. Hangileri doğru (true)?", "`&&` (and), `||` (or), `!` (not). a = true, b = false. Which are true?", 2, [["`a || b`", "`a || b`"], ["`a && !b`", "`a && !b`"], ["`a && b`", "`a && b`"], ["`!a || b`", "`!a || b`"]], "`!b` doğrudur, a ile birlikte doğru verir.", "`!b` is true, so together with a it is true.") ]);
LX("seri", ["Seri monitör", "The serial monitor"],
["Çipin içinde ne olduğunu bilgisayarda görmek.", "Seeing on your PC what happens inside the chip."],
["İki taraftaki hız (baud) aynı değilse ekrana anlamsız karakter düşer.", "If the speed (baud) differs on each side you get garbage characters."], [
I("`Serial.begin(9600)` hattı açar, `Serial.println(x)` değeri yazdırır. Hata aramanın ilk aracı budur: “program buraya geldi mi, değişken kaç?” sorularını yazdırarak cevaplarsın. Arkada UART çalışır, ileride onu register seviyesinde kuracaksın.", "`Serial.begin(9600)` opens the line, `Serial.println(x)` prints a value. It is your first debugging tool: print to learn “did we reach here, what is this variable?”. Underneath is the UART, which you will later set up at register level."),
W("Seri monitörde ne görünür?\n`Serial.print(\"T=\"); Serial.print(25); Serial.println(\"C\");`", "What appears?\n`Serial.print(\"T=\"); Serial.print(25); Serial.println(\"C\");`", "T=25C", "`print` satır atlamaz, `println` sonunda atlar.", "`print` stays on the line, `println` ends it."),
P("Belirtiyi nedene eşle.", "Match symptom to cause.", [[["Anlamsız karakterler", "Garbage characters"], ["Baud farklı", "Different baud"]], [["Ekran bomboş", "Blank screen"], ["`Serial.begin` yok", "No `Serial.begin`"]], [["Yükleme hata veriyor", "Upload fails"], ["Port seçili değil ya da 0/1 dolu", "Port not set or pins 0/1 in use"]], [["Yazılar çok hızlı akıyor", "Text races by"], ["loop'ta bekleme yok", "No pacing in loop"]]], "Uno'da 0 ve 1 numaralı pinler USB ile aynı hattı paylaşır.", "On the Uno pins 0 and 1 share the line with USB."),
F("PC'den gelen harfe göre LED'i yönet.", "Drive the LED from a letter sent by the PC.", c`
if (Serial.‹available›() > 0) {
  char k = Serial.‹read›();
  if (k == ‹'1'›) digitalWrite(13, HIGH);
  if (k == '0') digitalWrite(13, LOW);
}`, ["print", "1", "begin"], "Klavyeden gelen '1' bir karakterdir, değeri 49'dur; sayı olan 1 değildir.", "The '1' from the keyboard is a character with value 49, not the number 1."),
W("`char k = '7'; int n = k - '0';` n kaç?", "`char k = '7'; int n = k - '0';` What is n?", "7", "'7' = 55, '0' = 48. Fark rakamın kendisidir.", "'7' = 55, '0' = 48. The difference is the digit.") ]);
LX("analog", ["Analog okumak", "Reading analog values"],
["Potansiyometre ve sensörden gelen ara değerler.", "In-between values from a knob or sensor."],
["`analogRead` volt değil, 0–1023 arası bir sayı verir. Çevirmek senin işin.", "`analogRead` returns 0–1023, not volts. Converting is your job."], [
I("Uno'nun ADC'si 0–5 V arasını 1024 basamağa böler. 0 V → 0, 5 V → 1023, 2,5 V → yaklaşık 512. Volt = okunan · 5,0 / 1023. `map(x, 0, 1023, 0, 180)` bir aralığı ötekine taşır.", "The Uno's ADC splits 0–5 V into 1024 steps. 0 V → 0, 5 V → 1023, 2.5 V → about 512. Volts = reading · 5.0 / 1023. `map(x, 0, 1023, 0, 180)` carries one range to another."),
N("analogRead 341 verdi. Gerilim kaç V? (iki ondalık)", "analogRead gave 341. Voltage in V? (two decimals)", 1.67, .01, "V", "341 · 5 / 1023 = 1,67 V.", "341 · 5 / 1023 = 1.67 V."),
B("Ekranda hep 0.00 V görünüyor. Hangi satır?", "It always shows 0.00 V. Which line?", c`
int ham = analogRead(A0);
float volt = ham / 1023 * 5.0;
Serial.println(volt);`, 2, "`ham / 1023` iki tam sayının bölmesi: 1023'ten küçük her şey 0 olur. `ham * 5.0 / 1023` yaz.", "`ham / 1023` divides integers: anything below 1023 gives 0. Write `ham * 5.0 / 1023`."),
N("LM35 her derecede 10 mV verir. Çıkış 0,27 V. Sıcaklık kaç °C?", "An LM35 gives 10 mV per degree. Output is 0.27 V. Temperature in °C?", 27, .1, "°C", "0,27 / 0,01 = 27.", "0.27 / 0.01 = 27."),
Q("Potansiyometre sabitken değer 511, 513, 512, 510 diye oynuyor. Doğru yorum?", "With the knob still, readings go 511, 513, 512, 510. What does it mean?", [["Normal gürültü, birkaç okumanın ortalaması yeter", "Normal noise, averaging a few readings is enough"], ["ADC bozuk", "The ADC is broken"], ["Kod yanlış", "The code is wrong"], ["Potansiyometre ters bağlı", "The knob is wired backwards"]], "Gerçek sensör hiç kıpırdamayan değer vermez. Tam sabit değer çoğu zaman kopuk ya da doymuş hat demektir.", "Real sensors never sit still. A perfectly constant reading often means a broken or saturated line.") ]);
LX("pwmbas", ["Parlaklık ve hız: analogWrite", "Brightness and speed: analogWrite"],
["Sadece aç/kapa yapabilen pinle ara değer elde etmek.", "Getting in-between values from an on/off pin."],
["`analogWrite` gerçek analog gerilim vermez; çok hızlı açıp kapatır.", "`analogWrite` gives no true analog voltage; it switches very fast."], [
I("Pini saniyede yüzlerce kez açıp kapat. Göz ve motor ortalamayı hisseder. Açık kalma oranına **doluluk** (duty) denir: `analogWrite(9, 127)` yaklaşık %50. Yalnız yanında ~ işareti olan pinlerde çalışır.", "Switch the pin hundreds of times per second. Eyes and motors feel the average. The on-share is the **duty cycle**: `analogWrite(9, 127)` is about 50 %. It works only on pins marked ~.", { sim: "pwm" }),
N("`analogWrite(9, 64)` yaklaşık yüzde kaç doluluk? (tam sayı)", "`analogWrite(9, 64)` is about what duty in %? (integer)", 25, .5, "%", "64 / 255 ≈ 0,25.", "64 / 255 ≈ 0.25."),
F("Potansiyometreyle LED parlaklığı.", "LED brightness from a knob.", c`
int p = ‹analogRead›(A0);          // 0-1023
int d = map(p, 0, ‹1023›, 0, ‹255›);
analogWrite(9, d);`, ["digitalRead", "180", "100"], "Kaynak aralık ADC'nin, hedef aralık PWM'in sınırıdır.", "The source range is the ADC's, the target range is PWM's."),
B("LED yavaşça parlayıp sonra pat diye sönüyor ve bu hiç bitmiyor. Hangi satır?", "The LED slowly brightens then snaps off, endlessly. Which line?", c`
for (byte i = 0; i <= 255; i++) {
  analogWrite(9, i);
  delay(10);
}
Serial.println("bitti");`, 1, "`byte` 255'ten sonra 0 olur; `i <= 255` hep doğru kalır. `int i` yaz.", "After 255 a `byte` becomes 0, so `i <= 255` stays true. Use `int i`."),
Q("Motoru doğrudan Arduino pinine bağlamak neden yanlış?", "Why not wire a motor straight to an Arduino pin?", [["Pin ~20 mA verebilir, motor yüzlerce mA ister", "A pin gives ~20 mA, a motor wants hundreds"], ["Motor AC ister", "Motors need AC"], ["Pin 5 V vermez", "The pin has no 5 V"], ["Yalnız USB engeller", "Only USB prevents it"]], "Araya transistör ya da motor sürücü girer. Elektronik yolunda ayrıntısı var.", "A transistor or motor driver goes between. See the Electronics track.") ]);

unitBefore(t, "Temeller", "Sıfırdan: program kurmak", "From zero: building programs", "Döngü, dizi, fonksiyon, millis ve ilk robot", "Loops, arrays, functions, millis and a first robot");
LX("dongu", ["Döngüler ve diziler", "Loops and arrays"],
["Aynı işi çok kez, çok veriye yapmak.", "Doing one job many times on many values."],
["Dizi 0'dan sayar. 5 elemanlı dizinin son elemanı [4]'tür.", "Arrays count from 0. The last of 5 elements is [4]."], [
I("`int s[5] = {3, 8, 2, 9, 4};` yan yana 5 kutu açar: `s[0]` 3, `s[4]` 4. `for (int i = 0; i < 5; i++)` hepsini sırayla gezer. `while (koşul)` ise koşul doğru kaldıkça döner.", "`int s[5] = {3, 8, 2, 9, 4};` opens 5 boxes side by side: `s[0]` is 3, `s[4]` is 4. `for (int i = 0; i < 5; i++)` visits them all. `while (condition)` repeats while it is true."),
W("Ekrana ne basar?", "What does it print?", "26", "3 + 8 + 2 + 9 + 4.", "3 + 8 + 2 + 9 + 4.", { c: c`
int s[5] = {3, 8, 2, 9, 4};
int top = 0;
for (int i = 0; i < 5; i++) top += s[i];
printf("%d", top);`, run: 1 }),
B("Ortalama bazen saçma çıkıyor. Hangi satır?", "The average is sometimes nonsense. Which line?", c`
int s[10];
int top = 0;
for (int i = 0; i <= 10; i++) {
  top += s[i];
}
int ort = top / 10;`, 3, "`i <= 10` s[10]'u da okur: dizinin dışı. C seni uyarmaz.", "`i <= 10` also reads s[10], outside the array. C does not warn you."),
W("Ekrana ne basar?", "What does it print?", "0 2 4", "i ikişer artar, 6'da durur.", "i steps by two and stops at 6.", { c: c`
for (int i = 0; i < 6; i += 2) {
  if (i) printf(" ");
  printf("%d", i);
}`, run: 1 }),
O("Dizideki en büyük değeri bul.", "Find the largest value in an array.", ["int enb = s[0];", "for (int i = 1; i < 5; i++) {", "  if (s[i] > enb)", "    enb = s[i];", "}"], "Başlangıcı 0 değil ilk eleman yap; değerler eksi olabilir.", "Start from the first element, not 0; values may be negative.") ]);
LX("fonk", ["Fonksiyon yazmak", "Writing functions"],
["Kodu parçalara ayırıp isim vermek.", "Splitting code into named parts."],
["Fonksiyona verilen sayı **kopyadır**; içeride değiştirmek dışarıyı etkilemez.", "A number passed to a function is a **copy**; changing it inside does not affect the outside."], [
I("`float mesafe(int sure) { return sure * 0.0343 / 2; }` Başta **dönüş türü**, parantezde **girdiler**, `return` ile sonuç. Geri bir şey vermeyen fonksiyon `void`'dir. İyi isim, yorum satırından değerlidir: `motorDur()`.", "`float distance(int us) { return us * 0.0343 / 2; }` First the **return type**, inputs in parentheses, the result via `return`. A function returning nothing is `void`. A good name beats a comment: `stopMotor()`."),
W("Ekrana ne basar?", "What does it print?", "5", "`art` kopyayı artırır; x 5 kalır.", "`art` increments a copy; x stays 5.", { cpp: 1, c: c`
void art(int a) { a = a + 1; }
int main() {
  int x = 5;
  art(x);
  printf("%d", x);
}` }),
F("İki değer arasına sıkıştıran fonksiyon.", "A function that clamps a value.", c`
int sinirla(int x, int alt, int ust) {
  if (x < alt) return ‹alt›;
  if (x > ust) return ‹ust›;
  return ‹x›;
}`, ["0", "void"], "Motor komutundan önce bunu çağırmak, bir hatanın robotu fırlatmasını önler.", "Calling this before a motor command keeps one bug from launching the robot."),
Q("Aynı 6 satırı üç yere kopyaladın. En iyi adım?", "You pasted the same 6 lines in three places. Best step?", [["Fonksiyon yapıp farkları parametre olarak vermek", "Make it a function and pass the differences"], ["Dördüncü kopyayı da eklemek", "Add a fourth copy"], ["Yorum yazmak", "Add comments"], ["delay eklemek", "Add delays"]], "Hata bir yerde düzelir. Üç kopyanın biri hep unutulur.", "A bug gets fixed once. One of three copies is always forgotten."),
W("Ekrana ne basar?", "What does it print?", "9 5", "`static` olmayan yerel değişken her çağrıda baştan başlar; sonuç yalnız girdiye bağlıdır.", "Non-static locals restart each call; the result depends only on the input.", { cpp: 1, c: c`
int f(int n) { int t = 1; t = t + 2 * n; return t; }
int main() { printf("%d ", f(4)); printf("%d", f(2)); }` }) ]);
LX("millis", ["Beklemeden zaman tutmak: millis", "Timing without waiting: millis"],
["Aynı anda LED yakıp sönsün, buton okunsun, motor dönsün.", "Blink, read a button and run a motor at the same time."],
["Kalıp hep aynı: “son yaptığımdan beri yeterince zaman geçti mi?”", "Always the same pattern: “has enough time passed since I last did it?”"], [
I("`millis()` açılıştan beri geçen ms'yi verir. Yemek yaparken saatin başında beklemezsin, arada bakarsın. Kod da öyle: loop hızla döner, her işin kendi “son zamanı” vardır.", "`millis()` returns ms since power-up. You do not stare at the clock while cooking; you glance at it. Same here: loop spins fast and each job keeps its own “last time”."),
F("LED 500 ms'de bir değişsin, loop hiç takılmasın.", "Toggle the LED every 500 ms without blocking loop.", c`
unsigned long son = 0;
void loop() {
  if (‹millis()› - son >= 500) {
    ‹son› = millis();
    digitalWrite(13, !digitalRead(13));
  }
  butonaBak();
}`, ["delay(500)", "millis"], "Çıkarmayı hep `simdi - son` biçiminde yaz; 49 gün sonraki taşmada bile doğru çalışır.", "Always write `now - last`; it stays right even at the 49-day overflow."),
Q("Yukarıdaki kodda `son` neden `int` olamaz?", "Why can `son` not be `int` here?", [["32 saniye sonra taşar ve zamanlama bozulur", "It overflows after 32 seconds and breaks timing"], ["int yavaştır", "int is slow"], ["millis metin döndürür", "millis returns text"], ["Olabilir, fark etmez", "It can, no difference"]], "Uno'da int 16 bit. Sahada “yarım dakika sonra bozuluyor” diyen hatanın yarısı budur.", "int is 16 bits on the Uno. Half of “it breaks after half a minute” bugs are this."),
O("Üç işi farklı hızda yürüten loop.", "A loop running three jobs at different rates.", ["unsigned long t = millis();", "if (t - sonSensor >= 20) { sonSensor = t; sensorOku(); }", "if (t - sonMotor >= 50) { sonMotor = t; motorAyarla(); }", "if (t - sonYaz >= 1000) { sonYaz = t; ekranaYaz(); }"], "Bu, işbirlikçi zamanlayıcının en küçük halidir. Algoritma yolunda büyüteceksin.", "This is the smallest cooperative scheduler. You will grow it in the Algorithms track."),
Q("Bir iş 300 ms sürüyor. 20 ms'lik sensör okuma ne olur?", "One job takes 300 ms. What happens to the 20 ms sensor job?", [["O sırada hiç çalışmaz, gecikir", "It does not run meanwhile and is late"], ["Arka planda sürer", "It continues in the background"], ["Kart ikinci çekirdeğe geçer", "The board uses a second core"], ["Daha hızlı çalışır", "It runs faster"]], "Kalıp ancak her iş kısa sürerse işe yarar. Uzun işi adımlara böl.", "The pattern works only if each job is short. Split long jobs into steps.") ]);
LX("sensor", ["Sensör ve kütüphane", "Sensors and libraries"],
["Hazır kütüphaneyle sensör okumak, sonucu sorgulamak.", "Reading a sensor with a library and questioning the result."],
["Kütüphane her zaman bir sayı döndürür. Sensör takılı değilken bile.", "A library always returns a number, even with no sensor attached."], [
I("HC-SR04 ultrasonik sensör: TRIG'e 10 µs darbe verirsin, ECHO pini sesin gidip geldiği süre boyunca HIGH kalır. Ses 1 µs'de 0,0343 cm gider. Yol gidiş-dönüş olduğu için **ikiye bölersin**.", "HC-SR04 ultrasonic sensor: pulse TRIG for 10 µs, then ECHO stays HIGH for the round trip. Sound covers 0.0343 cm per µs. Because it goes and returns, **divide by two**."),
N("ECHO 1166 µs sürdü. Mesafe kaç cm? (tam sayı)", "ECHO lasted 1166 µs. Distance in cm? (integer)", 20, .1, "cm", "1166 · 0,0343 / 2 = 20.", "1166 · 0.0343 / 2 = 20."),
O("HC-SR04'ü oku.", "Read the HC-SR04.", ["digitalWrite(TRIG, LOW); delayMicroseconds(2);", "digitalWrite(TRIG, HIGH); delayMicroseconds(10);", "digitalWrite(TRIG, LOW);", "unsigned long us = pulseIn(ECHO, HIGH, 25000);", "float cm = us * 0.0343 / 2;"], "Son parametre zaman aşımıdır. Vermezsen, yankı gelmeyince program 1 saniye takılır.", "The last argument is a timeout. Without it a missing echo blocks for 1 second."),
Q("Yankı gelmedi, `pulseIn` 0 döndü, mesafe 0 cm çıktı. Robot ne yapmalı?", "No echo: `pulseIn` returned 0, so distance is 0 cm. What should the robot do?", [["0'ı “ölçüm yok” sayıp ayrı ele almak", "Treat 0 as “no reading” and handle it separately"], ["Engel dibinde deyip geri gitmek", "Assume an obstacle and reverse"], ["Yok saymak ve tam gaz", "Ignore it and go full speed"], ["Resetlenmek", "Reset"]], "0, “çok yakın” da “hiç yankı yok” da olabilir. Geçersiz ölçüm için ayrı bir durum tut.", "0 may mean “very close” or “no echo”. Keep a separate state for invalid readings."),
M("Yeni bir sensörü bağlarken datasheet'ten önce neye bakarsın?", "Connecting a new sensor, what do you check first in the datasheet?", 3, [["Besleme gerilimi", "Supply voltage"], ["Sinyal gerilimi 3,3 V mu 5 V mu", "Signal level, 3.3 V or 5 V"], ["Haberleşme türü ve adresi", "Bus type and address"], ["Kutunun rengi", "The colour of the box"], ["Üreticinin kuruluş yılı", "The maker's founding year"]], "İlk ikisi kartı yakmanı, üçüncüsü saatlerce boşa uğraşmanı önler.", "The first two save the board, the third saves you hours.") ]);
LX("motor", ["Servo ve DC motor", "Servo and DC motors"],
["Robotu hareket ettiren iki temel motor.", "The two basic motors that move a robot."],
["Motorun gücü ayrı kaynaktan, GND'si ortak olsun.", "Power motors from a separate supply but share GND."], [
I("**Servo** açıya gider: `servo.write(90)`. **DC motor** sürekli döner; yönü ve hızı için **sürücü kartı** gerekir (L298N, TB6612). Sürücüde iki yön pini ve bir PWM hız pini bulunur.", "A **servo** goes to an angle: `servo.write(90)`. A **DC motor** spins; direction and speed need a **driver board** (L298N, TB6612) with two direction pins and one PWM pin."),
P("L298N girişini sonuca eşle.", "Match L298N inputs to the result.", [["IN1=1 IN2=0", ["İleri", "Forward"]], ["IN1=0 IN2=1", ["Geri", "Backward"]], ["IN1=1 IN2=1", ["Fren", "Brake"]], ["ENA=0", ["Boşta döner", "Coasts"]]], "Fren iki ucu birleştirir; boşta bırakmak motoru serbest bırakır.", "Braking shorts the terminals; coasting lets the motor spin freely."),
F("Eksi hız geri, artı hız ileri olsun.", "Negative speed reverses, positive goes forward.", c`
void motor(int hiz) {
  hiz = constrain(hiz, -255, 255);
  digitalWrite(IN1, hiz ‹>› 0);
  digitalWrite(IN2, hiz ‹<› 0);
  analogWrite(EN, ‹abs›(hiz));
}`, ["map", "=="], "Tek fonksiyon, işaretli hız: robot kodunun geri kalanı çok sadeleşir.", "One function with signed speed makes the rest of the robot code much simpler."),
Q("Servo hareket edince Arduino resetleniyor. En olası neden?", "The Arduino resets whenever the servo moves. Most likely cause?", [["Servo 5 V hattını çökertiyor", "The servo collapses the 5 V rail"], ["Kütüphane sürümü", "Library version"], ["Servo açısı fazla", "The angle is too large"], ["PWM frekansı", "PWM frequency"]], "Servoya ayrı 5 V kaynak ver, GND'leri birleştir.", "Give the servo its own 5 V supply and join the grounds."),
Q("Neden motor kaynağının ve Arduino'nun GND'si birleşmeli?", "Why must the motor supply and Arduino share GND?", [["“1” ve “0” GND'ye göre ölçülür; ortak nokta yoksa sinyal anlamsız", "“1” and “0” are measured against GND; without it signals mean nothing"], ["Pil daha uzun dayanır", "The battery lasts longer"], ["Motor hızlanır", "The motor spins faster"], ["Kablo azalır", "Fewer wires"]], "Gerilim iki nokta arasındaki farktır.", "Voltage is a difference between two points.") ]);
LX("debug", ["Hata bulma alışkanlığı", "The debugging habit"],
["Rastgele değiştirmek yerine soruyu ikiye bölmek.", "Halving the question instead of changing things at random."],
["Bir seferde **tek** şey değiştir.", "Change **one** thing at a time."], [
I("Sıra: 1. Belirtiyi tek cümle yaz. 2. En son ne çalışıyordu? 3. Zinciri ortadan böl (sensör → okuma → karar → motor) ve ortada ne olduğuna bak. 4. Tahminini söyle, sonra dene. Tahminsiz deneme şans oyunudur.", "Order: 1. Write the symptom in one sentence. 2. What last worked? 3. Cut the chain in the middle (sensor → read → decide → motor) and look there. 4. State a guess, then test. Testing without a guess is gambling."),
O("Motor dönmüyor. En çok bilgi veren sırayla kontrol et.", "The motor does not turn. Check in the most informative order.", [["Seri porttan hız komutunu yazdır", "Print the speed command"], ["Sürücünün girişinde PWM var mı ölç", "Measure PWM at the driver input"], ["Sürücünün çıkışında gerilim var mı ölç", "Measure voltage at the driver output"], ["Motoru doğrudan pile bağla", "Connect the motor straight to a battery"]], "Yazılımdan donanıma doğru yürürsün ve arızanın hangi iki nokta arasında kaldığını bulursun.", "You walk from software to hardware and trap the fault between two points."),
Q("Kod dün çalışıyordu, bugün çalışmıyor. Kabloya da koda da dokundun. İlk adım?", "It worked yesterday, not today. You touched both code and wires. First step?", [["Dünkü kodu geri yükle: sorun kabloda mı kodda mı ayrılır", "Reload yesterday's code: it separates wiring from code"], ["Kodu baştan yaz", "Rewrite the code"], ["Yeni kart al", "Buy a new board"], ["Bütün kabloları sök", "Pull every wire"]], "Git bunun içindir: çalışan hali her zaman geri getirebilirsin.", "That is what Git is for: you can always return to a working version."),
B("“Sensör hep 0” deniyor. Hangi satır asıl bilgiyi saklıyor?", "“The sensor is always 0.” Which line hides the real information?", c`
int oku() {
  int h = sensor.begin();
  if (h != 0) return 0;
  return sensor.deger();
}`, 3, "Hata kodunu 0'a çevirip atıyor. Hatayı yazdır ya da ayrı bir değerle bildir.", "It turns the error code into 0. Print it or report it with a distinct value."),
V("İyi bir hata bulma adımı mı?", "Is this a good debugging step?", ["İyi", "Good"], ["Kötü", "Bad"], [[["Sorunu en küçük programda tekrar üretmek", "Reproducing it in the smallest program"], true], [["Aynı anda üç şeyi değiştirmek", "Changing three things at once"], false], [["Beklediğin değeri önce kâğıda yazmak", "Writing down the expected value first"], true], [["Her yere `delay` eklemek", "Adding `delay` everywhere"], false]], "`delay` eklemek yarış durumunu gizler, çözmez.", "Adding `delay` hides a race, it does not fix it.") ]);
LX("robot1", ["Mini proje: engelden kaçan robot", "Mini project: obstacle avoider"],
["Öğrendiklerini tek programda birleştirmek.", "Combining everything in one program."],
["Robotun her an **bir durumu** vardır. Durumu yazmak, iç içe if'lerden kurtarır.", "At any moment the robot has **one state**. Writing it down saves you from nested ifs."], [
I("Üç durum yeter: ILERI, GERI, DON. ILERI'de engel 20 cm'den yakınsa GERI'ye geç. 400 ms sonra DON'e, 300 ms sonra tekrar ILERI'ye. Her durumun yaptığı iş ve çıkış koşulu bellidir. Bu bir **durum makinesidir**.", "Three states are enough: FORWARD, BACK, TURN. In FORWARD, if an obstacle is under 20 cm go to BACK. After 400 ms TURN, after 300 ms FORWARD. Each state has an action and an exit condition. That is a **state machine**."),
F("Durum geçişlerini tamamla.", "Complete the transitions.", c`
switch (durum) {
  case ILERI:
    motor(150, 150);
    if (cm ‹<› 20) gec(‹GERI›);
    break;
  case GERI:
    motor(-120, -120);
    if (gecen() >= 400) gec(‹DON›);
    break;
  case DON:
    motor(120, -120);
    if (gecen() >= 300) gec(ILERI);
    ‹break›;
}`, [">", "return", "ILERI"], "`gec()` durumu değiştirir ve o anın zamanını saklar.", "`gec()` sets the state and stores the time."),
Q("GERI durumundaki `break` unutulursa?", "What if the `break` in BACK is forgotten?", [["Aynı turda DON kodu da çalışır, robot geri gitmez döner", "The TURN code runs too, so it spins instead of reversing"], ["Derlenmez", "It does not compile"], ["Hiçbir şey olmaz", "Nothing"], ["Robot durur", "It stops"]], "`switch` durmaz, aşağı düşer. Son yazılan motor komutu kazanır.", "`switch` falls through. The last motor command wins."),
Q("Robot köşede sonsuza dek ileri-geri yapıyor. En basit iyileştirme?", "The robot oscillates in a corner forever. Simplest fix?", [["Her seferinde dönüş yönünü ya da süresini değiştirmek", "Vary the turn direction or duration each time"], ["Hızı artırmak", "Go faster"], ["Eşiği 2 cm yapmak", "Set the threshold to 2 cm"], ["Sensörü sökmek", "Remove the sensor"]], "Aynı girdi aynı davranışı üretir. Hafıza ya da biraz rastgelelik döngüyü kırar.", "Same input gives the same behaviour. Memory or some randomness breaks the loop."),
N("Robot 40 cm/s gidiyor, mesafeyi 100 ms'de bir ölçüyor. İki ölçüm arasında kaç cm yol alır?", "The robot moves 40 cm/s and measures every 100 ms. How many cm between readings?", 4, 0, "cm", "40 · 0,1 = 4. Fren mesafesini de eklersen eşiği neden 20 seçtiğin anlaşılır.", "40 · 0.1 = 4. Add braking distance and you see why the threshold is 20.") ]);
LX("altinda", ["Arduino'nun altında ne var?", "What is under Arduino?"],
["digitalWrite'tan register'a köprü.", "The bridge from digitalWrite to registers."],
["Buradan sonra kütüphanenin yaptığı işi sen yapacaksın.", "From here on you do what the library did."], [
I("`digitalWrite(13, HIGH)` sonunda tek satıra iner: `PORTB |= (1 << 5);`. PORTB, bellekte bir adrestir; o adrese yazdığın her bit bir pini sürer. Bu adreslere **register** (yazmaç) denir. Arduino fonksiyonu kolaylık için onlarca komut harcar, register iki komutta bitirir.", "`digitalWrite(13, HIGH)` boils down to `PORTB |= (1 << 5);`. PORTB is a memory address; each bit you write drives a pin. Such addresses are **registers**. The Arduino function spends dozens of instructions for comfort, the register takes two."),
P("Arduino satırını register karşılığına eşle.", "Match the Arduino line to its register form.", [["pinMode(13, OUTPUT)", ["DDRB |= 1<<5", "DDRB |= 1<<5"]], ["digitalWrite(13, HIGH)", ["PORTB |= 1<<5", "PORTB |= 1<<5"]], ["digitalWrite(13, LOW)", ["PORTB &= ~(1<<5)", "PORTB &= ~(1<<5)"]], ["digitalRead(13)", ["(PINB >> 5) & 1", "(PINB >> 5) & 1"]]], "Uno'da 13 numaralı pin, B portunun 5. bitidir.", "On the Uno pin 13 is bit 5 of port B."),
R("PORTB'nin yalnız 5. bitini 1 yap.", "Set only bit 5 of PORTB.", "PORTB", "PB7 PB6 PB5 PB4 PB3 PB2 PB1 PB0", 0x20, "1 << 5 = 0x20 = 32.", "1 << 5 = 0x20 = 32."),
Q("Neden register öğreniyoruz, Arduino çalışıyorken?", "Why learn registers when Arduino works?", [["Kütüphanenin yapmadığını yapmak ve hatasını anlamak için", "To do what the library cannot and understand its failures"], ["Arduino yasak olduğu için", "Because Arduino is banned"], ["Kod daha kısa olur", "Code gets shorter"], ["Register daha ucuz", "Registers are cheaper"]], "Hassas zamanlama, DMA, düşük güç: hepsi register sayfalarında yaşar.", "Precise timing, DMA, low power: they all live in the register pages."),
V("Arduino ortamı aşağıdakini senden saklar mı?", "Does the Arduino environment hide this from you?", ["Saklar", "Hides it"], ["Saklamaz", "Does not"], [[["`main()` fonksiyonu", "The `main()` function"], true], [["Timer0'ın 1 ms kesmesi", "Timer0's 1 ms interrupt"], true], [["Senin yazdığın `loop()`", "Your own `loop()`"], false], [["Seri portun tamponu ve kesmesi", "The serial buffer and interrupt"], true]], "`main` önce hazırlık yapar, `setup`'ı çağırır, sonra sonsuz döngüde `loop`'u.", "`main` prepares things, calls `setup`, then `loop` forever.") ]);

// ---- derinleştirme / deeper parts
after(t, "g3");
LX("bit2", ["Sayılar ve bitler 2: elle çevirmek", "Numbers and bits 2: by hand"],
["Hex, ikili ve maske arasında kâğıtsız geçiş.", "Moving between hex, binary and masks without paper."],
["Her hex hane tam 4 bittir. Dört dört ayır, gerisi ezber değil alışkanlık.", "Each hex digit is exactly 4 bits. Group by four; the rest is habit."], [
I("8-4-2-1 ağırlıkları yeter: `1011` = 8+2+1 = 11 = `B`. `0x5A` → `0101 1010`. Bir sayıyı 1 sola kaydırmak 2 ile çarpar, 1 sağa kaydırmak 2'ye böler.", "The weights 8-4-2-1 are enough: `1011` = 8+2+1 = 11 = `B`. `0x5A` → `0101 1010`. Shifting left by 1 multiplies by 2, right by 1 divides by 2."),
W("`0x5A & 0x0F` hex kaç?", "`0x5A & 0x0F` in hex?", ["0x0A", "0xA", "A", "0A"], "Alt dört biti seçer.", "It selects the low four bits."),
W("`(0x3 << 4) | 0x5` hex kaç?", "`(0x3 << 4) | 0x5` in hex?", ["0x35", "35"], "İki hane yan yana gelir: paketleme böyle yapılır.", "Two digits side by side: this is how packing works."),
W("Ekrana ne basar?", "What does it print?", "3", "Kernighan: her turda en sağdaki 1 silinir. 0x29 = 0010 1001, üç tane 1.", "Kernighan: each round clears the lowest 1. 0x29 = 0010 1001 has three ones.", { c: c`
unsigned v = 0x29; int n = 0;
while (v) { v &= v - 1; n++; }
printf("%d", n);`, run: 1 }),
N("12 bit bir sayının en büyük değeri?", "The largest value of a 12-bit number?", 4095, 0, "", "2¹² − 1. 12 bit ADC'de tam ölçek budur.", "2¹² − 1, full scale on a 12-bit ADC.") ]);
after(t, "g7");
LX("timer2", ["Timer 2: süre ölçmek", "Timer 2: measuring time"],
["Input capture ile darbe genişliği ve frekans.", "Pulse width and frequency with input capture."],
["Kenar anını donanım yazar; kesmenin geç kalması ölçümü bozmaz.", "Hardware records the edge, so a late interrupt does not spoil it."], [
I("Input capture'da, pinde kenar olunca timer'ın o anki değeri ICR yazmacına **kopyalanır**. İki kenarın farkı süredir. Timer arada taşarsa taşma sayısını da hesaba katarsın. Encoder hızı, RC kumanda darbesi ve ultrasonik yankı böyle ölçülür.", "With input capture the timer value is **copied** into ICR at a pin edge. The difference of two edges is the time. If the timer overflows in between, count overflows too. Encoder speed, RC pulses and echoes are measured this way."),
N("Timer 2 MHz sayıyor. İki kenar: 1000 ve 4000. Süre kaç µs?", "The timer counts at 2 MHz. Edges at 1000 and 4000. Time in µs?", 1500, 0, "µs", "3000 sayım / 2 = 1500 µs. RC kumandanın orta konumu.", "3000 counts / 2 = 1500 µs, an RC stick's centre."),
W("16 bit timer: ilk kenar 65000, ikinci 500, taşma 1 kez. `(uint16_t)(500 - 65000)` kaç?", "16-bit timer: first edge 65000, second 500, one overflow. `(uint16_t)(500 - 65000)` is?", "1036", "İşaretsiz çıkarma tek taşmayı kendiliğinden doğru hesaplar: 65536 − 65000 + 500.", "Unsigned subtraction handles one overflow by itself: 65536 − 65000 + 500."),
Q("Yavaş dönen tekerin hızını ölçüyorsun: saniyede 3 darbe. Hangi yöntem?", "Measuring a slow wheel: 3 pulses per second. Which method?", [["İki darbe arasındaki süreyi ölç", "Measure the time between pulses"], ["10 ms'de gelen darbeyi say", "Count pulses in 10 ms"], ["ADC ile oku", "Use the ADC"], ["Baud'u artır", "Raise the baud"]], "Yavaşta periyot, hızlıda sayma yöntemi daha hassastır. Teker durursa darbe gelmez: zaman aşımıyla hızı 0 yap.", "Period works when slow, counting when fast. If the wheel stops no pulse comes: use a timeout to set speed to 0."),
B("Uzun darbelerde süre yanlış. Hangi satır eksik düşünülmüş?", "Long pulses measure wrong. Which line is incomplete?", c`
ISR(TIMER1_OVF_vect) { tasma++; }
ISR(TIMER1_CAPT_vect) {
  uint16_t simdi = ICR1;
  sure = simdi - onceki;
  onceki = simdi;
}`, 4, "Taşma sayısı kullanılmamış: `sure = (tasma << 16) + simdi - onceki` (32 bit) gerekir, sonra tasma sıfırlanır.", "The overflow count is unused: it needs `(ovf << 16) + now - last` in 32 bits, then reset the count.") ]);
after(t, "g9");
LX("ptr2", ["Pointer 2: dizi ve fonksiyon", "Pointers 2: arrays and functions"],
["Fonksiyona dizi vermek, sonucu dışarı yazmak.", "Passing arrays and writing results out."],
["Dizi fonksiyona girince boyunu unutur. Boyu ayrıca ver.", "An array forgets its size when passed in. Pass the length too."], [
I("`void oku(uint8_t *buf, size_t n)` aslında yalnız adres alır. `buf[i]` ile `*(buf + i)` aynı şeydir. Birden çok sonuç döndürmek için çağıran, değişkenlerinin adresini verir: `olc(&sicaklik, &nem)`.", "`void read(uint8_t *buf, size_t n)` receives only an address. `buf[i]` and `*(buf + i)` are the same. To return several results the caller passes addresses: `measure(&temp, &hum)`."),
W("Ekrana ne basar?", "What does it print?", "7 3", "Adresler verildiği için gerçek değişkenler yer değişir.", "Addresses were passed, so the real variables swap.", { cpp: 1, c: c`
void deg(int *a, int *b) { int t = *a; *a = *b; *b = t; }
int main() { int x = 3, y = 7; deg(&x, &y); printf("%d %d", x, y); }` }),
W("Ekrana ne basar?", "What does it print?", "30 3", "p + 2 üçüncü elemandır. İki pointer'ın farkı eleman sayısıdır.", "p + 2 is the third element. Pointer difference counts elements.", { c: c`
int a[] = {10, 20, 30, 40};
int *p = a, *q = &a[3];
printf("%d %d", *(p + 2), (int)(q - p));`, run: 1 }),
Q("`const uint8_t *p` neyi söz verir?", "What does `const uint8_t *p` promise?", [["Bu pointer üzerinden veri değiştirilmeyecek", "Data will not be changed through this pointer"], ["Pointer başka yeri gösteremez", "The pointer cannot move"], ["Veri flash'tadır", "Data is in flash"], ["Hiçbir şey, süstür", "Nothing, it is decoration"]], "Pointer'ın kendisini sabitlemek için `uint8_t *const p`.", "To fix the pointer itself write `uint8_t *const p`."),
F("Güvenli kopya: hedefin dışına taşma.", "Safe copy that never overruns the destination.", c`
size_t kopya(uint8_t *h, size_t hn, const uint8_t *k, size_t kn) {
  size_t n = kn ‹<› hn ? kn : ‹hn›;
  for (size_t i = 0; i < n; i++) h[i] = ‹k[i]›;
  return n;
}`, [">", "kn", "&k[i]"], "Dışarıdan gelen uzunluğa asla güvenme; hedefin boyu son sözü söyler.", "Never trust an outside length; the destination size has the last word.") ]);
LX("ptr3", ["Pointer 3: callback ve komut tablosu", "Pointers 3: callbacks and command tables"],
["Fonksiyonun adresini saklamak.", "Storing the address of a function."],
["Çağırmadan önce NULL mı diye bak.", "Check for NULL before calling."], [
I("`void (*cb)(uint8_t)` = “uint8_t alıp hiçbir şey döndürmeyen bir fonksiyonu gösteren pointer”. UART sürücüsü baytı kime vereceğini bilmez; sen ona bir callback verirsin. Böylece sürücü, uygulamadan bağımsız kalır ve test edilebilir.", "`void (*cb)(uint8_t)` = “pointer to a function taking a uint8_t and returning nothing”. A UART driver does not know who wants the byte; you hand it a callback. The driver stays independent of the application and testable."),
W("Ekrana ne basar?", "What does it print?", "12 7", "Tablodan seçilen fonksiyon çağrılır.", "The function picked from the table is called.", { cpp: 1, c: c`
int topla(int a, int b) { return a + b; }
int carp(int a, int b) { return a * b; }
int main() {
  int (*t[])(int, int) = {topla, carp};
  printf("%d %d", t[1](3, 4), t[0](3, 4));
}` }),
O("Callback'li sürücü kur.", "Build a driver with a callback.", ["typedef void (*rx_cb_t)(uint8_t);", "static rx_cb_t cb = NULL;", "void uart_baglan(rx_cb_t f) { cb = f; }", "ISR(USART_RX_vect) {", "  uint8_t b = UDR0;", "  if (cb) cb(b);", "}"], "Callback ISR içinde çalışır: kısa olmalı, beklememeli.", "The callback runs in the ISR: keep it short and never block."),
B("Komut tablosu, bilinmeyen komutta çöküyor. Hangi satır?", "The command table crashes on an unknown command. Which line?", c`
typedef void (*komut_t)(void);
static const komut_t tablo[4] = {dur, ileri, geri, durum};
void calistir(uint8_t k) {
  tablo[k]();
}`, 4, "`k` sınanmıyor. `if (k < 4 && tablo[k])` olmadan 200 numaralı komut rastgele adrese atlar.", "`k` is not checked. Without `if (k < 4 && tablo[k])` command 200 jumps to a random address."),
Q("Callback'e neden bir de `void *ctx` parametresi eklenir?", "Why add a `void *ctx` parameter to callbacks?", [["Aynı fonksiyon hangi nesne için çağrıldığını bilsin", "So one function knows which object it serves"], ["Hız için", "For speed"], ["Derleyici ister", "The compiler requires it"], ["Kesmeyi kapatır", "It disables interrupts"]], "İki motor, tek callback: ctx hangi motor olduğunu taşır. C'de nesneye en yakın kalıp.", "Two motors, one callback: ctx carries which motor. It is C's closest thing to an object.") ]);
after(t, "g14");
LX("yaris2", ["Yarış durumu 2: çift tampon", "Race conditions 2: double buffering"],
["Bir grup veriyi yarım yakalamadan paylaşmak.", "Sharing a group of values without tearing."],
["Tek tek atomik olan değişkenler, birlikte atomik değildir.", "Variables atomic one by one are not atomic together."], [
I("IMU kesmesi x, y, z yazar. Sen x'i okurken yeni ölçüm gelirse eski x ile yeni y'yi karıştırırsın. Çözümler: kısa kritik bölge; **çift tampon** (biri yazılırken öteki okunur, sonra indeks değişir); **sıra numarası** (okumadan önce ve sonra aynı mı?).", "An IMU interrupt writes x, y, z. If a new sample lands while you read x, you mix old x with new y. Fixes: a short critical section; a **double buffer** (one written while the other is read, then swap the index); a **sequence number** (same before and after reading?)."),
O("Sıra numarasıyla güvenli okuma.", "Safe reading with a sequence number.", ["uint32_t s;", "do {", "  s = veri.sira;", "  kopya = veri.olcum;", "} while ((s & 1) || s != veri.sira);"], "Yazan önce sırayı tek yapar, yazar, sonra çift yapar. Tek görürsen yazım sürüyordur.", "The writer makes the sequence odd, writes, then makes it even. Odd means a write is in progress."),
Q("Çift tamponda indeksi değiştiren atama neden güvenli?", "Why is swapping the index safe in a double buffer?", [["Tek baytlık yazma bölünemez", "A one-byte write cannot be split"], ["volatile atomik yapar", "volatile makes it atomic"], ["Kesmeler hep kapalı", "Interrupts are always off"], ["Derleyici kilit ekler", "The compiler adds a lock"]], "Ama okuyan çok yavaşsa yazan iki tur atıp okunan tampona dönebilir: üçüncü tampon ya da kopya gerekir.", "But if the reader is slow the writer may lap it: then use a third buffer or a copy."),
V("Bu paylaşım güvenli mi? (Cortex-M, ISR yazar, main okur)", "Is this sharing safe? (Cortex-M, ISR writes, main reads)", ["Güvenli", "Safe"], ["Güvensiz", "Unsafe"], [[["Tek `volatile uint32_t`, hizalı", "One aligned `volatile uint32_t`"], true], [["`struct {float x,y,z;}` doğrudan okuma", "Reading a `struct {float x,y,z;}` directly"], false], [["`volatile uint64_t` zaman damgası", "A `volatile uint64_t` timestamp"], false], [["Kritik bölge içinde struct kopyası", "Copying the struct in a critical section"], true]], "Hizalı 32 bit tek komutta okunur; 64 bit iki parçada.", "An aligned 32-bit value reads in one go; 64 bits takes two."),
N("Kesmeleri kapatıp 24 bayt kopyalıyorsun: 40 çevrim, 80 MHz. Kesme gecikmesi en çok kaç µs artar? (bir ondalık)", "You copy 24 bytes with interrupts off: 40 cycles at 80 MHz. Added interrupt latency in µs? (one decimal)", .5, 0, "µs", "40 / 80 = 0,5 µs. Çoğu sistem için en basit çözüm yeterlidir; ölç, sonra karmaşıklaştır.", "40 / 80 = 0.5 µs. The simplest fix is enough for most systems; measure before complicating.") ]);
after(t, "g32");
LX("rtos3", ["RTOS 3: olaylar ve tasarım", "RTOS 3: events and design"],
["Görevleri nasıl böleceğine karar vermek.", "Deciding how to split tasks."],
["Her fonksiyona bir görev açma. Görev = kendi hızı ya da önceliği olan iş.", "Do not open a task per function. A task is work with its own rate or priority."], [
I("Araçlar: **kuyruk** veri taşır, **bildirim** (task notification) tek göreve hızlı dürtme yapar, **olay grubu** birden çok koşulu bekler, **yazılım zamanlayıcısı** kısa ve periyodik iş yapar. Öncelik kuralı: süresi en kısa olan iş en yüksek önceliği alır (rate monotonic).", "Tools: a **queue** carries data, a **task notification** is a fast nudge to one task, an **event group** waits for several conditions, a **software timer** runs short periodic work. Priority rule: the shortest period gets the highest priority (rate monotonic)."),
P("İhtiyacı araca eşle.", "Match the need to the tool.", [[["GPS ve IMU ikisi de hazır olsun", "Wait for GPS and IMU both ready"], ["Olay grubu", "Event group"]], [["Ölçümleri kayıt görevine aktar", "Send samples to the logger"], ["Kuyruk", "Queue"]], [["ISR tek görevi uyandırsın", "ISR wakes one task"], ["Görev bildirimi", "Task notification"]], [["I2C hattını paylaş", "Share the I2C bus"], ["Mutex", "Mutex"]]], "Bildirim, semafordan hafiftir ama tek alıcısı vardır.", "A notification is lighter than a semaphore but has one receiver."),
O("Rate monotonic: en yüksek öncelikten en düşüğe.", "Rate monotonic: highest to lowest priority.", [["Akım kontrolü, 1 ms", "Current control, 1 ms"], ["Konum tahmini, 10 ms", "State estimation, 10 ms"], ["Telemetri, 100 ms", "Telemetry, 100 ms"], ["Ekran, 500 ms", "Display, 500 ms"]], "“Önemli” değil “sık” olan öne geçer.", "The frequent goes first, not the “important”."),
Q("Kayıt görevi SD karta yazarken 200 ms takılıyor. Sensör görevi ne yapmalı?", "The logger blocks 200 ms on the SD card. What should the sensor task do?", [["Kuyruğa beklemeden koymak, doluysa en eskiyi düşürüp saymak", "Send without waiting; when full drop the oldest and count it"], ["Kuyruk boşalana dek beklemek", "Wait until there is space"], ["Kendisi SD'ye yazmak", "Write to SD itself"], ["Önceliğini düşürmek", "Lower its priority"]], "Hızlı olan yavaşı beklemez. Düşen paket sayısını raporlamak sorunu görünür kılar.", "The fast side never waits for the slow. Reporting drops keeps the problem visible."),
N("100 Hz sensör, kuyruk en az 200 ms'lik takılmayı karşılasın. En az kaç eleman?", "A 100 Hz sensor, the queue must absorb a 200 ms stall. Minimum elements?", 20, 0, "", "100 · 0,2 = 20; pay koyup 32 seç.", "100 · 0.2 = 20; add margin and pick 32.") ]);
after(t, "g34");
LX("can2", ["CAN 2: mesaj tasarımı", "CAN 2: designing messages"],
["Araçta 20 düğüm varken hattı düzenli tutmak.", "Keeping the bus orderly with 20 nodes."],
["Küçük ID kazanır. ID vermek, öncelik vermektir.", "The lower ID wins. Assigning IDs is assigning priority."], [
I("Mesajın içi bir **DBC** dosyasında tanımlanır: hangi bit hangi sinyal, ölçek ne. Örnek: hız = ham · 0,01 km/h. Alıcı donanım **filtre** ile yalnız ilgilendiği ID'leri kesmeye çevirir. Hat yükünü %50–60'ın altında tutmak gecikmeyi öngörülebilir yapar.", "Contents are described in a **DBC** file: which bits are which signal, with scale. Example: speed = raw · 0.01 km/h. Receivers use a hardware **filter** to interrupt only on the IDs they need. Keeping bus load under 50–60 % keeps latency predictable."),
N("Hız ham değeri 0x1388, ölçek 0,01. Hız kaç km/h?", "Raw speed is 0x1388, scale 0.01. Speed in km/h?", 50, 0, "km/h", "0x1388 = 5000 → 50,00.", "0x1388 = 5000 → 50.00."),
N("500 kbit/s. Çerçeve ~130 bit, saniyede 2000 çerçeve. Hat yükü yüzde kaç?", "500 kbit/s. ~130 bits per frame, 2000 frames per second. Bus load in %?", 52, .5, "%", "2000 · 130 / 500000 = 0,52. Sınırdasın; yeni sensör eklemeden önce hızları gözden geçir.", "2000 · 130 / 500000 = 0.52. You are at the limit; review rates before adding a sensor."),
O("Bu mesajlara ID ver: en küçükten en büyüğe.", "Assign IDs: smallest to largest.", [["Acil durdurma", "Emergency stop"], ["Motor akım komutu", "Motor current command"], ["Teker hızı", "Wheel speed"], ["Pil sıcaklığı", "Battery temperature"]], "Acil durdurma her zaman hatta ilk girmelidir.", "Emergency stop must always win the bus."),
Q("STM32'de yalnız 0x100–0x10F arasını almak istiyorsun (11 bit). Maske?", "On an STM32 you want only 0x100–0x10F (11 bit). Mask?", [["0x7F0", "0x7F0"], ["0x00F", "0x00F"], ["0x10F", "0x10F"], ["0x7FF", "0x7FF"]], "Maskede 1 olan bitler eşleşmek zorunda, alttaki 4 bit serbest.", "Bits set in the mask must match; the low 4 are free.") ]);

unitBefore(t, "Garip kod okuma", "Savunma ve deniz araçları", "Defence and marine vehicles", "MAVLink, GNSS, failsafe, standartlar, gömülü Linux, test", "MAVLink, GNSS, failsafe, standards, embedded Linux, testing");
LX("mavlink", ["MAVLink ve telemetri", "MAVLink and telemetry"],
["Yer istasyonu ile araç nasıl konuşur.", "How a ground station talks to a vehicle."],
["Radyo hattı kayıplıdır. Her mesajın kaybolabileceğini varsay.", "Radio links are lossy. Assume any message can vanish."], [
I("MAVLink; İHA, İDA ve kara araçlarında yaygın, küçük bir ikili protokoldür. Her pakette başlangıç baytı (v2'de 0xFD), uzunluk, **sıra numarası**, sistem ID, mesaj ID, veri ve CRC vardır. HEARTBEAT saniyede bir gelir: “buradayım, modum bu”. Kendi UART paketinle aynı fikir, büyümüş hali.", "MAVLink is a small binary protocol common in drones, boats and rovers. Each packet has a start byte (0xFD in v2), length, **sequence number**, system ID, message ID, payload and CRC. HEARTBEAT comes once a second: “I am here, in this mode”. It is your own UART packet, grown up."),
Q("Sıra numaraları 14, 15, 18 geldi. Ne anlarsın?", "Sequence numbers 14, 15, 18 arrive. What do you learn?", [["2 paket kayıp", "2 packets were lost"], ["Araç resetlendi", "The vehicle reset"], ["CRC hatası", "CRC error"], ["Sıra bozuk, hepsini at", "Bad order, drop all"]], "Kayıp oranı, hat kalitesinin en ucuz ölçüsüdür. 255'ten sonra 0 gelir, kayıp sayma.", "Loss rate is the cheapest link metric. 255 wraps to 0; do not count that as loss."),
Q("HEARTBEAT 3 saniyedir yok. Araç ne yapmalı?", "No HEARTBEAT for 3 seconds. What should the vehicle do?", [["Önceden belirlenmiş failsafe: bekle, eve dön ya da dur", "A preset failsafe: hold, return home or stop"], ["Son komutu sürdür", "Keep the last command"], ["Yeniden başla", "Reboot"], ["Motorları havada kapat", "Cut motors in the air"]], "Doğru davranış araca göre değişir. Teknede motoru kesmek akıntıya bırakmaktır.", "The right action depends on the vehicle. Cutting a boat's motor leaves it to the current."),
P("Veriyi uygun gönderme biçimine eşle.", "Match the data to how it should be sent.", [[["Yönelim açısı", "Attitude"], ["Sık, kayıp önemsiz", "Often, loss is fine"]], [["Görev noktaları", "Mission points"], ["Tek tek onaylı", "Acknowledged one by one"]], [["Acil durdurma", "Emergency stop"], ["Onay gelene dek tekrar", "Repeat until acknowledged"]], [["Kayıt dosyası", "Log file"], ["Yavaş, sonra", "Slow, afterwards"]]], "Bu ayrım ROS 2'de QoS, ağda UDP/TCP olarak karşına çıkar.", "You meet the same split as QoS in ROS 2 and UDP/TCP in networks."),
N("57600 baud telemetri radyosu, 8N1. 40 baytlık paketten saniyede en çok kaç tane? (tam sayı)", "A 57600 baud telemetry radio, 8N1. How many 40-byte packets per second at most? (integer)", 144, 0, "", "5760 bayt/s / 40 = 144. Gerçekte radyonun hava hızı daha da düşürür.", "5760 bytes/s / 40 = 144. The radio's air rate lowers it further.") ]);
LX("gnss", ["GNSS alıcısı ile çalışmak", "Working with a GNSS receiver"],
["Koordinatı güvenle okumak.", "Reading coordinates safely."],
["Konum geldi diye doğru değildir. Önce fix durumuna bak.", "A position is not a good position. Check the fix first."], [
I("GNSS; GPS, Galileo, GLONASS ve BeiDou'nun ortak adıdır. Alıcı UART'tan NMEA metni ya da UBX gibi ikili mesaj gönderir. Bakman gerekenler: **fix türü** (yok, 2D, 3D, RTK), uydu sayısı, **HDOP** (küçük iyi) ve zaman. Tek alıcı birkaç metre, RTK birkaç santimetre hassastır.", "GNSS covers GPS, Galileo, GLONASS and BeiDou. The receiver sends NMEA text or binary such as UBX over UART. Check **fix type** (none, 2D, 3D, RTK), satellites, **HDOP** (small is good) and time. A single receiver gives metres, RTK centimetres."),
N("NMEA enlemi `4100.500` (ddmm.mmm). Derece olarak? (dört ondalık)", "NMEA latitude `4100.500` (ddmm.mmm). In degrees? (four decimals)", 41.0083, .0001, "°", "41 + 0,5/60 = 41,0083. Doğrudan 41,005 sanmak ~370 m hata demektir.", "41 + 0.5/60 = 41.0083. Reading it as 41.005 is ~370 m off."),
B("Tekne yavaşça kayarken haritadaki nokta yarım metrelik basamaklarla atlıyor. Hangi satır?", "The boat drifts slowly but the map point moves in half-metre steps. Which line?", c`
float enlem = 41.0082376;
float boylam = 28.9783589;
gonder(enlem, boylam);`, [1, 2], "`float` yaklaşık 7 basamak tutar: enlemde ~0,4 m, boylamda ~0,2 m adım. `double` ya da 1e7 ile çarpılmış `int32_t` kullan (otopilotların yaptığı gibi).", "`float` keeps about 7 digits, about 0.4 m steps in latitude. Use `double` or an `int32_t` scaled by 1e7, as autopilots do."),
Q("Alıcı 5 Hz, kontrol 50 Hz. Aradaki 9 adımda ne yaparsın?", "The receiver gives 5 Hz, control runs at 50 Hz. What about the 9 steps between?", [["IMU ve hızla konumu tahmin et, GNSS gelince düzelt", "Predict with IMU and speed, correct when GNSS arrives"], ["Son konumu gerçek say", "Assume the last position"], ["Kontrolü 5 Hz'e indir", "Slow control to 5 Hz"], ["Alıcıyı 50 kez sor", "Poll it 50 times"]], "Bu tam olarak Kalman filtresinin tahmin–düzeltme döngüsüdür. Otonomi yolunda dört adımda kuracaksın.", "That is the Kalman predict–correct loop. You build it in four steps in the Autonomy track."),
V("Bu veriye güvenilir mi?", "Can you trust this data?", ["Güven", "Trust"], ["Güvenme", "Do not"], [[["3D fix, 14 uydu, HDOP 0,8", "3D fix, 14 satellites, HDOP 0.8"], true], [["Fix yok ama enlem 0, boylam 0", "No fix, latitude 0, longitude 0"], false], [["1 saniyede 2 km sıçradı", "Jumped 2 km in 1 second"], false], [["2D fix, 4 uydu, HDOP 9", "2D fix, 4 satellites, HDOP 9"], false]], "0,0 noktası Afrika açıklarındadır. Birçok araç oraya “eve dönmek” istemiştir.", "Point 0,0 is off Africa. Many vehicles have tried to “return home” there.") ]);
LX("failsafe", ["Failsafe ve yedeklilik", "Failsafe and redundancy"],
["Bir parça bozulunca araç ne yapar?", "What does the vehicle do when a part fails?"],
["“Bozulmaz” diye tasarlama; “bozulunca ne olur” diye tasarla.", "Do not design for “it will not fail” but for “what if it does”."], [
I("Üç katman: **algıla** (zaman aşımı, sınır denetimi, birbirine uymayan sensörler), **sınırla** (gücü düşür, modu değiştir), **bildir ve kaydet**. İki sensör “biri yanlış” der ama hangisi olduğunu söyleyemez; üç sensör oylama yapabilir.", "Three layers: **detect** (timeouts, range checks, disagreeing sensors), **contain** (reduce power, change mode), **report and log**. Two sensors tell you one is wrong but not which; three can vote."),
Q("Üç basınç sensörü 101, 102, 55 kPa diyor. Hangi birleştirme en sağlam?", "Three pressure sensors read 101, 102, 55 kPa. Most robust combination?", [["Medyan: 101", "Median: 101"], ["Ortalama: 86", "Mean: 86"], ["En küçük: 55", "Minimum: 55"], ["İlki", "The first"]], "Medyan tek bozuk sensörden etkilenmez. 55 veren ayrıca arızalı işaretlenmeli.", "The median ignores one bad sensor. The 55 should also be flagged as faulty."),
O("Komut zaman aşımı zincirini sırala.", "Order the command-timeout chain.", [["Geçerli komut gelince zamanı kaydet", "Record the time of a valid command"], ["200 ms yoksa hızı yumuşakça düşür", "After 200 ms ramp speed down"], ["1 s yoksa motoru durdur", "After 1 s stop the motor"], ["Olayı kaydet ve bildir", "Log and report it"], ["Yeniden gelince elle onay iste", "Ask for manual approval on return"]], "Bağlantı gelir gelmez son hıza dönmek yaralar. Son adım bu yüzden var.", "Jumping back to full speed on reconnect injures people. Hence the last step."),
B("Pil 10 V'a düştü ama koruma hiç devreye girmiyor. Hangi satır?", "The battery is at 10 V but protection never triggers. Which line?", c`
float v = pil_oku();
if (v < 10.5) {
  dusuk_sayac++;
}
if (dusuk_sayac > 50) eve_don();
if (v > 9.0) dusuk_sayac = 0;`, 6, "9,0 ile 10,5 arasında sayaç her turda sıfırlanıyor. Sıfırlama eşiği üstte olmalı (örneğin 11,0): histerezis.", "Between 9.0 and 10.5 the counter resets every pass. The reset threshold must be above (say 11.0): hysteresis."),
Q("Aynı kod çalışan iki işlemciyle yedeklilik kurdun. Neyi yakalayamazsın?", "You built redundancy from two processors running the same code. What escapes?", [["İkisinde de olan yazılım hatasını", "A software bug present in both"], ["Birinin güç kaybını", "One losing power"], ["Birinin donmasını", "One freezing"], ["Kablo kopmasını", "A broken wire"]], "Ortak nedenli arıza. Kritik sistemlerde farklı ekip ve farklı yazılım bu yüzden kullanılır.", "A common-cause failure. Critical systems use different teams and software for this reason.") ]);
LX("standart", ["DO-178C, MISRA ve izlenebilirlik", "DO-178C, MISRA and traceability"],
["Savunma ve havacılıkta kod nasıl yazılır.", "How code is written in defence and aviation."],
["Standart “iyi kod yaz” demez; “yaptığını kanıtla” der.", "The standard does not say “write good code”; it says “prove what you did”."], [
I("**DO-178C** havacılık yazılımının geliştirme sürecini tarif eder. Arızanın sonucu ne kadar ağırsa (A en ağır, E etkisiz) o kadar çok kanıt istenir. Her kod parçası bir **gereksinime**, her gereksinim bir **teste** bağlanır. **MISRA C** ise dilin tehlikeli köşelerini yasaklayan kurallar bütünüdür.", "**DO-178C** describes the development process for airborne software. The worse the outcome of failure (A worst, E none), the more evidence is required. Every piece of code links to a **requirement** and every requirement to a **test**. **MISRA C** is a rule set banning dangerous corners of the language."),
P("Kapsam türünü anlamına eşle.", "Match coverage type to meaning.", [[["Satır (statement)", "Statement"], ["Her satır en az bir kez çalıştı", "Every line ran at least once"]], [["Karar (decision)", "Decision"], ["Her koşul hem doğru hem yanlış oldu", "Each decision went both ways"]], [["MC/DC", "MC/DC"], ["Her alt koşul sonucu tek başına değiştirdi", "Each condition alone changed the outcome"]]], "MC/DC en ağır seviyede (A) istenir.", "MC/DC is required at the highest level (A)."),
N("`if (a && b && c)` için MC/DC en az kaç test ister? (koşul sayısı + 1)", "Minimum tests for MC/DC on `if (a && b && c)`? (conditions + 1)", 4, 0, "", "Hepsi doğru, sonra her biri tek tek yanlış. Bütün kombinasyonlar 8 olurdu.", "All true, then each false alone. All combinations would be 8."),
V("Güvenlik kritik projede kabul görür mü?", "Acceptable in a safety-critical project?", ["Kabul", "Accept"], ["Ret", "Reject"], [[["Açılıştan sonra `malloc`", "`malloc` after start-up"], false], [["Üst sınırı belli döngü", "A loop with a known bound"], true], [["Özyineleme (recursion)", "Recursion"], false], [["`default` dalı olan her `switch`", "Every `switch` having a `default`"], true]], "Ortak neden: en kötü süreyi ve belleği önceden söyleyebilmek.", "Common reason: knowing worst-case time and memory in advance."),
Q("Testte bulunmayan, hiçbir gereksinime bağlı olmayan kod buldun. DO-178C bakışı?", "You find code tied to no requirement and no test. The DO-178C view?", [["Sil ya da gereksinimini yaz ve test et", "Remove it or write its requirement and test"], ["Zararsız, kalsın", "Harmless, leave it"], ["Yorum ekle", "Add a comment"], ["Derleyici siler", "The compiler removes it"]], "“Ölü kod” kanıtlanmamış davranış demektir.", "“Dead code” is unproven behaviour.") ]);
LX("glinux", ["Gömülü Linux", "Embedded Linux"],
["Mikrodenetleyiciden işlemciye geçiş.", "From microcontroller to processor."],
["Kullanıcı programı register'a doğrudan yazamaz; çekirdekten (kernel) ister.", "A user program cannot write registers directly; it asks the kernel."], [
I("Açılış zinciri: ROM → **bootloader** (U-Boot) → **kernel** → kök dosya sistemi → `systemd` → senin programın. **Device tree**, kernel'e kartta hangi çipin nerede olduğunu anlatan dosyadır. Cihazlar `/dev/ttyS1`, `/dev/i2c-1`, `/dev/spidev0.0` gibi dosyalar olarak görünür.", "The boot chain: ROM → **bootloader** (U-Boot) → **kernel** → root filesystem → `systemd` → your program. The **device tree** tells the kernel which chip sits where. Devices appear as files such as `/dev/ttyS1`, `/dev/i2c-1`, `/dev/spidev0.0`."),
O("Açılışı sırala.", "Order the boot.", [["Çipin ROM kodu", "The chip's ROM code"], ["U-Boot", "U-Boot"], ["Kernel ve device tree", "Kernel and device tree"], ["Kök dosya sistemi bağlanır", "Root filesystem mounts"], ["systemd servisleri", "systemd services"]], "Seri konsolda bu sıra satır satır görülür; nerede durduğu arızayı söyler.", "The serial console shows this order; where it stops tells you the fault."),
Q("I2C sensörünü bağladın, `i2cdetect` görüyor ama `/dev` altında sürücü yok. İlk şüphe?", "The I2C sensor shows in `i2cdetect` but no driver device appears. First suspect?", [["Device tree'de sensörün düğümü yok", "No node for it in the device tree"], ["Pull-up eksik", "Missing pull-up"], ["Sensör bozuk", "Broken sensor"], ["Baud yanlış", "Wrong baud"]], "`i2cdetect` görüyorsa elektrik tarafı sağlam.", "If `i2cdetect` sees it, the electrical side is fine."),
F("C'den seri port aç.", "Open a serial port from C.", c`
int fd = ‹open›("/dev/ttyUSB0", O_RDWR | O_NOCTTY);
if (fd ‹<› 0) { perror("port"); return 1; }
uint8_t b[64];
ssize_t n = ‹read›(fd, b, sizeof b);`, ["fopen_s", ">", "recv"], "`read` istediğinden **az** bayt döndürebilir. Paketi sen birleştirirsin.", "`read` may return **fewer** bytes than asked. You reassemble the packet."),
Q("Aynı Linux'ta 1 ms'lik kontrol döngüsü gerekiyor. En makul düzen?", "You need a 1 ms control loop on this system. The sensible design?", [["Döngüyü MCU'ya ver ya da PREEMPT_RT kernel ile ölç", "Give it to an MCU, or use a PREEMPT_RT kernel and measure"], ["`sleep(0.001)`", "`sleep(0.001)`"], ["Daha hızlı SD kart", "A faster SD card"], ["Python'a geçmek", "Switch to Python"]], "Karar, ortalama değil en kötü gecikme ölçülerek verilir (`cyclictest`).", "Decide on worst-case latency, not the average (`cyclictest`).") ]);
LX("test", ["Test: birimden donanıma", "Testing: from units to hardware"],
["Karta yüklemeden önce hatanın çoğunu yakalamak.", "Catching most bugs before flashing."],
["Donanıma dokunan kodu ince bir katmana al; gerisi PC'de test edilir.", "Put hardware access in a thin layer; the rest tests on a PC."], [
I("Basamaklar: **birim testi** (tek fonksiyon, PC'de, milisaniyeler), **SIL** (yazılım simülasyonda), **HIL** (gerçek kart, sahte sensör sinyali), **saha**. Hata ne kadar geç bulunursa o kadar pahalıdır. CRC, ayrıştırıcı, PID ve durum makinesi tamamen PC'de sınanabilir.", "Steps: **unit test** (one function, on a PC, milliseconds), **SIL** (software in simulation), **HIL** (real board, fake sensor signals), **field**. The later you find a bug the more it costs. CRC, parsers, PID and state machines all test on a PC."),
P("Hatayı yakalayacağı en erken basamağa eşle.", "Match the bug to the earliest stage that catches it.", [[["CRC tablosunda yanlış sayı", "Wrong number in the CRC table"], ["Birim testi", "Unit test"]], [["PID kazancı aracı devirir", "PID gains tip the vehicle"], ["SIL", "SIL"]], [["DMA ile UART çakışıyor", "DMA clashes with UART"], ["HIL", "HIL"]], [["Tuzlu su konektörü bozuyor", "Salt water corrodes a connector"], ["Saha", "Field"]]], "Her basamak bir öncekinin göremediğini görür.", "Each stage sees what the previous one cannot."),
O("Register'a dokunan kodu test edilebilir yap.", "Make register-touching code testable.", ["typedef struct { int (*oku)(uint8_t r); } bus_t;", "int sicaklik(const bus_t *b) {", "  int h = b->oku(0x41);", "  return h < 0 ? HATA : h / 340 + 36;", "}"], "Testte `oku` yerine sahte fonksiyon verirsin; -1 döndürüp hata yolunu bile sınarsın.", "In a test you pass a fake `oku`, even one returning -1 to exercise the error path."),
Q("Paket ayrıştırıcını en çok zorlayan test?", "Which test stresses your packet parser most?", [["Paketi her baytından kesip rastgele bozuk veri beslemek", "Cutting it at every byte and feeding random corruption"], ["Aynı doğru paketi 1000 kez vermek", "The same good packet 1000 times"], ["Kodu okumak", "Reading the code"], ["Yalnız en uzun paket", "Only the longest packet"]], "Buna fuzzing denir. Ayrıştırıcının çökmemesi, doğru cevap kadar önemlidir.", "This is fuzzing. Not crashing matters as much as the right answer."),
M("HIL düzeneğinde hangileri olmalı?", "What belongs in a HIL rig?", 3, [["Gerçek kontrol kartı", "The real control board"], ["Sensör sinyali üreten cihaz", "A device generating sensor signals"], ["Çıkışları ölçen kayıt", "Recording of the outputs"], ["Gerçek deniz", "The real sea"], ["Müşteri", "The customer"]], "Araç yerine simülasyon, kart yerine gerçek kart.", "Simulation replaces the vehicle, the board is real.") ]);
}
