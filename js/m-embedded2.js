// Gömülü, başlangıç bölümlerinin genişletilmesi: önce yap, sonra adını öğren / widening the beginner units
"use strict";
{
const t = TRACKS.find(x => x.id == "g");

// ===== Sıfırdan: Arduino ile =====
Intro(t, "Sıfırdan: Arduino ile", "tan1", ["Tanıtım: kendi programın", "Introduction: your own program"],
["Okudun, sıra yazmada. Bu bölümün sonunda düğmeyle yanan, ışığa göre parlayan bir devren olacak.", "You have read one, now you write. By the end you have a circuit that reacts to a button and to light."], [
I("1969'da Ay'a inen aracın bilgisayarında yaklaşık 4 KB yazılabilir bellek vardı. Masandaki Arduino Uno'da 2 KB var, ama işlemcisi ondan kat kat hızlı.\nYani küçük görünüyor diye küçümseme. İnsanlar daha azıyla Ay'a gitti.", "The computer that landed on the Moon in 1969 had about 4 KB of writable memory. The Arduino Uno on your desk has 2 KB, yet its processor is many times faster.\nSo do not look down on it for being small. People went to the Moon with little more.", { h: ["Ay'a giden bilgisayar", "The computer that went to the Moon"] }),
I("Bir LED'i yakmak kolay geliyor. Ama düşün: “düğmeye basınca yan”, “hava kararınca yan”, “sıcaklık 30'u geçince yan” hepsi aynı üç parçadan oluşur.\n**Oku** (düğme, sensör), **sakla** (değişken), **karar ver** (if). Bu bölüm bu üçünü tek tek öğretiyor.", "Lighting an LED sounds easy. But think: “light when pressed”, “light when dark”, “light above 30 degrees” are all made of the same three pieces.\n**Read** (button, sensor), **remember** (variable), **decide** (if). This unit teaches them one at a time.", { h: ["Üç küçük parça, sonsuz proje", "Three small pieces, endless projects"] }),
...Words(
  [["Değişken", "Variable"], ["Üstünde adı yazan bir kutu. İçine bir sayı koyarsın, sonra adıyla çağırırsın.", "A box with a name on it. You put a number in and call it by name later."], ["Adı olan kutu", "A box with a name"]],
  [["Komut", "Statement"], ["Çipe verdiğin tek bir emir. Sonunda noktalı virgül olur.", "One order you give the chip. It ends with a semicolon."], ["Tek bir emir", "A single order"]],
  [["Koşul", "Condition"], ["“Eğer böyleyse şunu yap.” Programın karar verdiği yer.", "“If this, then do that.” Where the program decides."], ["Karar noktası", "The point of decision"]],
  [["Seri monitör", "Serial monitor"], ["Kartın sana yazı gönderdiği pencere. İçeride ne olduğunu oradan görürsün.", "A window where the board writes to you. It shows what happens inside."], ["Kartın sana yazdığı ekran", "The screen the board writes to"]]),
Q("“Hava kararınca lambayı yak” projesinde **oku** adımı hangisi?", "In “turn the lamp on when it gets dark”, which is the **read** step?", [["Işık sensöründen sayıyı almak", "Taking the number from the light sensor"], ["Lambaya elektrik vermek", "Powering the lamp"], ["“200'den az mı?” diye bakmak", "Asking “is it below 200?”"], ["Kartı prize takmak", "Plugging the board in"]], "Oku: sensör. Karar ver: 200'den az mı? Yap: lambayı yak.", "Read: the sensor. Decide: below 200? Act: light the lamp."),
Flash("Bu cümle bir **karar** mı, bir **iş** mi?", "Is this a **decision** or an **action**?", ["Karar", "Decision"], ["İş", "Action"], [[["Sıcaklık 30'dan büyük mü?", "Is the temperature above 30?"], 1], [["Fanı çalıştır", "Start the fan"], 0], [["Düğmeye basıldı mı?", "Is the button pressed?"], 1], [["Yarım saniye bekle", "Wait half a second"], 0], [["Pil azaldı mı?", "Is the battery low?"], 1]], "Cevabı evet ya da hayır olan her cümle bir karardır. Kodda `if` ile yazılır.", "Any sentence answered by yes or no is a decision. In code it becomes an `if`.")
]);

editL("g-kart", { title: ["Karta elektrik vermek", "Powering the board"], brief: ["Kart elektriği nereden alır, neye gücü yeter?", "Where the board gets power and what it can handle."], watch: ["5V yazan delik bir **çıkıştır**. Oraya 9 V takarsan kart yanar.", "The hole marked 5V is an **output**. Feed 9 V into it and the board dies."] });
addPre("g-kart",
Tour("Karta elektrik vermenin dört yolu. Her birine dokun.", "Four ways to power the board. Tap each one.", [
  [["USB kablosu", "USB cable"], ["En kolayı. Bilgisayar ya da telefon şarjı 5 V verir. Küçük deneyler için yeterlidir.", "The easiest. A computer or phone charger gives 5 V. Enough for small experiments."]],
  [["Yuvarlak adaptör girişi", "The round power jack"], ["7–12 V ister. Karttaki **regülatör** fazlasını atıp 5 V yapar; fazlası ısıya döner.", "Wants 7–12 V. The **regulator** on the board throws away the excess to make 5 V; the excess becomes heat."]],
  [["VIN deliği", "The VIN hole"], ["Adaptör girişiyle aynı iş. Pilin artısını buraya, eksisini GND'ye bağlarsın.", "Same as the jack. Battery plus goes here, battery minus goes to GND."]],
  [["5V deliği", "The 5V hole"], ["Bu genelde **çıkıştır**: kart buradan sensörüne elektrik verir. Buraya 5 V'tan fazlasını asla takma.", "Usually an **output**: the board powers your sensors from here. Never feed it more than 5 V."]]]),
I("Kart küçük bir beyindir, güç kaynağı değil. Bir pinden en çok **20 mA** iste; bir LED için bol bol yeter.\nBir motor ise bunun 20–50 katını ister. Motoru pine bağlarsan pin ölür. Motorun elektriği pilden gelir, kart yalnızca “aç, kapa” der. Bunun nasıl yapıldığını elektronik yolunda göreceksin.", "The board is a small brain, not a power supply. Ask at most **20 mA** from one pin; that is plenty for an LED.\nA motor wants 20 to 50 times that. Connect a motor to a pin and the pin dies. The motor's power comes from the battery and the board only says “on” or “off”. The electronics track shows how.", { h: ["Beyin var, kas yok", "A brain without muscles"] }));
addEnd("g-kart",
Q("12 V'luk pili 5V yazan deliğe taktın. Ne olur?", "You connect a 12 V battery to the hole marked 5V. What happens?", [["Regülatör atlandı, çip 12 V görür ve yanar", "The regulator is bypassed, the chip sees 12 V and burns"], ["Kart daha hızlı çalışır", "The board runs faster"], ["Sigorta 5 V'a düşürür", "The fuse lowers it to 5 V"], ["Hiçbir şey olmaz", "Nothing"]], "Yüksek gerilim yalnız VIN ya da adaptör girişinden girer, çünkü regülatör oradadır.", "Higher voltage may only enter through VIN or the jack, because that is where the regulator is."),
Ds("Karttaki çipin kendi datasheet'i bu. Bir pinden **en çok** kaç mA akabileceğini söyleyen satıra dokun.", "This is the chip's own datasheet. Tap the row that says the **most** current one pin may carry.", "m328", "io", "40 mA mutlak sınırdır: aşarsan çip ölür. Güvenli çalışma için yarısını, 20 mA'i kullan.", "40 mA is the absolute limit: beyond it the chip dies. For safe use take half, 20 mA."));

addPre("g-setup",
Walk("Bu program bir sayaç. Hangi satır kaç kez çalışıyor, bak.", "This program counts. Watch how often each line runs.", c`
int tur = 0;

void setup() {
  Serial.begin(9600);
  Serial.println("basla");
}

void loop() {
  tur = tur + 1;
  Serial.println(tur);
  delay(1000);
}`, [
  ["1", ["En üstteki satır: `tur` adında bir kutu aç, içine 0 koy.", "The top line: open a box called `tur` and put 0 in it."], { v: "tur=0" }],
  ["3-6", ["`setup` bir kez çalışır: bilgisayarla konuşmayı açar ve “basla” yazar.", "`setup` runs once: it opens the line to the computer and prints “basla”."], { v: "tur=0", out: "basla" }],
  ["9", ["`loop` başladı. Kutudaki sayıya 1 ekle, sonucu aynı kutuya koy.", "`loop` begins. Add 1 to the number in the box and put the result back."], { v: "tur=1", out: "basla" }],
  ["10", ["Kutunun içindekini ekrana yaz.", "Print what is in the box."], { v: "tur=1", out: "basla\n1" }],
  ["11", ["Bir saniye bekle.", "Wait a second."], { v: "tur=1", out: "basla\n1" }],
  ["9-10", ["`loop` baştan. Dikkat: **`setup` bir daha çalışmadı**, “basla” yeniden yazılmadı.", "`loop` again. Notice: **`setup` did not run again**, “basla” was not printed twice."], { v: "tur=2", out: "basla\n1\n2" }],
  ["9-10", ["Ve yine. Bu böyle sonsuza dek sürer.", "And again. This goes on forever."], { v: "tur=3", out: "basla\n1\n2\n3" }]]));
addEnd("g-setup",
V("Bu satırın yeri neresi?", "Where does this line belong?", ["setup", "setup"], ["loop", "loop"], [["`pinMode(9, OUTPUT);`", true], [["Düğmeye bakmak", "Checking the button"], false], ["`Serial.begin(9600);`", true], [["Sensörü okumak", "Reading the sensor"], false], [["Açılışta “Merhaba” yazmak", "Printing “Hello” at power-up"], true]], "Bir kez yetiyorsa setup. Dünya değişebilir ve yeniden bakman gerekiyorsa loop.", "If once is enough, setup. If the world may change and you must look again, loop."));

addPre("g-blink",
I("Fırını kurup başında beklersen o sırada hiçbir şey yapamazsın: ne telefona bakar ne kapıyı açarsın.\n`delay` tam olarak budur. Çip durur ve bekler. İlk projelerin için sorun değil; hatta en kolay yol budur. Ne zaman sorun olacağını birkaç ders sonra kendin göreceksin.", "If you set the oven and stand in front of it, you can do nothing else: no phone, no door.\nThat is `delay`. The chip stops and waits. For your first projects it is fine, even the easiest way. A few lessons from now you will see for yourself when it becomes a problem.", { h: ["delay: fırının başında beklemek", "delay: standing in front of the oven"] }),
I("Aşağıdaki iki kaydırıcı, koddaki iki `delay`'in içindeki sayılar. Oyna, LED'in nasıl değiştiğine bak.", "The two sliders below are the numbers inside the two `delay` calls. Play and watch the LED.", { h: ["Kendi gözünle gör", "See it yourself"], sim: "blink" }));
addEnd("g-blink",
Tune("LED **saniyede tam 2 kez** yanıp sönsün. Yanık ve sönük süre eşit olsun.", "Make the LED blink **exactly twice a second**, with equal time on and off.", "blink", p => p.on != p.off ? ["İki süre eşit değil.", "The two times are not equal."] : p.on + p.off == 500 || [`Şu an bir tur ${p.on + p.off} ms sürüyor. Saniyede 2 tur için bir tur kaç ms olmalı?`, `One cycle now takes ${p.on + p.off} ms. How long must it be for 2 cycles a second?`], { on: 250, off: 250 }, "1000 ms'de 2 tur, bir tur 500 ms, yarısı 250 ms.", "Two cycles in 1000 ms: one is 500 ms, half of it 250 ms."),
Tune("Süreleri öyle ayarla ki LED yanıp sönmesin, **yarı parlak** görünsün.", "Set the times so the LED stops blinking and looks **half bright**.", "blink", p => p.on + p.off >= 40 ? ["Hâlâ yanıp söndüğü görülüyor. Daha hızlı.", "You can still see it blink. Go faster."] : p.on == p.off || ["Yarı parlak için iki süre eşit olmalı.", "Half brightness needs equal times."], { on: 10, off: 10 }, "Göz yaklaşık 20 ms'den kısa turları ayıramaz, ortalamayı görür. PWM'i keşfettin.", "The eye cannot separate cycles shorter than about 20 ms and sees the average. You just discovered PWM."));

before(t, "g-degisken");
LX("kutu", ["Değişken: adı olan kutu", "A variable: a box with a name"],
["Program bir şeyi hatırlasın istiyorsan ona bir kutu verirsin.", "If the program must remember something, you give it a box."],
["`=` “eşittir” demek değildir. “Sağdakini hesapla, soldaki kutuya koy” demektir.", "`=` does not mean “equals”. It means “work out the right side, put it in the box on the left”."], [
I("Mutfaktaki kavanozları düşün: üstünde “şeker” yazar, içinde ne kadar olduğu değişir. Adı aynı kalır, içi değişir.\nProgramda buna **değişken** denir. `int hiz = 5;` şunu söyler: “`hiz` adında bir kutu aç, içine tam sayı konacak, şimdilik 5 koy.”", "Think of kitchen jars: the label says “sugar”, the amount inside changes. The name stays, the content changes.\nIn a program this is a **variable**. `int hiz = 5;` says: “open a box called `hiz`, it holds whole numbers, put 5 in for now.”", { h: ["Kavanoz gibi", "Like a jar"] }),
Walk("Kutuların içi nasıl değişiyor? Adım adım ilerle.", "How do the boxes change? Go step by step.", c`
int hiz = 5;
int yol = 0;
yol = yol + hiz;
yol = yol + hiz;
hiz = 2;
yol = yol + hiz;`, [
  ["1", ["`hiz` kutusu açıldı, içinde 5 var.", "The box `hiz` opens with 5 inside."], { v: "hiz=5" }],
  ["2", ["`yol` kutusu açıldı, içinde 0 var.", "The box `yol` opens with 0 inside."], { v: "hiz=5 yol=0" }],
  ["3", ["Önce sağ taraf: 0 + 5 = 5. Sonra sonuç `yol`'a konur.", "The right side first: 0 + 5 = 5. Then the result goes into `yol`."], { v: "hiz=5 yol=5" }],
  ["4", ["Aynı satır, ama `yol` artık 5. 5 + 5 = 10.", "The same line, but `yol` is 5 now. 5 + 5 = 10."], { v: "hiz=5 yol=10" }],
  ["5", ["`hiz`'ın içine 2 kondu. Eski 5 silindi, kutu tek bir sayı tutar.", "2 goes into `hiz`. The old 5 is gone; a box holds one number."], { v: "hiz=2 yol=10" }],
  ["6", ["10 + 2 = 12. `yol` değişti, `hiz` aynı kaldı.", "10 + 2 = 12. `yol` changed, `hiz` stayed."], { v: "hiz=2 yol=12" }]]),
Q("`sayac = sayac + 1;` ne yapar?", "What does `sayac = sayac + 1;` do?", [["Kutudaki sayıyı 1 artırır", "Raises the number in the box by 1"], ["Hata verir, hiçbir sayı kendisi artı 1 olamaz", "Errors, no number equals itself plus 1"], ["Kutunun adını değiştirir", "Renames the box"], ["Yeni bir kutu açar", "Opens a new box"]], "Matematikte tuhaf görünür ama `=` burada “koy” demektir: 7 ise 8 yap.", "It looks odd in maths, but `=` means “put” here: if it was 7, make it 8."),
W("Sonunda `x` kaç?", "What is `x` at the end?", "9", "4, sonra 4 + 3 = 7, sonra 7 + 2 = 9.", "4, then 4 + 3 = 7, then 7 + 2 = 9.", { c: c`
int x = 4;
x = x + 3;
x = x + 2;
printf("%d", x);`, run: 1 }),
W("`a` ve `b` neyi gösterir? (arada boşluk bırak)", "What do `a` and `b` hold? (leave a space)", "3 5", "`b = a` o anki 5'i kopyalar. Sonra `a` değişse de `b` eski kopyada kalır.", "`b = a` copies the 5 of that moment. Changing `a` later does not touch the copy.", { c: c`
int a = 5;
int b = a;
a = 3;
printf("%d %d", a, b);`, run: 1 }),
F("Düğmeye her basışta 1 artan bir sayaç kur.", "Build a counter that rises by 1 each press.", c`
int ‹sayac› = 0;
// her basista:
sayac = sayac ‹+› 1;
Serial.println(‹sayac›);`, ["basis", "="], "Aç, artır, yaz. Bu üç satırı yüzlerce programda göreceksin.", "Open, increase, print. You will meet these three lines in hundreds of programs."),
B("Sayaç hep 1 yazıyor, hiç artmıyor. Suçlu satır hangisi?", "The counter always prints 1 and never rises. Which line is to blame?", c`
void loop() {
  int sayac = 0;
  sayac = sayac + 1;
  Serial.println(sayac);
  delay(1000);
}`, 2, "Kutu her turda yeniden açılıp 0'lanıyor. Hatırlanacak kutu `loop`'un dışında, en üstte açılır.", "The box is opened again and set to 0 on every pass. A box that must remember is opened at the top, outside `loop`."),
Q("Pin numarasını neden kutuya koyup `int led = 13;` yazarız?", "Why put the pin number in a box: `int led = 13;`?", [["LED başka pine geçince tek satır değişir, kod da okunur olur", "If the LED moves you change one line, and the code reads better"], ["Yoksa derlenmez", "Otherwise it does not compile"], ["Program hızlanır", "The program gets faster"], ["Pin daha çok akım verir", "The pin gives more current"]], "`digitalWrite(led, HIGH)` okuyan herkesin anladığı bir cümledir. 13 ise bir sırdır.", "`digitalWrite(led, HIGH)` is a sentence anyone understands. 13 is a secret."),
V("Değişken adı olarak iyi mi?", "Is it a good variable name?", ["İyi", "Good"], ["Kötü", "Bad"], [["`motorHizi`", true], ["`x2b`", false], ["`pilVolt`", true], ["`asdf`", false], ["`sicaklik`", true]], "Üç hafta sonra kendi kodunu okuyacaksın. Kendine iyilik yap.", "In three weeks you will read your own code. Do yourself a favour.")
], { games: "rover0" });

editL("g-degisken", { title: ["Kutunun boyu: türler", "The size of the box: types"], brief: ["Her kutu her sayıyı almaz. Boyunu sen seçersin.", "Not every box fits every number. You choose the size."] });
addPre("g-degisken",
I("Çay kaşığıyla süt taşınmaz, kovayla da ilaç ölçülmez. Kutuların da boyu vardır ve Uno'nun belleği küçüktür, bu yüzden boyu sen seçersin.\nKüçük kutu dolunca **taşar**: 255 alan bir kutuya 1 daha eklersen 0 olur. Eski arabaların kilometre sayacının 999999'dan 000000'a dönmesi gibi.", "You do not carry milk with a teaspoon or measure medicine with a bucket. Boxes have sizes too, and the Uno's memory is small, so you choose.\nA full small box **overflows**: add 1 to a box that holds up to 255 and it becomes 0, like an old car's odometer rolling from 999999 to 000000.", { h: ["Kaşık mı, kova mı?", "Spoon or bucket?"] }),
Tour("Beş kutu boyu. Her birine dokun.", "Five box sizes. Tap each one.", [
  [["bool: evet ya da hayır", "bool: yes or no"], ["Yalnız `true` ya da `false`. “Kapı açık mı?” gibi sorular için.", "Only `true` or `false`. For questions like “is the door open?”"]],
  [["byte: 0–255", "byte: 0–255"], ["Küçük ve eksi olmayan sayılar. LED parlaklığı tam buna göre.", "Small numbers that are never negative. LED brightness fits exactly."]],
  [["int: −32768–32767", "int: −32768–32767"], ["En çok kullanacağın kutu. Uno'da sınırı 32767; unutma.", "The one you will use most. On the Uno it stops at 32767; remember that."]],
  [["long: yaklaşık ±2 milyar", "long: about ±2 billion"], ["Büyük sayılar için. Geçen milisaniyeler buraya konur.", "For large numbers. Elapsed milliseconds go here."]],
  [["float: virgüllü sayı", "float: decimals"], ["23,7 derece gibi. Hesabı yavaştır, yalnız gerektiğinde kullan.", "Like 23.7 degrees. It is slow to compute, so use it when needed."]]]));

after(t, "g-degisken");
LX("eger", ["Karar vermek: if ve else", "Deciding: if and else"],
["Programın “eğer” dediği yer. Bütün robotlar bu tek kelimeyle yaşar.", "Where a program says “if”. Every robot lives on this one word."],
["Karşılaştırmak için **iki** eşittir: `==`. Tek `=` kutuya koymaktır.", "To compare, use **two** equals signs: `==`. A single `=` puts into a box."], [
I("Evden çıkarken ne yaparsın? “**Eğer** yağmur yağıyorsa şemsiye al, **değilse** gözlük al.”\nKodda aynısı: `if (yagmur) { semsiye(); } else { gozluk(); }`. Parantezin içindeki sorunun cevabı evetse ilk süslü parantez, hayırsa ikincisi çalışır. İkisi birden asla çalışmaz.", "What do you do when leaving home? “**If** it rains take an umbrella, **else** take sunglasses.”\nThe same in code: `if (rain) { umbrella(); } else { glasses(); }`. If the answer in the brackets is yes, the first block runs; if no, the second. Never both.", { h: ["Şemsiye mi, gözlük mü?", "Umbrella or sunglasses?"] }),
Tour("Soru sormanın altı yolu. Her birine dokun.", "Six ways to ask. Tap each one.", [
  ["`a == b`", ["a, b'ye eşit mi? İki eşittir.", "Is a equal to b? Two equals signs."]],
  ["`a != b`", ["a, b'den farklı mı? Ünlem “değil” demektir.", "Is a different from b? The exclamation mark means “not”."]],
  ["`a > b`", ["a büyük mü? Sınır dahil değil: 20 > 20 hayırdır.", "Is a greater? The limit is not included: 20 > 20 is no."]],
  ["`a >= b`", ["a büyük ya da eşit mi? 20 >= 20 evettir.", "Is a greater or equal? 20 >= 20 is yes."]],
  ["`x && y`", ["İkisi de doğru mu? “Ve” demek.", "Are both true? It means “and”."]],
  ["`x || y`", ["En az biri doğru mu? “Veya” demek.", "Is at least one true? It means “or”."]]]),
Walk("Sıcaklık 28. Hangi yol çalışacak?", "The temperature is 28. Which path will run?", c`
int derece = 28;
if (derece > 35) {
  Serial.println("cok sicak");
} else if (derece > 25) {
  Serial.println("ilik");
} else {
  Serial.println("serin");
}`, [
  ["1", ["Kutuda 28 var.", "The box holds 28."], { v: "derece=28" }],
  ["2", ["28, 35'ten büyük mü? **Hayır.** Bu blok atlanır.", "Is 28 greater than 35? **No.** This block is skipped."], { v: "derece=28 28>35=hayır" }],
  ["4", ["O zaman sıradaki soru: 28, 25'ten büyük mü? **Evet.**", "Next question: is 28 greater than 25? **Yes.**"], { v: "derece=28 28>25=evet" }],
  ["5", ["“ilik” yazılır.", "It prints “ilik” (warm)."], { v: "derece=28", out: "ilik" }],
  ["8", ["Bir yol bulundu, gerisine **hiç bakılmaz**. Program aşağıdan devam eder.", "One path was found, the rest is **not even checked**. The program goes on below."], { v: "derece=28", out: "ilik" }]]),
Q("`if (mesafe < 20) dur();` Mesafe tam 20. Robot durur mu?", "`if (mesafe < 20) dur();` The distance is exactly 20. Does the robot stop?", [["Hayır, 20 küçüktür 20 yanlış", "No, 20 is not less than 20"], ["Evet", "Yes"], ["Bazen", "Sometimes"], ["Hata verir", "It errors"]], "Sınırın kendisi de sayılsın istiyorsan `<=` yaz. Sınır değerler hataların en sevdiği yerdir.", "If the limit itself must count, write `<=`. Limits are where bugs like to live."),
W("Ekrana ne yazar?", "What does it print?", "orta", "12 > 20 hayır, 12 > 10 evet. İlk doğru cevapta durur, `else`'e gitmez.", "12 > 20 is no, 12 > 10 is yes. It stops at the first yes and never reaches `else`.", { c: c`
int x = 12;
if (x > 20) printf("buyuk");
else if (x > 10) printf("orta");
else printf("kucuk");`, run: 1 }),
F("Hava karardıysa **ve** biri varsa lambayı yak.", "Turn on the lamp if it is dark **and** someone is there.", c`
if (isik ‹<› 200 ‹&&› hareket ‹==› 1) {
  digitalWrite(LAMBA, HIGH);
} ‹else› {
  digitalWrite(LAMBA, LOW);
}`, ["=", "||", "loop"], "İki şart birden gerekiyorsa `&&`. Biri yetseydi `||` olurdu.", "Both conditions needed: `&&`. If one were enough: `||`."),
B("Alarm hep çalıyor, sıcaklık kaç olursa olsun. Suçlu satır hangisi?", "The alarm always rings, whatever the temperature. Which line is to blame?", c`
int derece = sensorOku();
if (derece = 60) {
  alarm();
}`, 2, "Tek `=`: derece'ye 60 **koyar** ve sonuç hep “evet” sayılır. Doğrusu `derece >= 60`.", "A single `=` **puts** 60 into derece and counts as yes every time. It should be `derece >= 60`."),
Q("Pil 3 V'un altındaysa ya da sıcaklık 60'ı geçtiyse robot dursun. Hangisi?", "Stop the robot if the battery is below 3 V or the temperature is over 60. Which one?", ["`if (volt < 3 || derece > 60)`", "`if (volt < 3 && derece > 60)`", "`if (volt = 3 || derece = 60)`", "`if (volt > 3 || derece < 60)`"], "İkisinden biri tehlikeyse durmak gerekir: “veya”. `&&` yazsan robot ikisi birden olana kadar giderdi.", "Either one is dangerous, so “or”. With `&&` the robot would keep going until both happened."),
V("mesafe = 15, hiz = 40. Sorunun cevabı evet mi?", "mesafe = 15, hiz = 40. Is the answer yes?", ["Evet", "Yes"], ["Hayır", "No"], [["`mesafe < 20`", true], ["`hiz == 15`", false], ["`mesafe < 20 && hiz > 50`", false], ["`mesafe < 20 || hiz > 50`", true], ["`hiz != 0`", true]], "`&&` için ikisi de, `||` için biri yeter.", "`&&` needs both, `||` needs one."),
O("Termostat: soğuksa ısıtıcıyı aç, sıcaksa kapat, ikisi de değilse dokunma.", "A thermostat: heat when cold, stop when hot, otherwise leave it alone.", ["if (derece < 20) {", "  isitici(HIGH);", "} else if (derece > 23) {", "  isitici(LOW);", "}"], "20 ile 23 arasında hiçbir şey yapmamak bilerek seçildi. Yoksa ısıtıcı 21'de sürekli açılıp kapanırdı.", "Doing nothing between 20 and 23 is on purpose. Otherwise the heater would switch on and off all the time around 21.")
], { games: "fsm0 rover0" });

addPre("g-buton",
I("Düğme sadece bir köprüdür: basınca iki teli birleştirir, bırakınca ayırır.\nAma bırakınca pin **havada** kalır. Hiçbir yere bağlı olmayan pin anten gibi davranır, odadaki elektrik gürültüsünü okur ve rastgele 0, 1 der.", "A button is only a bridge: press and it joins two wires, release and they part.\nBut when released, the pin is left **floating**. A pin connected to nothing acts like an antenna, picks up noise in the room and reads random 0s and 1s.", { h: ["Bırakınca ne olur?", "What happens on release?"], circ: "x_float" }),
I("Çözüm: pini bir dirençle 5 V'a bağlayıp “boştayken 1 ol” demek. Buna **pull-up**, yani yukarı çeken direnç denir. Çipin içinde hazır var, tek kelimeyle açılır: `INPUT_PULLUP`.\nDüğmeyi pin ile GND arasına koyarsın. Basınca pin GND'ye iner. Bu yüzden **basılı = LOW**. Alışınca hiç şaşırtmaz.", "The fix: tie the pin to 5 V through a resistor so it says “1 when idle”. This is a **pull-up** resistor. The chip has one inside, enabled with one word: `INPUT_PULLUP`.\nThe button goes between the pin and GND. Pressing brings the pin down to GND. So **pressed = LOW**. You get used to it quickly.", { h: ["Boşta kalmasın diye: pull-up", "So it never floats: pull-up"] }));
addEnd("g-buton",
J("Düğmeyi bağla. Kod `pinMode(2, INPUT_PULLUP)` kullanıyor, yani direnç çipin içinde.", "Wire the button. The code uses `pinMode(2, INPUT_PULLUP)`, so the resistor is inside the chip.", "b_btn", ["D2 SW1.a", "SW1.b GND"], ["SW1"], "Bir ucu D2'ye, öbürü GND'ye. 5 V'a hiç kablo gitmez; pull-up o işi içeride yapıyor.", "One end to D2, the other to GND. No wire goes to 5 V; the pull-up does that inside."),
Q("`INPUT_PULLUP` açık, düğmeye **basmıyorsun**. `digitalRead(2)` ne verir?", "`INPUT_PULLUP` is on and you are **not** pressing. What does `digitalRead(2)` give?", [["HIGH", "HIGH"], ["LOW", "LOW"], ["Rastgele", "Random"], ["0,5", "0.5"]], "Direnç pini 5 V'ta tutar. Basınca LOW olur.", "The resistor holds the pin at 5 V. It becomes LOW when pressed."));

addPre("g-seri",
I("Doktor içini göremez, o yüzden “nereniz ağrıyor?” diye sorar. Sen de çipin içini göremezsin; ona konuşmayı öğretirsin.\n`Serial.println(sayi)` kartın sana yazdığı mesajdır. Bir şey ters gittiğinde ilk yapacağın iş budur: kutuların içini ekrana yazdır.", "A doctor cannot see inside you, so they ask where it hurts. You cannot see inside the chip either, so you teach it to talk.\n`Serial.println(number)` is a message from the board to you. When something goes wrong this is your first move: print what is in the boxes.", { h: ["Çipi konuştur", "Make the chip talk"] }),
O("Karttan bilgisayara yazı göndermek için sıra.", "The order for sending text from the board to the computer.", [["`setup` içine `Serial.begin(9600);` yaz", "Write `Serial.begin(9600);` in `setup`"], ["`loop` içine `Serial.println(deger);` yaz", "Write `Serial.println(deger);` in `loop`"], ["Programı karta yükle", "Upload the program"], ["Arduino IDE'de Seri Monitör'ü aç", "Open the Serial Monitor in the IDE"], ["Hızı 9600 seç ve oku", "Pick 9600 and read"]], "İki taraf aynı hızda konuşmazsa ekrana anlamsız işaretler düşer.", "If the two sides disagree on speed you get garbage on the screen."));

addPre("g-analog",
I("Dijital pin “ışık var mı?” der. Analog pin “ne kadar ışık var?” der.\nÇip gerilimi bir cetvelle ölçer. Cetvel 0 ile 5 volt arasında, üstünde 1024 çizgi var. `analogRead` sana hangi çizgide olduğunu söyler: 0 en alt, 1023 en üst.", "A digital pin asks “is there light?”. An analog pin asks “how much light?”.\nThe chip measures voltage with a ruler. It runs from 0 to 5 volts and has 1024 marks. `analogRead` tells you the mark: 0 at the bottom, 1023 at the top.", { h: ["Ne kadar?", "How much?"], circ: "x_adc" }),
Q("`analogRead` 512 verdi. Pinde yaklaşık kaç volt var?", "`analogRead` gives 512. About how many volts are on the pin?", [["2,5 V", "2.5 V"], ["5,12 V", "5.12 V"], ["512 V", "512 V"], ["0,5 V", "0.5 V"]], "1024'ün yarısı, 5 V'un da yarısı.", "Half of 1024, so half of 5 V."));

addPre("g-pwmbas",
I("Pin ya 5 V verir ya 0 V. Arası yok. Peki LED nasıl yarı parlak olur?\nTavan vantilatörünü elinle hızlı hızlı açıp kapattığını düşün: ne tam hızlı döner ne durur, arada bir hızda kalır. PWM aynı şeyi saniyede yüzlerce kez yapar. `analogWrite(9, 127)` “zamanın yarısında aç” demektir; 0 hep kapalı, 255 hep açıktır.", "A pin gives 5 V or 0 V, nothing between. So how does an LED glow at half brightness?\nImagine flicking a ceiling fan on and off quickly: it neither runs at full speed nor stops, it settles somewhere between. PWM does this hundreds of times a second. `analogWrite(9, 127)` means “on for half the time”; 0 is always off, 255 always on.", { h: ["Vantilatörü hızlı açıp kapatmak", "Flicking the fan switch"] }));
addEnd("g-pwmbas",
Tune("LED yüzde 25 parlasın. OCR0A, `analogWrite`'a verdiğin sayıdır (0–255).", "Make the LED glow at 25 percent. OCR0A is the number you pass to `analogWrite` (0–255).", "pwm", p => Math.abs((p.ocr + 1) / 256 - .25) < .02 || [`Şu an doluluk %${Math.round((p.ocr + 1) / 2.56)}. 255'in dörtte biri kaç?`, `Duty is ${Math.round((p.ocr + 1) / 2.56)}% now. What is a quarter of 255?`], { ocr: 63 }, "255 ÷ 4 ≈ 64. Yüzde 25 doluluk, ortalama 1,25 V.", "255 ÷ 4 ≈ 64. A duty of 25 percent averages 1.25 V."));

// ===== Sıfırdan: program kurmak =====
Intro(t, "Sıfırdan: program kurmak", "tan2", ["Tanıtım: tekrar edeni makineye bırak", "Introduction: let the machine repeat"],
["100 LED yakacaksın. 100 satır mı yazarsın? Elbette hayır.", "You must light 100 LEDs. Do you write 100 lines? Of course not."], [
I("1947'de Harvard'daki dev bilgisayar durdu. Mühendisler içini açtı ve bir rölenin arasına sıkışmış gerçek bir **güve** buldu. Deftere yapıştırıp altına “bulunan ilk gerçek böcek” yazdılar.\nProgram hatasına bugün hâlâ “bug”, yani böcek deriz. Bu bölümde sen de böcek avlayacaksın.", "In 1947 a giant computer at Harvard stopped. The engineers opened it and found a real **moth** stuck in a relay. They taped it into the logbook and wrote “first actual case of bug being found”.\nWe still call program errors bugs. In this unit you will hunt some yourself.", { h: ["İlk böcek", "The first bug"] }),
I("Dört araç öğreneceksin.\n**Döngü** aynı işi tekrarlar. **Dizi** aynı türden kutuları yan yana koyar. **Fonksiyon** bir tarife isim verir, sonra adıyla çağırırsın. **Zaman tutmak** ise iki işi birden yapmanı sağlar.\nSonunda bunları birleştirip engelden kaçan bir robotun programını kuracaksın.", "You will learn four tools.\nA **loop** repeats a job. An **array** puts boxes of the same kind side by side. A **function** gives a recipe a name so you can call it. **Keeping time** lets you do two things at once.\nIn the end you combine them into a robot that avoids obstacles.", { h: ["Dört yeni araç", "Four new tools"] }),
...Words(
  [["Döngü", "Loop"], ["Aynı satırları istediğin kadar tekrarlayan yapı. “10 kez yap” ya da “bitene kadar yap”.", "Repeats the same lines as often as you like. “Do it 10 times” or “do it until done”."], ["Aynı işi tekrarlamak", "Repeating the same job"]],
  [["Dizi", "Array"], ["Yan yana duran, numaralı kutular. Son 10 sıcaklığı tek isimle tutarsın.", "Numbered boxes side by side. You keep the last 10 temperatures under one name."], ["Yan yana numaralı kutular", "Numbered boxes in a row"]],
  [["Fonksiyon", "Function"], ["İsim verdiğin bir iş parçası. `dur()` yazınca motorlar durur, içini bir kez yazarsın.", "A piece of work with a name. Write `dur()` and the motors stop; you write its inside once."], ["İsmi olan tarif", "A recipe with a name"]],
  [["Kütüphane", "Library"], ["Başkasının yazıp paylaştığı fonksiyonlar. Bir sensörü beş satırda okuyabilirsin.", "Functions someone else wrote and shared. You read a sensor in five lines."], ["Başkasının hazır fonksiyonları", "Someone else's ready functions"]]),
Q("Bir LED'i 100 kez yakıp söndüreceksin. En akıllıcası?", "You will blink an LED 100 times. What is smartest?", [["Yak-söndür'ü bir kez yazıp döngüye 100 demek", "Write one blink and tell a loop 100"], ["400 satır yazmak", "Write 400 lines"], ["Düğmeye 100 kez basmak", "Press the button 100 times"], ["100 kart almak", "Buy 100 boards"]], "Tekrar eden iş makinenin işidir. Senin işin neyin tekrar ettiğini görmek.", "Repetition is the machine's job. Yours is to notice what repeats."),
M("Bir robot süpürgede hangi işler **tekrar** eder?", "In a robot vacuum, which jobs **repeat**?", 3, [["Mesafe sensörünü okumak", "Reading the distance sensor"], ["Pili ölçmek", "Measuring the battery"], ["Motor hızını ayarlamak", "Adjusting motor speed"], ["İlk açılışta dili seçmek", "Choosing the language on first start"], ["Kutudan çıkarmak", "Unboxing it"]], "Tekrar edenler `loop`'a ve döngülere, bir kez olanlar `setup`'a.", "Repeating jobs go to `loop` and loops, one-time jobs to `setup`.")
]);

before(t, "g-dongu");
LX("for", ["Döngü: “10 kez yap”", "Loops: “do it 10 times”"],
["Aynı satırı on kez yazmak yerine bir kez yazıp saydırmak.", "Instead of writing a line ten times, write it once and count."],
["Bilgisayar 0'dan saymaya başlar. 5 tur: 0, 1, 2, 3, 4.", "Computers count from 0. Five rounds: 0, 1, 2, 3, 4."], [
I("Merdiven çıkarken içinden sayarsın: “bir, iki, üç… on oldu, dur.” Üç şey yaptın: saymaya başladın, bitip bitmediğine baktın, her basamakta bir artırdın.\n`for` bu üçünü tek satıra yazar: `for (int i = 0; i < 10; i++)`. **Başla; devam mı?; artır.**", "Climbing stairs you count: “one, two, three… that is ten, stop.” You did three things: started counting, checked whether you were done, and added one per step.\n`for` puts all three on one line: `for (int i = 0; i < 10; i++)`. **Start; go on?; step.**", { h: ["Merdiven çıkmak", "Climbing stairs"] }),
Walk("LED üç kez yanıp sönecek. `i` nasıl ilerliyor?", "The LED will blink three times. How does `i` move?", c`
for (int i = 0; i < 3; i++) {
  digitalWrite(13, HIGH);
  delay(200);
  digitalWrite(13, LOW);
  delay(200);
}
Serial.println("bitti");`, [
  ["1", ["**Başla:** `i` kutusu açıldı, içinde 0. **Devam mı?** 0 < 3 evet.", "**Start:** the box `i` opens with 0. **Go on?** 0 < 3, yes."], { v: "i=0", p: "LED=0" }],
  ["2-5", ["Süslü parantezin içi çalışır: yak, bekle, söndür, bekle.", "The block runs: on, wait, off, wait."], { v: "i=0", p: "LED=1" }],
  ["1", ["**Artır:** `i++` “i'yi 1 artır” demek. i = 1. 1 < 3 evet, bir daha.", "**Step:** `i++` means “add 1 to i”. i = 1. 1 < 3, yes, again."], { v: "i=1", p: "LED=0" }],
  ["2-5", ["İkinci yanıp sönme.", "The second blink."], { v: "i=1", p: "LED=1" }],
  ["1", ["i = 2. 2 < 3 evet, üçüncü tur.", "i = 2. 2 < 3, yes, third round."], { v: "i=2", p: "LED=0" }],
  ["2-5", ["Üçüncü yanıp sönme.", "The third blink."], { v: "i=2", p: "LED=1" }],
  ["1", ["i = 3. 3 < 3 **hayır**. Döngü biter.", "i = 3. 3 < 3, **no**. The loop ends."], { v: "i=3", p: "LED=0" }],
  ["7", ["Program döngünün altından devam eder.", "The program continues below the loop."], { p: "LED=0", out: "bitti" }]]),
Q("`for (int i = 0; i < 8; i++)` içini kaç kez çalıştırır?", "How many times does `for (int i = 0; i < 8; i++)` run its block?", ["8", "7", "9", "0"], "0, 1, 2, 3, 4, 5, 6, 7: sekiz sayı.", "0, 1, 2, 3, 4, 5, 6, 7: eight numbers."),
P("Parçayı görevine eşle: `for (int i = 0; i < 10; i++)`", "Match the part to its job: `for (int i = 0; i < 10; i++)`", [["`int i = 0`", ["Saymaya başla", "Start counting"]], ["`i < 10`", ["Devam mı diye bak", "Check whether to go on"]], ["`i++`", ["Bir artır", "Add one"]], ["`{ ... }`", ["Tekrarlanan iş", "The repeated job"]]], "Noktalı virgüller bu üç parçayı ayırır.", "The semicolons separate the three parts."),
W("Ekrana ne yazar?", "What does it print?", "0123", "i = 0, 1, 2, 3. 4 olunca `i < 4` yanlıştır, durur.", "i = 0, 1, 2, 3. At 4 the test `i < 4` fails and it stops.", { c: c`
for (int i = 0; i < 4; i++) {
  printf("%d", i);
}`, run: 1 }),
F("LED'i yavaş yavaş parlat: 0'dan 255'e.", "Fade the LED up: 0 to 255.", c`
for (int i = ‹0›; i <= ‹255›; ‹i++›) {
  analogWrite(9, ‹i›);
  delay(8);
}`, ["9", "i--", "1024"], "Döngü değişkenini işin içinde kullanmak en güzel numaradır: parlaklık i ile birlikte artar.", "Using the loop variable inside the job is the best trick: brightness grows with i."),
B("LED üç kez yanıp sönmeliydi ama hiç durmuyor. Suçlu satır?", "The LED should blink three times but never stops. Which line is to blame?", c`
int i = 0;
while (i < 3) {
  yanipSon();
}
Serial.println("bitti");`, 3, "`while` yalnız “devam mı?” sorusunu sorar, artırmak senin işin. `yanipSon();`'dan sonra `i++;` yok, i hep 0.", "`while` only asks “go on?”; stepping is your job. There is no `i++;` after `yanipSon();`, so i stays 0."),
Q("`while` ne zaman daha uygundur?", "When does `while` fit better?", [["Kaç kez olacağını bilmediğinde: “düğme bırakılana kadar bekle”", "When you do not know how many times: “wait until the button is released”"], ["Tam 10 kez yapılacaksa", "When it is exactly 10 times"], ["Hiç tekrar yoksa", "When nothing repeats"], ["Yalnız LED için", "Only for LEDs"]], "Sayısı belli: `for`. Bir şey olana kadar: `while`.", "Known count: `for`. Until something happens: `while`."),
O("Geri sayım: 5 4 3 2 1 ve kalkış.", "A countdown: 5 4 3 2 1 and lift-off.", ["for (int i = 5; i > 0; i--) {", "  Serial.println(i);", "  delay(1000);", "}", "Serial.println(\"kalkis\");"], "`i--` bir azaltır. Koşul da ona göre döner: `i > 0`.", "`i--` subtracts one. The test turns around with it: `i > 0`."),
N("`for (int i = 0; i < 20; i++) { delay(50); }` toplam kaç ms bekletir?", "How many ms does `for (int i = 0; i < 20; i++) { delay(50); }` wait in total?", 1000, 0, "ms", "20 tur × 50 ms = 1000 ms, yani 1 saniye.", "20 rounds × 50 ms = 1000 ms, one second.")
], { games: "rover1 rover0" });
LX("dizi", ["Dizi: yan yana kutular", "Arrays: boxes in a row"],
["Son 5 sıcaklığı tutmak için beş ayrı isim bulma. Bir isim, beş kutu.", "Do not invent five names for the last five temperatures. One name, five boxes."],
["İlk kutunun numarası 0. Beş kutulu dizide `[5]` diye bir kutu yoktur.", "The first box is number 0. An array of five has no box `[5]`."], [
I("Apartman düşün: tek adres, içinde numaralı daireler. `int sicak[5]` “sicak adında, 5 daireli bir bina” demektir.\nDaireler 0'dan başlar: `sicak[0]` ilk, `sicak[4]` son. Köşeli parantezin içi daire numarasıdır, yani **hangi** kutu olduğunu söyler.", "Think of an apartment block: one address, numbered flats. `int sicak[5]` means “a building called sicak with 5 flats”.\nFlats start at 0: `sicak[0]` is the first, `sicak[4]` the last. The number in square brackets says **which** box.", { h: ["Bina ve daireler", "A building with flats"] }),
Walk("Diziyi kutu kutu geziyoruz.", "We walk the array box by box.", c`
int sicak[4] = {21, 24, 22, 27};
int enb = sicak[0];
for (int i = 1; i < 4; i++) {
  if (sicak[i] > enb) {
    enb = sicak[i];
  }
}`, [
  ["1", ["Dört kutu açıldı ve dolduruldu.", "Four boxes open, already filled."], { v: "[0]=21 [1]=24 [2]=22 [3]=27" }],
  ["2", ["“Şimdiye kadar gördüğüm en büyük” kutusu: ilk değerle başla.", "The box “largest so far”: start with the first value."], { v: "[0]=21 [1]=24 [2]=22 [3]=27 enb=21" }],
  ["3-5", ["i = 1: 24 > 21, evet. enb artık 24.", "i = 1: 24 > 21, yes. enb is now 24."], { v: "[0]=21 [1]=24 [2]=22 [3]=27 enb=24 i=1" }],
  ["3-4", ["i = 2: 22 > 24, hayır. Dokunma.", "i = 2: 22 > 24, no. Leave it."], { v: "[0]=21 [1]=24 [2]=22 [3]=27 enb=24 i=2" }],
  ["3-5", ["i = 3: 27 > 24, evet. enb 27 oldu.", "i = 3: 27 > 24, yes. enb becomes 27."], { v: "[0]=21 [1]=24 [2]=22 [3]=27 enb=27 i=3" }],
  ["7", ["Döngü bitti. En sıcak ölçüm 27.", "The loop is over. The hottest reading is 27."], { v: "enb=27" }]]),
Q("`int m[3] = {10, 20, 30};` `m[1]` kaç?", "`int m[3] = {10, 20, 30};` What is `m[1]`?", ["20", "10", "30", ["Hata", "An error"]], "Numaralar 0'dan başlar: m[0] = 10, m[1] = 20, m[2] = 30.", "Numbers start at 0: m[0] = 10, m[1] = 20, m[2] = 30."),
F("5 LED'i sırayla yak. Pin numaraları dizide.", "Light 5 LEDs in turn. The pin numbers are in an array.", c`
int led[5] = {3, 5, 6, 9, 10};
for (int i = 0; i < ‹5›; i++) {
  digitalWrite(led‹[i]›, HIGH);
  delay(100);
  digitalWrite(led[i], ‹LOW›);
}`, ["6", "(i)", "[5]"], "Kayan ışık. LED sayısı 50 olsa yalnız dizi ve sınır değişirdi.", "A running light. With 50 LEDs only the array and the limit would change."),
B("Bazen ekrana saçma bir sayı düşüyor. Suçlu satır?", "Sometimes a nonsense number appears. Which line is to blame?", c`
int olcum[4] = {12, 15, 11, 14};
for (int i = 0; i <= 4; i++) {
  Serial.println(olcum[i]);
}`, 2, "`<= 4` beşinci bir kutu arar. O bellekte başka bir şey vardır ve C seni uyarmaz. Doğrusu `i < 4`.", "`<= 4` looks for a fifth box. Something else lives there and C does not warn you. It should be `i < 4`."),
W("Ekrana ne yazar?", "What does it print?", "18", "3 + 7 + 8. “Toplam kutusu” dizilerin en sık kullanılan arkadaşıdır.", "3 + 7 + 8. A running total is an array's most common companion.", { c: c`
int a[3] = {3, 7, 8};
int toplam = 0;
for (int i = 0; i < 3; i++) toplam = toplam + a[i];
printf("%d", toplam);`, run: 1 }),
N("`float olcum[20]`, her `float` 4 bayt. Dizi kaç bayt yer kaplar?", "`float olcum[20]`, each `float` is 4 bytes. How many bytes does the array take?", 80, 0, ["bayt", "bytes"], "20 × 4 = 80. Uno'da toplam 2048 bayt var, büyük diziyi iki kez düşün.", "20 × 4 = 80. The Uno has 2048 bytes in all, so think twice before a big array."),
Q("Son 10 ölçümün ortalamasını almak neden işe yarar?", "Why is averaging the last 10 readings useful?", [["Tek tek titreyen ölçümler birbirini dengeler", "Jittery readings balance each other out"], ["Sensör hızlanır", "The sensor gets faster"], ["Bellek boşalır", "It frees memory"], ["Gerilim artar", "Voltage rises"]], "Buna hareketli ortalama denir; ileride her sensörde kullanacaksın.", "It is called a moving average, and you will use it with every sensor."),
O("Dizinin ortalamasını bul.", "Find the average of an array.", ["int toplam = 0;", "for (int i = 0; i < 10; i++) {", "  toplam += olcum[i];", "}", "int ort = toplam / 10;"], "Kutu aç, hepsini ekle, sayıya böl. `x += y` ile `x = x + y` aynı şeydir.", "Open a box, add them all, divide by the count. `x += y` is the same as `x = x + y`.")
], { games: "rover0 bit0" });
editL("g-dongu", { title: ["Döngü ve dizi birlikte", "Loops and arrays together"], brief: ["İki aracı aynı anda kullanmak, sınırları kaçırmamak.", "Using both tools at once without missing the limits."] });

addPre("g-fonk",
I("“Çay demle” dediğinde kimse sana suyu nasıl kaynatacağını sormaz. O iki kelimenin arkasında on adım var ama bir kez öğrenildi, artık yalnız adı söyleniyor.\n**Fonksiyon** budur. `dur()` yazarsın, motorları durduran beş satır çalışır. Kod kısalır, hata tek yerde düzelir.", "When you say “make tea” nobody asks how to boil water. There are ten steps behind those words, learned once and then called by name.\nThat is a **function**. You write `dur()` and the five lines that stop the motors run. Code gets shorter and mistakes are fixed in one place.", { h: ["“Çay demle”", "“Make tea”"] }),
Walk("Fonksiyona gir, işini yap, sonucu al, geri dön.", "Enter the function, do its job, take the result, come back.", c`
int kare(int n) {
  int s = n * n;
  return s;
}

void setup() {
  int a = kare(4);
  int b = kare(a);
}`, [
  ["6-7", ["Program `setup`'tan başlar. `kare(4)` diyor: fonksiyona git, yanında 4 götür.", "The program starts in `setup`. It says `kare(4)`: go to the function and take 4 along."], {}],
  ["1", ["Buradayız. Getirilen 4, `n` adlı kutuya **kopyalandı**.", "We are here. The 4 was **copied** into the box `n`."], { v: "n=4" }],
  ["2", ["4 × 4 = 16.", "4 × 4 = 16."], { v: "n=4 s=16" }],
  ["3", ["`return` sonucu götürür ve fonksiyon biter. `n` ve `s` silinir.", "`return` carries the result out and the function ends. `n` and `s` disappear."], { v: "s=16" }],
  ["7", ["Çağrıldığı yere dönüldü. Gelen 16 `a`'ya kondu.", "Back where it was called. The 16 goes into `a`."], { v: "a=16" }],
  ["8", ["Aynı tarif, başka malzeme: bu sefer 16 götürüyor. 256 döner.", "Same recipe, different ingredient: now it takes 16. Back comes 256."], { v: "a=16 b=256" }]]));
addEnd("g-fonk",
P("Parçayı anlamıyla eşle: `int topla(int a, int b)`", "Match the parts: `int topla(int a, int b)`", [["`int` " + "(en baştaki)", ["Geri vereceği şeyin türü", "The type it gives back"]], ["`topla`", ["Fonksiyonun adı", "The function's name"]], ["`int a, int b`", ["İçeri alınan malzemeler", "What goes in"]], ["`return`", ["Sonucu ver ve çık", "Give the result and leave"]]], "Geri bir şey vermeyen fonksiyonun başına `void` yazılır. `setup` ve `loop` öyledir.", "A function that gives nothing back starts with `void`. `setup` and `loop` are like that."),
Q("Hangisi fonksiyon yapmak için en iyi aday?", "Which is the best candidate for a function?", [["Üç yerde tekrar eden 5 satır", "Five lines repeated in three places"], ["Programda bir kez geçen `int a = 5;`", "`int a = 5;` appearing once"], ["Yorum satırları", "Comments"], ["Boş satırlar", "Blank lines"]], "Tekrar ediyorsa ya da adı konabiliyorsa fonksiyon yap.", "If it repeats, or if you can name it, make it a function."));

before(t, "g-millis");
LX("trafik", ["Proje: trafik lambası", "Project: a traffic light"],
["Üç LED, üç süre, bir döngü. Yalnız bildiklerinle.", "Three LEDs, three times, one loop. Using only what you know."],
["Önce kâğıda çiz: hangi ışık, ne kadar? Sonra kodu yaz.", "Draw it on paper first: which light, how long? Then write the code."], [
I("Kod yazmadan önce ne istediğini yaz. Mühendisler buna **gereksinim** der.\nKırmızı 5 saniye. Yeşil 4 saniye. Sarı 1 saniye. Sonra yine kırmızı. Aynı anda yalnız bir ışık yanar. Bu dört cümle programın yarısıdır.", "Before writing code, write what you want. Engineers call these **requirements**.\nRed for 5 seconds. Green for 4. Yellow for 1. Then red again. Only one light at a time. Those four sentences are half the program.", { h: ["Önce kâğıt", "Paper first"], circ: "x_tl" }),
V("Üç LED'li trafik lambası için hazırlık listesi. Gerekli mi?", "Shopping list for a three-LED traffic light. Do you need it?", ["Gerekli", "Needed"], ["Gerekmez", "Not needed"], [[["3 LED", "3 LEDs"], true], [["3 direnç, 220–1000 Ω", "3 resistors, 220–1000 Ω"], true], [["Motor sürücü", "A motor driver"], false], [["3 dijital pin ve GND", "3 digital pins and GND"], true], [["Sıcaklık sensörü", "A temperature sensor"], false]], "Her LED'in kendi direnci olur. PWM gerekmediği için ~ işaretsiz pinler de olur.", "Each LED gets its own resistor. No PWM needed, so pins without a ~ are fine."),
F("Pinleri isimlendir ve çıkış yap.", "Name the pins and make them outputs.", c`
int KIRMIZI = 8, SARI = 9, YESIL = 10;

void setup() {
  pinMode(KIRMIZI, ‹OUTPUT›);
  pinMode(‹SARI›, OUTPUT);
  pinMode(YESIL, ‹OUTPUT›);
}`, ["INPUT", "13"], "İsim vermek, kablonun yerini değiştirdiğinde tek satır düzeltmeni sağlar.", "Naming means one line to fix when a wire moves."),
I("Üç ışığın her birinde aynı şeyi yapacağız: birini yak, ötekileri söndür, bekle. Tekrar varsa? **Fonksiyon.**\n`isik(KIRMIZI, 5000)` hangi LED ve kaç ms bilgisini götürür, işi içeride yapar.", "For each light we do the same: turn one on, the others off, wait. A repetition? **A function.**\n`isik(KIRMIZI, 5000)` takes which LED and how many ms, and does the work inside.", { h: ["Tekrarı gör, adını koy", "Spot the repetition, name it"], c: c`
void isik(int hangi, int sure) {
  digitalWrite(KIRMIZI, LOW);
  digitalWrite(SARI, LOW);
  digitalWrite(YESIL, LOW);
  digitalWrite(hangi, HIGH);
  delay(sure);
}` }),
O("Asıl iş: loop'u kur.", "The real work: build loop.", ["void loop() {", "  isik(KIRMIZI, 5000);", "  isik(YESIL, 4000);", "  isik(SARI, 1000);", "}"], "Üç satır, bir trafik lambası. Fonksiyon olmasa on sekiz satır olurdu.", "Three lines, one traffic light. Without the function it would be eighteen."),
N("Bir tam tur kaç saniye sürer?", "How many seconds does one full cycle take?", 10, 0, ["saniye", "seconds"], "5 + 4 + 1 = 10.", "5 + 4 + 1 = 10."),
B("Bütün ışıklar yavaş yavaş hep birden yanıyor. Fonksiyonda hangi satırın işi eksik kalmış?", "All the lights end up on together. In this version, before which line should the others be turned off?", c`
void isik(int hangi, int sure) {
  digitalWrite(hangi, HIGH);
  delay(sure);
}`, 2, "Yeni ışığı yakmadan önce ötekileri söndürmek gerekir. Pin, sen değiştirene kadar son hâlini korur.", "Turn the others off before lighting the new one. A pin keeps its last state until you change it."),
Q("Yaya düğmesi eklemek istedin: basınca yeşil kısalsın. Ama program 4 saniye `delay`'de. Ne olur?", "You add a pedestrian button to shorten green. But the program sits in a 4-second `delay`. What happens?", [["Bekleme bitene kadar düğmeyi görmez", "It does not see the button until the wait ends"], ["Düğme delay'i keser", "The button cuts the delay"], ["Kart yeniden başlar", "The board restarts"], ["Işıklar karışır", "The lights get mixed up"]], "İşte `delay`'in sınırına geldin. Sıradaki ders tam bunu çözüyor.", "You have just met the limit of `delay`. The next lesson solves exactly this."),
Tune("Sarı ışık uyarı modunda: 300 ms yanık, 700 ms sönük. Ayarla.", "Yellow in warning mode: 300 ms on, 700 ms off. Set it.", "blink", p => p.on == 300 && p.off == 700 || [`Şu an ${p.on} ms yanık, ${p.off} ms sönük.`, `Now ${p.on} ms on, ${p.off} ms off.`], { on: 300, off: 700 }, "Bir tur 1 saniye, doluluk yüzde 30. Kısa yanış daha çok dikkat çeker.", "One cycle is 1 second at 30 percent duty. Short flashes draw more attention.")
], { games: "fsm0 rover1" });
LX("ikiis", ["İki iş birden: delay yetmiyor", "Two jobs at once: delay is not enough"],
["LED yanıp sönsün, düğme de anında çalışsın. Dene ve takıl.", "Blink an LED and react to a button at once. Try it and get stuck."],
["Program tek kişidir. `delay` ona “hiçbir şey yapma” der.", "The program is one person. `delay` tells it to do nothing."], [
I("Mutfaktasın. Makarna 10 dakika kaynayacak. Kronometreyi kurup tencerenin **başında donup kalırsan** salata hazırlanmaz, kapı çalsa duymazsın.\nAkıllı aşçı saate **ara sıra bakar**: “10 dakika oldu mu? Hayır. O zaman salatayı doğra.” Programa da bunu öğreteceğiz.", "You are in the kitchen. The pasta needs 10 minutes. If you **freeze in front of the pot** no salad gets made and you miss the doorbell.\nA smart cook **glances at the clock**: “10 minutes yet? No. Then chop the salad.” We will teach the program the same.", { h: ["Aşçı ve makarna", "The cook and the pasta"] }),
Walk("Bu program kötü. Düğmeye tam 3. adımda basıyorsun, bak ne oluyor.", "This program is bad. You press the button at step 3; watch what happens.", c`
void loop() {
  digitalWrite(LED, HIGH);
  delay(1000);
  digitalWrite(LED, LOW);
  delay(1000);
  if (digitalRead(DUGME) == LOW) {
    zil();
  }
}`, [
  ["2", ["LED yandı.", "The LED turns on."], { v: "ms=0", p: "LED=1 düğme|button=0" }],
  ["3", ["1 saniye boyunca bu satırdayız.", "We stay on this line for a second."], { v: "ms=200", p: "LED=1 düğme|button=0" }],
  ["3", ["**Düğmeye bastın.** Program hâlâ `delay` içinde, bakmıyor.", "**You press the button.** The program is inside `delay` and does not look."], { v: "ms=500", p: "LED=1 düğme|button=1" }],
  ["4-5", ["Düğmeyi bıraktın. LED söndü, bir saniye daha bekleniyor.", "You let go. The LED is off, another second of waiting."], { v: "ms=1000", p: "LED=0 düğme|button=0" }],
  ["6", ["2 saniye sonra nihayet düğmeye bakıldı. Ama artık basılı değil. **Zil çalmadı.**", "After 2 seconds it finally checks. But the button is no longer pressed. **No bell.**"], { v: "ms=2000", p: "LED=0 düğme|button=0" }]]),
Q("Düğmeye basış neden kaçtı?", "Why was the press missed?", [["Program o sırada `delay` içindeydi, pine bakmıyordu", "The program was inside `delay` and not looking at the pin"], ["Düğme bozuk", "The button is broken"], ["LED düğmeyi engelledi", "The LED blocked it"], ["Pin PWM vermiyor", "The pin has no PWM"]], "Düğme oradaydı, basıldı, bırakıldı. Bakan yoktu.", "The button was pressed and released. Nobody was looking."),
N("LED turu 2 saniye, düğme yalnız tur sonunda kontrol ediliyor. En kötü durumda kaç saniye basılı tutman gerekir?", "The LED cycle is 2 seconds and the button is checked once per cycle. In the worst case, how many seconds must you hold it?", 2, .01, ["saniye", "seconds"], "Kontrol az önce yapıldıysa bir sonrakine kadar 2 saniye. Kullanıcı için çok uzun.", "If it was just checked, the next check is 2 seconds away. Far too long for a user."),
I("Arduino'da duvar saati gibi bir fonksiyon var: **`millis()`**. Kart açıldığından beri kaç milisaniye geçtiğini söyler. Beklemez, yalnızca söyler.\nFikir şu: “son LED değişikliğinden beri 1000 ms geçti mi? Geçtiyse değiştir ve saati not al. Geçmediyse başka işe bak.”", "Arduino has something like a wall clock: **`millis()`**. It tells how many milliseconds have passed since power-up. It does not wait, it only tells.\nThe idea: “has it been 1000 ms since the last LED change? If so, change it and note the time. If not, look at something else.”", { h: ["Duvar saati: millis()", "The wall clock: millis()"] }),
P("Aşçıyı kodla eşle.", "Match the cook to the code.", [[["Saate bakmak", "Looking at the clock"], ["`millis()`", "`millis()`"]], [["Makarnayı koyduğun saati not almak", "Noting when the pasta went in"], ["`son = millis();`", "`son = millis();`"]], [["“10 dakika oldu mu?”", "“Is it 10 minutes yet?”"], ["`if (millis() - son >= sure)`", "`if (millis() - son >= sure)`"]], [["Tencerenin başında donmak", "Freezing at the pot"], ["`delay(sure);`", "`delay(sure);`"]]], "Üç satırlık bu kalıp, gömülü programcılığın en çok kullanılan kalıbıdır.", "This three-line pattern is the most used one in embedded programming."),
Walk("Aynı iş, bu sefer akıllı aşçıyla. Düğme yine 500. ms'de basılıyor.", "The same job with the smart cook. The button is pressed at 500 ms again.", c`
unsigned long son = 0;
void loop() {
  if (millis() - son >= 1000) {
    son = millis();
    ledDegistir();
  }
  if (digitalRead(DUGME) == LOW) {
    zil();
  }
}`, [
  ["3", ["Saat 200. 200 − 0 = 200, 1000'den az. LED'e dokunma, **hemen geç**.", "The clock says 200. 200 − 0 = 200, less than 1000. Leave the LED, **move on at once**."], { v: "millis=200 son=0", p: "LED=0 düğme|button=0" }],
  ["7", ["Düğmeye bak: basılı değil. loop başa döner. Bu tur birkaç mikrosaniye sürdü.", "Check the button: not pressed. loop restarts. That pass took a few microseconds."], { v: "millis=200 son=0", p: "LED=0 düğme|button=0" }],
  ["7-8", ["Saat 500, düğmeye basıldı. Program zaten durmadan bakıyor: **zil hemen çaldı.**", "The clock says 500 and the button is pressed. The program is always looking: **the bell rings at once.**"], { v: "millis=500 son=0", p: "LED=0 düğme|button=1 zil|bell=1" }],
  ["3-5", ["Saat 1000. 1000 − 0 = 1000, süre doldu. LED değişti, saat not alındı.", "The clock says 1000. 1000 − 0 = 1000, time is up. The LED changes and the time is noted."], { v: "millis=1000 son=1000", p: "LED=1 düğme|button=0" }],
  ["3", ["Saat 1001. 1001 − 1000 = 1. Daha var, geç.", "The clock says 1001. 1001 − 1000 = 1. Not yet, move on."], { v: "millis=1001 son=1000", p: "LED=1 düğme|button=0" }]]),
V("Bu durumda `delay` kullanmak sorun olur mu?", "Would `delay` be a problem here?", ["Sorun", "A problem"], ["Sorun değil", "Fine"], [[["Açılışta sensör ısınsın diye setup'ta 2 saniye beklemek", "Waiting 2 seconds in setup for a sensor to warm up"], false], [["Robot giderken mesafe ölçümleri arasında 1 saniye beklemek", "Waiting 1 second between distance readings while driving"], true], [["Yalnız LED yakıp söndüren süs lambası", "A decorative lamp that only blinks"], false], [["Kumanda dinleyen teknede 3 saniye beklemek", "Waiting 3 seconds on a boat that listens to a remote"], true]], "Başka işi olmayan program bekleyebilir. Hareket eden ya da birini dinleyen program bekleyemez.", "A program with nothing else to do may wait. One that moves or listens may not."),
Q("Robot 0,5 m/s gidiyor, kodda `delay(1000)` var. O sırada önüne duvar çıktı. Kör kaç metre gider?", "The robot moves at 0.5 m/s and the code has `delay(1000)`. A wall appears. How far does it drive blind?", [["0,5 metre", "0.5 metres"], ["Hiç", "None"], ["5 metre", "5 metres"], ["Durur", "It stops"]], "1 saniye × 0,5 m/s. delay sırasında robotun gözü kapalıdır.", "1 second × 0.5 m/s. During a delay the robot has its eyes shut.")
], { games: "rtos0" });

addPre("g-millis",
I("Bir önceki derste fikri gördün: beklemek yerine saate bakmak. Şimdi kalıbı eline alıyorsun. Üç parçası var:\n**not** (`son`), **süre** (500) ve **soru** (`millis() - son >= 500`). Her iş için ayrı bir not tutarsın; mutfakta her tencerenin kendi saati olması gibi.", "Last lesson gave the idea: look at the clock instead of waiting. Now you take the pattern in hand. It has three parts:\nthe **note** (`son`), the **duration** (500) and the **question** (`millis() - son >= 500`). Each job keeps its own note, as each pot has its own timer.", { h: ["Her tencerenin kendi saati", "A timer for every pot"] }));
addEnd("g-millis",
Tune("Kontrol işi 20 ms'de bir uyanıyor. Ekran işi uzayınca kontrol gecikiyor. Ekranın önceliği yüksekken **hiç gecikme kalmayana kadar** ekran işini kısalt.", "The control job wakes every 20 ms. A long display job delays it. With the display having priority, shorten the display job **until nothing is late**.", "gorev", (p, s, m) => !p.up ? ["Önce “Ekranın önceliği yüksek” kutusunu işaretle: loop'taki uzun iş böyle davranır.", "First tick “Display has the higher priority”: a long job in loop behaves like this."] : m.m(s).late ? [`Kontrol hâlâ ${m.m(s).late} kez gecikti. Ekran işini kısalt.`, `Control is still late ${m.m(s).late} times. Shorten the display job.`] : m.m(s).u > .95 ? ["Yük çok yüksek.", "The load is too high."] : true, { up: true, ce: 15, pc: 20, cc: 4 }, "Uzun iş, kısa periyotlu işin süresinden kısa olmalı. loop'ta da kural bu: hiçbir iş uzun sürmesin.", "The long job must be shorter than the gap of the frequent one. The same rule holds in loop: no job may take long."));

addPre("g-sensor",
I("Yarasa karanlıkta nasıl uçar? Bağırır ve **yankıyı** dinler. Yankı geç geldiyse duvar uzaktır.\nHC-SR04 sensörü aynı şeyi yapar: insan kulağının duymadığı bir ses gönderir ve yankı gelene kadar geçen süreyi ölçer. Sen süreyi mesafeye çevirirsin.", "How does a bat fly in the dark? It shouts and listens for the **echo**. A late echo means a distant wall.\nThe HC-SR04 does the same: it sends a sound humans cannot hear and measures the time until the echo. You turn that time into distance.", { h: ["Yarasa gibi ölçmek", "Measuring like a bat"], img: "u-proje" }),
Ds("Bu sensörün datasheet özeti. **En çok kaç metreyi** ölçebildiğini söyleyen satıra dokun.", "This sensor's datasheet summary. Tap the row that says **how far** it can measure.", "sr04", "r", "2 cm ile 4 m arası. Robotun önündeki 5 metrelik boşluğu bu sensörle göremezsin.", "From 2 cm to 4 m. You cannot see a gap 5 metres ahead with this sensor."));

addPre("g-motor",
Tour("Robotu hareket ettiren üç motor. Her birine dokun.", "Three motors that move robots. Tap each one.", [
  [["DC motor: tekerlek", "DC motor: a wheel"], ["Elektrik verince döner, kesince durur. Ters verince ters döner. Kaç tur attığını bilmez.", "Give it power and it spins, cut it and it stops. Reverse it and it turns backwards. It does not know how far it turned."]],
  [["Servo: kol", "Servo: an arm"], ["“90 dereceye git” dersin, gider ve orada durur. İçinde küçük bir beyin ve konum ölçer var.", "You say “go to 90 degrees”, it goes and stays. It has a small brain and a position sensor inside."]],
  [["Step motor: yazıcı", "Stepper: a printer"], ["Adım adım döner, 200 adım bir tur. Kaç adım verdiğini sayarsan nerede olduğunu bilirsin.", "Turns in steps, 200 to a revolution. Count the steps and you know where it is."]]]),
Q("Robotun tutucusunu 30 dereceye açıp orada tutmak istiyorsun. Hangi motor?", "You want the gripper to open to 30 degrees and stay there. Which motor?", [["Servo", "A servo"], ["DC motor", "A DC motor"], ["Fan motoru", "A fan motor"], ["Hiçbiri", "None"]], "Açı istiyorsan servo, sürekli dönüş istiyorsan DC motor.", "Need an angle: servo. Need continuous turning: DC motor."));

addPre("g-robot1",
I("Robotun ne yapacağını kod yazmadan önce sorularla bul: Şu an ne yapıyor? Bunu ne bitirir? Sonra ne yapar?\n“Gidiyorum. Engel görürsem bırakırım. Sonra geri giderim.” Üç durum, üç geçiş. Bunları kâğıda daireler ve oklar olarak çiz; kod o çizimin yazıya dökülmüş hâli olacak.", "Find what the robot does with questions before writing code: What is it doing now? What ends that? What comes next?\n“I am driving. An obstacle ends it. Then I back up.” Three states, three transitions. Draw them as circles and arrows; the code will be that drawing in words.", { h: ["Önce çiz, sonra yaz", "Draw first, then write"], circ: "x_tl" }));

addPre("g-altinda",
I("Şimdiye kadar `digitalWrite` dedin ve LED yandı. Peki o fonksiyonun içinde ne var? Birisi onu yazdı.\nBu derste kapağı kaldırıyoruz. Buradan sonraki bölümlerde Arduino'nun hazır fonksiyonları yerine çipin kendisiyle konuşacaksın. Zorlaşacak ama robotuna istediğini tam olarak yaptırmanın yolu bu.", "So far you said `digitalWrite` and the LED lit up. What is inside that function? Somebody wrote it.\nIn this lesson we lift the lid. In the units after this you talk to the chip itself instead of Arduino's ready functions. It gets harder, but it is how you make a robot do exactly what you want.", { h: ["Kapağı kaldır", "Lift the lid"] }));
}
