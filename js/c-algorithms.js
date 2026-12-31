// Gömülü algoritmalar
"use strict";
{
const t = track("al", "Algoritma", "Algorithms", "t-al");
unit(t, "Algoritma kurmak", "Building algorithms", "Problemi adımlara bölmek, dizilerle düşünmek", "Splitting problems into steps, thinking in arrays");
L(t, ["Problemden adıma", "From problem to steps"],
["Koda başlamadan önce sorulacak dört soru.", "Four questions to ask before coding."],
["Önce küçük bir örneği **elle** çöz. Elin ne yaptıysa algoritma odur.", "Solve a small example **by hand** first. What your hand did is the algorithm."], [
I("1. **Girdi** ne, hangi sınırlar içinde? 2. **Çıktı** ne? 3. Adım adım ilerlerken neyi **aklımda tutmam** gerekiyor (değişkenler)? 4. **Uç durum** ne: boş, tek eleman, hepsi eşit, taşma?", "1. What is the **input** and its limits? 2. What is the **output**? 3. What must I **remember** while stepping through (variables)? 4. What are the **edge cases**: empty, one element, all equal, overflow?"),
O("“ADC örneklerinde eşiği en uzun kaç örnek boyunca aştı?” Çözümü sırala.", "“Longest run of samples above a threshold?” Order the solution.", ["int en = 0, simdi = 0;", "for (int i = 0; i < n; i++) {", "    if (a[i] > esik) simdi++;", "    else simdi = 0;", "    if (simdi > en) en = simdi;", "}", "return en;"], "Akılda tutulan iki şey var: şimdiki dizi ve en iyi dizi.", "Two things to remember: the current run and the best run."),
W("Eşik 5. Girdi 3 7 8 2 9 9 9 1. Yukarıdaki kod ne döndürür?", "Threshold 5. Input 3 7 8 2 9 9 9 1. What does the code above return?", "3", "7 8 → 2, 9 9 9 → 3.", "7 8 → 2, 9 9 9 → 3."),
Q("Bu problemde uç durum denemesi olarak hangisi en öğreticidir?", "Which edge case teaches most for this problem?", [["En uzun dizinin tam sonda bitmesi", "The longest run ending at the last element"], ["1000 rastgele sayı", "1000 random numbers"], ["Aynı örneği iki kez denemek", "The same example twice"], ["Eşiği 6 yapmak", "Setting the threshold to 6"]], "“En iyi”yi yalnız `else` içinde güncelleyen kod tam bu durumda yanlış çıkar.", "Code that updates the best only inside `else` fails exactly here."),
B("Bu sürüm sondaki diziyi kaçırıyor. Sorunun kaynağı satır?", "This version misses a run at the end. Which line is the cause?", c`
for (int i = 0; i < n; i++) {
    if (a[i] > esik) simdi++;
    else {
        if (simdi > en) en = simdi;
        simdi = 0;
    }
}
return en;`, 4, "Güncelleme yalnız dizi bozulunca yapılıyor. Döngüden sonra bir kez daha karşılaştır ya da her turda güncelle.", "The update runs only when a run breaks. Compare again after the loop or update every round.") ]);
L(t, ["Dizide gezinmek", "Walking an array"],
["En büyük, en küçük, ortalama ve iki işaretçi.", "Maximum, minimum, mean and two pointers."],
["Başlangıç değerini 0 seçmek, negatif sayılarda yanlıştır.", "Starting the maximum at 0 is wrong for negative data."], [
B("Sıcaklıklar −12, −5, −8 iken en büyük 0 çıkıyor. Hangi satır?", "For −12, −5, −8 the maximum comes out 0. Which line?", c`
int en_buyuk(const int *a, int n) {
    int m = 0;
    for (int i = 0; i < n; i++)
        if (a[i] > m) m = a[i];
    return m;
}`, 2, "`m = a[0]` ile başla (n > 0 olduğunu denetleyerek).", "Start with `m = a[0]` (after checking n > 0)."),
F("Diziyi yerinde ters çevir.", "Reverse an array in place.", c`
int i = 0, j = ‹n - 1›;
while (i ‹<› j) {
    int t = a[i];
    a[i‹++›] = a[j];
    a[j‹--›] = t;
}`, ["n", "<=", ">"], "İki işaretçi ortada buluşur: n/2 takas, ek bellek yok.", "Two pointers meet in the middle: n/2 swaps, no extra memory."),
W("Ekrana ne basar?", "What does it print?", "1 3 4", "Yazma indeksi k, okuma indeksi i'nin gerisinden gelir. Sıfırları yerinde ayıklama kalıbı.", "Write index k trails read index i: the in-place filtering pattern.", { run: 1, c: c`
int a[] = {1, 0, 3, 0, 4}, k = 0;
for (int i = 0; i < 5; i++)
    if (a[i]) a[k++] = a[i];
printf("%d %d %d", a[0], a[1], a[2]);` }),
Q("1000 adet uint16_t ADC örneğinin toplamı hangi türe sığar?", "Which type fits the sum of 1000 10-bit ADC samples?", ["uint32_t", "uint16_t", "uint8_t", "int8_t"], "1000 · 1023 = 1.023.000 > 65535.", "1000 · 1023 = 1,023,000 > 65535."),
N("Sıralı dizide iki sayının toplamı 10: {1, 3, 4, 6, 9}. İki uçtan başlayan yöntem kaçıncı karşılaştırmada bulur?", "Find two numbers summing to 10 in sorted {1, 3, 4, 6, 9}, starting from both ends. On which comparison?", 1, 0, "", "1 + 9 = 10, ilk denemede. Büyükse sağı, küçükse solu kaydırırsın: O(n).", "1 + 9 = 10 at once. If too big move the right end, if too small the left: O(n)."),
Q("Bir diziyi içteki döngüyle her elemanı her elemanla karşılaştırarak taradın. n 10 katına çıkarsa süre?", "You compare every element with every other. n grows 10x. Time grows", [["~100 kat", "~100x"], ["~10 kat", "~10x"], ["~2 kat", "~2x"], ["Değişmez", "Not at all"]], "O(n²). 1 ms süren iş 100 ms olur ve kontrol döngüsünü kaçırır.", "O(n²). A 1 ms job becomes 100 ms and misses the control loop.") ]);
L(t, ["Hareketli ortalama", "Moving average"],
["Gürültüyü az RAM ve az işlemle azaltmak.", "Reducing noise with little RAM and few operations."],
["Pencere büyüdükçe gecikme büyür.", "A larger window means more lag."], [
I("Medyan ile ortalamayı karşılaştır; tek örneklik sıçramalara bak.", "Compare median and average; watch the single-sample spikes.", { sim: "filt" }),
F("Her örnekte tüm pencereyi toplamadan, O(1) hareketli ortalama.", "An O(1) moving average without re-summing.", c`
#define N 8
static uint16_t b[N];
static uint32_t top;
static uint8_t  i;
uint16_t ort(uint16_t x) {
    top ‹-=› b[i];
    b[i] = ‹x›;
    top ‹+=› x;
    i = (i + 1) & ‹(N - 1)›;
    return top ‹>>› 3;
}`, ["<<", "=", "N", "top"], "En eskiyi çıkar, yeniyi ekle. N = 8 olduğundan bölme yerine 3 kaydırma.", "Subtract the oldest, add the new. With N = 8 a shift by 3 replaces division."),
W("Yukarıdaki filtre sıfırdan başlıyor. Üst üste 80, 80, 80, 80 verildi. Dördüncü dönüş?", "The filter above starts from zero and gets 80 four times. Fourth return value?", "40", "Toplam 320, /8 = 40. Tampon dolana dek değer düşük çıkar; ilk örnekte tamponu doldurmak çözümdür.", "Sum 320, /8 = 40. It reads low until full; pre-filling with the first sample fixes it."),
N("100 Hz örnekleme, 16'lık pencere. Yaklaşık gecikme kaç ms? ((N−1)/2 örnek)", "100 Hz sampling, window 16. Approximate lag in ms? ((N−1)/2 samples)", 75, .1, "ms", "7,5 örnek · 10 ms = 75 ms.", "7.5 samples · 10 ms = 75 ms."),
Q("Ultrasonik sensör ara sıra 400 cm sıçraması veriyor. En uygun ilk filtre?", "An ultrasonic sensor sometimes jumps to 400 cm. Best first filter?", [["3 ya da 5'lik medyan", "A median of 3 or 5"], ["32'lik ortalama", "An average of 32"], ["Daha sık ölçmek", "Sampling faster"], ["Hiçbiri", "None"]], "Ortalama, sıçramayı yayar; medyan atar.", "An average spreads the spike; a median drops it.") ]);
L(t, ["Buton debounce", "Button debounce"],
["Bir basışı bir kez saymak.", "Counting one press once."],
["`_delay_ms(50)` ile debounce, bütün sistemi 50 ms durdurur.", "Debouncing with `_delay_ms(50)` stops the whole system for 50 ms."], [
I("Butona bas, sonra kararlılık süresini 0 yap.", "Press the button, then set the stable time to 0.", { sim: "deb" }),
O("Bloklamayan debounce'u kur (her 1 ms çağrılır).", "Build a non-blocking debounce (called every 1 ms).", ["bool ham = oku();", "if (ham != kararli) {", "    if (++sayac >= 5) {", "        kararli = ham; sayac = 0;", "        if (kararli) olay_basildi();", "    }", "} else sayac = 0;"], "Değişim 5 ms boyunca sürerse kabul edilir; arada eski hale dönerse sayaç sıfırlanır.", "A change counts only if it lasts 5 ms; bouncing back resets the counter."),
W("Yukarıdaki kod, kararli = 0 iken sırayla 1 1 0 1 1 1 1 1 okuyor. Olay kaçıncı okumada çıkar?", "With stable = 0 the code above reads 1 1 0 1 1 1 1 1. On which read does the event fire?", "8", "0 gelince sayaç sıfırlanır; sonra art arda 5 tane 1: 4., 5., 6., 7., 8. okuma.", "The 0 resets the counter; then five 1s in a row: reads 4 to 8."),
Q("Neden buton için pin değişim kesmesi tek başına yetmez?", "Why isn't a pin-change interrupt alone enough for a button?", [["Sıçrama yüzünden bir basışta onlarca kesme gelir", "Bouncing causes dozens of interrupts per press"], ["Kesme butonla çalışmaz", "Interrupts do not work with buttons"], ["Buton çok yavaştır", "Buttons are too slow"], ["Pull-up kesmeyi engeller", "The pull-up blocks interrupts"]], "Kesme uyandırsın, kararı timer versin.", "Let the interrupt wake you and the timer decide."),
Q("Kısa basış / uzun basış ayrımı için en doğal yapı?", "The natural structure for short versus long press?", [["Durum makinesi: BEKLE → BASILI → UZUN", "A state machine: IDLE → PRESSED → LONG"], ["İç içe while döngüleri", "Nested while loops"], ["Daha uzun delay", "A longer delay"], ["Özyineleme", "Recursion"]], "Bir sonraki ünitenin konusu.", "That is the next unit.") ]);

unit(t, "Akış ve durum", "Streams and state", "Durum makinesi, ayrıştırma, CRC, sıralama", "State machines, parsing, CRC, sorting");
L(t, ["Durum makinesi", "State machines"],
["Beklemeden, birden çok işi aynı anda yürütmek.", "Running several jobs at once without waiting."],
["Her durum için sor: buradan ne ile çıkılır, hiç gelmezse ne olur?", "For each state ask: what leaves it, and what if that never comes?"], [
I("Bir paketi bayt bayt çözen makineyi adımla.", "Step the machine that parses a packet byte by byte.", { sim: "fsm" }),
O("Bloklamayan trafik lambasını kur.", "Build a non-blocking traffic light.", ["switch (durum) {", "case KIRMIZI:", "    if (millis() - t0 >= 5000) {", "        durum = YESIL;", "        t0 = millis();", "    }", "    break;"], "Bekleme yok: her çağrı hemen döner, ana döngü başka işlere de bakar.", "No waiting: each call returns at once and the main loop does other work."),
B("Kapı motoru limit anahtarı bozulunca yanıyor. Hangi durumda çıkış eksik?", "The gate motor burns when the limit switch fails. Which line's state lacks an exit?", c`
switch (d) {
case ACILIYOR:
    motor(ILERI);
    if (limit_ust()) d = ACIK;
    break;
case ACIK:
    motor(DUR);
    if (millis() - t0 > 10000) d = KAPANIYOR;
    break;
}`, 4, "Tek çıkış limit anahtarı. Zaman aşımı ve hata durumu ekle: `else if (millis() - t0 > 8000) d = HATA;`", "The only exit is the limit switch. Add a timeout into a fault state: `else if (millis() - t0 > 8000) d = HATA;`"),
N("Durumlar: BEKLE, BASILI, UZUN. Olaylar: bas, bırak, süre. Geçiş tablosunda kaç hücre var?", "States: IDLE, PRESSED, LONG. Events: press, release, timeout. How many cells in the transition table?", 9, 0, "", "3 · 3 = 9. Her hücreyi doldurmak, unutulan durumu buldurur.", "3 · 3 = 9. Filling every cell exposes the forgotten case."),
Q("`switch` yerine tablo tabanlı durum makinesi ne zaman daha iyi?", "When is a table-driven state machine better than a `switch`?", [["Durum/olay çok ve geçişler düzenli olduğunda", "With many states/events and regular transitions"], ["Her zaman", "Always"], ["Yalnız C++'ta", "Only in C++"], ["Tek durum varken", "With one state"]], "Tablo flash'ta const durur ve tek bakışta gözden geçirilir.", "The table sits const in flash and can be reviewed at a glance.") ]);
L(t, ["Metin ayrıştırma: NMEA", "Parsing text: NMEA"],
["GPS cümlesinden sayı çıkarmak.", "Extracting numbers from a GPS sentence."],
["Boş alan olabilir: `,,`. `strtok` boş alanı atlar!", "Fields may be empty: `,,`. `strtok` skips empty fields!"], [
Q("`$GPGGA,123519,4807.038,N,...` içinde 4807.038 kaç derece?", "In `$GPGGA,123519,4807.038,N,...` how many degrees is 4807.038?", ["48° + 7.038'/60 = 48.1173°", "48.07038°", "4807.038°", "480.7038°"], "Biçim ddmm.mmm. Bunu atlamak konumu ~5 km kaydırır.", "The format is ddmm.mmm. Missing this shifts the position by about 5 km."),
O("NMEA sağlamasını hesapla ($ ile * arasının XOR'u).", "Compute the NMEA checksum (XOR between $ and *).", ["uint8_t x = 0;", "if (*s == '$') s++;", "while (*s && *s != '*')", "    x ^= *s++;", "return x;"], "`*s &&` denetimi olmazsa * bulunmayan bozuk cümlede bellek dışına yürürsün.", "Without `*s &&` a corrupt sentence lacking * walks out of memory."),
W("Ekrana ne basar?", "What does it print?", "a|c", "strtok art arda gelen ayraçları tek sayar; boş alan kaybolur ve sonraki alanlar kayar.", "strtok merges adjacent separators, so the empty field vanishes and later fields shift.", { run: 1, c: c`
char s[] = "a,,c";
char *p = strtok(s, ",");
char *q = strtok(NULL, ",");
printf("%s|%s", p, q);` }),
F("Metni elle tam sayıya çevir.", "Convert text to an integer by hand.", c`
int v = 0;
while (*s >= '0' && *s <= ‹'9'›) {
    v = v ‹*› 10 + (*s ‹-› ‹'0'›);
    s++;
}`, ["+", "'10'", "0", "/"], "'7' − '0' = 7. Taşma denetimini de unutma.", "'7' − '0' = 7. Remember to check overflow."),
Q("Satır tamponun 82 bayt. '\\n' hiç gelmezse?", "Your line buffer is 82 bytes. What if '\\n' never comes?", [["Sınırda durup satırı at, yeni $ bekle", "Stop at the limit, drop the line, wait for a new $"], ["Tampon kendiliğinden büyür", "The buffer grows by itself"], ["Hiç olmaz", "It cannot happen"], ["Başa sarıp devam et", "Wrap and carry on"]], "Baud yanlışsa '\\n' gerçekten hiç gelmeyebilir.", "With the wrong baud '\\n' may truly never arrive.") ]);
L(t, ["Sağlama ve CRC", "Checksums and CRC"],
["XOR'dan CRC'ye, tablodan hıza.", "From XOR to CRC, and speed through tables."],
["CRC'nin adı yetmez: polinom, başlangıç, yansıtma ve bayt sırası birlikte tanımlar.", "The CRC width is not enough: polynomial, init, reflection and byte order define it."], [
W("0x12, 0x34, 0x56 baytlarının XOR'u hex kaç?", "XOR of 0x12, 0x34, 0x56 in hex?", ["0x70", "70"], "0x12 ^ 0x34 = 0x26; ^ 0x56 = 0x70.", "0x12 ^ 0x34 = 0x26; ^ 0x56 = 0x70."),
W("Ekrana ne basar? (CRC-8, polinom 0x07)", "What does it print? (CRC-8, polynomial 0x07)", ["0x07", "7", "07", "0x7"], "0x01 yedi kaydırmada en üst bite gelir, sekizincide taşar ve 0x07 kalır.", "0x01 reaches the top bit after seven shifts, overflows on the eighth, leaving 0x07.", { run: 1, c: c`
uint8_t crc = 0;
crc ^= 0x01;
for (int i = 0; i < 8; i++)
    crc = (crc & 0x80) ? (crc << 1) ^ 0x07 : crc << 1;
printf("0x%02X", crc);` }),
Q("Tablolu CRC neyi neyle takas eder?", "What does table-driven CRC trade?", [["Flash (256–512 bayt) karşılığında ~8 kat az iş", "Flash (256–512 bytes) for ~8x less work"], ["Doğruluk karşılığında hız", "Accuracy for speed"], ["RAM karşılığında güvenlik", "RAM for safety"], ["Hiçbir şeyi", "Nothing"]], "STM32'de donanım CRC birimi de var; polinomu uyuyor mu bak.", "STM32 also has a CRC unit; check whether its polynomial matches."),
Q("Kendi CRC'n ile karşı tarafınki tutmuyor. En hızlı teşhis?", "Your CRC and theirs disagree. Fastest diagnosis?", [["“123456789” metnini iki tarafta hesaplayıp bilinen değerle karşılaştır", "Compute “123456789” on both and compare with the known check value"], ["Kabloyu değiştir", "Swap the cable"], ["CRC'yi kaldır", "Remove the CRC"], ["Baud'u düşür", "Lower the baud"]], "CRC-16/MODBUS için denetim değeri 0x4B37'dir.", "For CRC-16/MODBUS the check value is 0x4B37."),
B("CRC her zaman hatalı çıkıyor. Hangi satır? (çerçeve: veri + CRC düşük + CRC yüksek)", "The CRC never matches. Which line? (frame: data + CRC low + CRC high)", c`
uint16_t h = crc16(buf, n - 2);
uint16_t g = (buf[n - 2] << 8) | buf[n - 1];
return h == g;`, 2, "Düşük bayt önce geliyor: `buf[n-2] | (buf[n-1] << 8)`.", "The low byte comes first: `buf[n-2] | (buf[n-1] << 8)`.") ]);
L(t, ["Sıralama ve medyan", "Sorting and medians"],
["Küçük diziler için doğru sıralama.", "The right sort for small arrays."],
["Gömülüde n genelde küçüktür; basit ve öngörülebilir olan kazanır.", "Embedded n is usually small; simple and predictable wins."], [
O("Insertion sort'u kur.", "Build insertion sort.", ["for (int i = 1; i < n; i++) {", "    int x = a[i], j = i - 1;", "    while (j >= 0 && a[j] > x) {", "        a[j + 1] = a[j];", "        j--;", "    }", "    a[j + 1] = x;", "}"], "Elindeki kartları dizmek gibi. Neredeyse sıralı veride O(n).", "Like sorting cards in your hand. O(n) on nearly sorted data."),
W("{5, 2, 9, 1} dizisinde dış döngü i = 1 ve i = 2 bitti. Dizi nedir? (boşluklu)", "For {5, 2, 9, 1}, after the outer loop's i = 1 and i = 2, what is the array? (spaces)", "2 5 9 1", "i=1: 2 5 9 1. i=2: 9 yerinde.", "i=1: 2 5 9 1. i=2: 9 stays."),
Q("`while` koşulunda `a[j] > x && j >= 0` yazsan?", "What if the `while` condition were `a[j] > x && j >= 0`?", [["j = −1 iken a[−1] okunur: tanımsız davranış", "a[−1] is read when j = −1: undefined behaviour"], ["Aynı şey", "It is the same"], ["Ters sıralar", "It sorts in reverse"], ["Derlenmez", "It does not compile"]], "Kısa devre değerlendirmesi soldan sağadır; önce sınır, sonra erişim.", "Short-circuit evaluation goes left to right: bound first, access second."),
W("Ekrana ne basar? (3'lü medyan)", "What does it print? (median of 3)", "7", "En büyüğü ve en küçüğü atar: diziyi sıralamadan medyan.", "Discards the largest and smallest: a median without sorting.", { run: 1, c: c`
#define MIN(a,b) ((a)<(b)?(a):(b))
#define MAX(a,b) ((a)>(b)?(a):(b))
int a = 9, b = 3, c = 7;
printf("%d", MAX(MIN(a,b), MIN(MAX(a,b), c)));` }),
Q("ISR'da 5 elemanlı medyan mı, quicksort'lu 200 elemanlı medyan mı?", "In an ISR: a 5-element median, or a 200-element median with quicksort?", [["5'li: süresi küçük ve sabit", "5 elements: short and bounded"], ["200'lü: daha doğru", "200: more accurate"], ["İkisi de uygundur", "Either"], ["Quicksort özyinelemesiz olduğundan 200'lü", "200, since quicksort is not recursive"]], "Quicksort'un en kötü durumu O(n²)'dir ve özyineleme stack yer.", "Quicksort's worst case is O(n²) and recursion eats stack.") ]);

unit(t, "Çipte verimli kod", "Efficient code on the chip", "Tablo, bit, zamanlayıcı, sabit nokta", "Tables, bits, schedulers, fixed point");
L(t, ["Tablo ve ikili arama", "Tables and binary search"],
["NTC gibi eğri sensörleri hızla sıcaklığa çevirmek.", "Turning curved sensors like NTCs into temperature fast."],
["Orta noktayı `(a+b)/2` ile bulmak küçük türlerde taşabilir.", "Computing the midpoint as `(a+b)/2` can overflow small types."], [
O("İkili aramayı kur.", "Build binary search.", ["int lo = 0, hi = n - 1;", "while (lo <= hi) {", "    int m = lo + (hi - lo) / 2;", "    if (a[m] == x) return m;", "    if (a[m] < x) lo = m + 1;", "    else hi = m - 1;", "}", "return -1;"], "Her adımda yarısı elenir.", "Each step discards half."),
N("256 elemanlı tabloda ikili arama en çok kaç karşılaştırma turu yapar?", "At most how many rounds does binary search need for 256 entries?", 9, 0, "", "⌊log₂256⌋ + 1 = 9. Doğrusal arama 256.", "⌊log₂256⌋ + 1 = 9. Linear search: 256."),
N("NTC tablosu: ADC 400 → 30 °C, ADC 500 → 20 °C. ADC 430 için aradeğer kaç °C?", "NTC table: ADC 400 → 30 °C, ADC 500 → 20 °C. Interpolate for ADC 430 in °C.", 27, .01, "°C", "30 + (430−400)·(20−30)/(500−400) = 27.", "30 + (430−400)·(20−30)/(500−400) = 27."),
B("İkili arama bazen sonsuz döngüye giriyor. Hangi satır?", "This binary search sometimes loops forever. Which line?", c`
while (lo < hi) {
    int m = (lo + hi) / 2;
    if (a[m] < x) lo = m;
    else hi = m;
}`, 3, "lo = 3, hi = 4 iken m = 3 ve lo hiç değişmez. `lo = m + 1` olmalı.", "With lo = 3, hi = 4, m stays 3 and lo never moves. It must be `lo = m + 1`."),
Q("sin() çağrısı AVR'de ~100 µs, 10 kHz'te sinüs üretiyorsun. Çözüm?", "sin() takes ~100 µs on AVR and you generate a sine at 10 kHz updates. Solution?", [["256 elemanlı PROGMEM tablo", "A 256-entry PROGMEM table"], ["double kullanmak", "Use double"], ["ISR'da sin() çağırmak", "Call sin() in the ISR"], ["Kesmeleri kapatmak", "Disable interrupts"]], "Tablo okuma birkaç çevrimdir. Çeyrek dalga saklayıp simetriyle 64 elemana inebilirsin.", "A table read takes a few cycles. Store a quarter wave and use symmetry for 64 entries.") ]);
L(t, ["Bit algoritmaları", "Bit algorithms"],
["Bitlerle küme, sayaç ve ayrıştırma.", "Sets, counters and unpacking with bits."],
["Kaydırmayı işaretsiz türde yap.", "Shift unsigned types."], [
F("Bir baytın bitlerini ters çevir.", "Reverse the bits of a byte.", c`
uint8_t r = 0;
for (uint8_t i = 0; i < 8; i++) {
    r = (r ‹<<› 1) ‹|› (x & ‹1›);
    x ‹>>=› 1;
}`, ["<<=", "&", "8"], "Soldan doldur, sağdan boşalt. LSB-önce gönderen sensörlerde gerekir.", "Fill from the left, drain from the right. Needed for LSB-first sensors."),
W("Ekrana ne basar?", "What does it print?", "0xC1", "0x83 = 1000 0011 → 1100 0001 = 0xC1.", "0x83 = 1000 0011 → 1100 0001 = 0xC1.", { run: 1, c: c`
uint8_t x = 0x83, r = 0;
for (int i = 0; i < 8; i++) { r = (r << 1) | (x & 1); x >>= 1; }
printf("0x%02X", r);` }),
W("Bir dizide her sayı iki kez, biri tek kez geçiyor: 4 9 4 7 9. XOR'ları kaç?", "Every number appears twice except one: 4 9 4 7 9. What is the XOR of all?", "7", "x ^ x = 0. Ek bellek olmadan tek geçiş.", "x ^ x = 0. One pass, no extra memory."),
Q("12 bit işaretli sensör değeri `v`, uint16_t'nin alt 12 bitinde. int16_t'ye doğru çevirme?", "A signed 12-bit value sits in the low 12 bits of uint16_t `v`. Correct conversion to int16_t?", ["`(int16_t)(v << 4) >> 4`", "`(int16_t)v`", "`v & 0x0FFF`", "`(int8_t)v`"], "İşaret bitini en üste taşı, aritmetik kaydırmayla geri indir (gcc'de böyle davranır; standart bunu derleyiciye bırakır).", "Move the sign bit to the top, then shift back arithmetically (gcc does this; the standard leaves it to the compiler)."),
N("32 butonun durumunu tutmak için en az kaç bayt gerekir?", "Minimum bytes to store the state of 32 buttons?", 4, 0, "bayt", "Buton başına bir bit. `if (d & (1UL << i))` ile okunur.", "One bit each. Read with `if (d & (1UL << i))`.") ]);
L(t, ["İşbirlikçi zamanlayıcı", "Cooperative scheduler"],
["RTOS'suz çok iş: 20 satırlık zamanlayıcı.", "Multitasking without an RTOS in 20 lines."],
["Tek yavaş görev hepsini geciktirir.", "One slow task delays them all."], [
I("Her işin periyodu ve son çalışma zamanı vardır. Ana döngü sırayla bakar, vakti gelen çalışır.", "Every job has a period and a last-run time. The main loop checks each and runs those due.", { c: c`
typedef struct { void (*f)(void); uint16_t T; uint32_t son; } is_t;
static is_t isler[] = {
    { pid_adim,   10, 0 },
    { modbus_bak,  1, 0 },
    { led_kalp,  500, 0 },
};
while (1) {
    uint32_t t = millis();
    for (uint8_t i = 0; i < sizeof isler / sizeof *isler; i++)
        if (t - isler[i].son >= isler[i].T) {
            isler[i].son += isler[i].T;
            isler[i].f();
        }
}` }),
Q("`son = t` yerine neden `son += T` yazıldı?", "Why `son += T` instead of `son = t`?", [["Gecikme birikmesin, ortalama periyot tam kalsın", "So delays do not accumulate and the average period stays exact"], ["Daha hızlı olduğu için", "It is faster"], ["Taşmayı önlemek için", "To prevent overflow"], ["Fark yok", "No difference"]], "Bedeli: uzun takılma sonrası art arda yetişme çalışmaları olur.", "The price: a burst of catch-up runs after a long stall."),
N("İşler: 1 ms'de bir 0,2 ms; 10 ms'de bir 3 ms; 500 ms'de bir 1 ms. CPU yükü yüzde kaç? (bir ondalık)", "Jobs: 0.2 ms every 1 ms; 3 ms every 10 ms; 1 ms every 500 ms. CPU load in percent? (one decimal)", 50.2, .05, "%", "20 + 30 + 0,2.", "20 + 30 + 0.2."),
Q("Yük %50 ama 1 ms'lik Modbus işi bazen 3 ms geç kalıyor. Neden?", "Load is 50 % but the 1 ms Modbus job is sometimes 3 ms late. Why?", [["PID'in 3 ms'si kesilemiyor", "The 3 ms PID job cannot be preempted"], ["millis yanlış", "millis is wrong"], ["Yük aslında %150", "The load is really 150 %"], ["Tablo sırası her zaman yanlıştır", "The table order is always wrong"]], "İşi parçala, kesmeye taşı ya da RTOS'a geç.", "Split the job, move work to an interrupt or adopt an RTOS."),
B("LED işi bütün robotu titretiyor. Hangi satır?", "The LED job makes the whole robot stutter. Which line?", c`
void led_kalp(void) {
    LED_AC();
    _delay_ms(100);
    LED_KAPAT();
}`, 3, "İşbirlikçi sistemde bekleme olmaz. İki durumlu makine yap: her çağrıda durumu çevir.", "Never wait in a cooperative system. Make it a two-state machine that toggles per call.") ]);
L(t, ["Sabit nokta ve bütünleştirme", "Fixed point and integration"],
["Float'sız ondalık hesap ve her şeyi bir araya getirmek.", "Fractions without float, and putting it all together."],
["Önce çarp, sonra böl; ama taşmayı hesapla.", "Multiply first, divide later, but check for overflow."], [
I("**Q8.8**: 16 bitin üst 8'i tam, alt 8'i kesir. 1,5 → 1,5 · 256 = 384. Çarpınca sonuç 256 kat fazladır; 8 sağa kaydırılır.", "**Q8.8**: the top 8 of 16 bits are whole, the low 8 the fraction. 1.5 → 1.5 · 256 = 384. After multiplying, shift right by 8."),
N("2,25 sayısı Q8.8'de kaçtır?", "What is 2.25 in Q8.8?", 576, 0, "", "2,25 · 256 = 576.", "2.25 · 256 = 576."),
W("Ekrana ne basar?", "What does it print?", "3.75", "1,5 · 2,5 = 3,75. Ara çarpım 32 bit olmalı.", "1.5 · 2.5 = 3.75. The intermediate product must be 32-bit.", { run: 1, c: c`
int16_t a = 384, b = 640;              // 1.5 ve/and 2.5
int16_t r = ((int32_t)a * b) >> 8;
printf("%d.%02d", r >> 8, ((r & 255) * 100) >> 8);` }),
Q("PID'i ISR'da çalıştırıyorsun, AVR'de FPU yok. En sağlıklısı?", "Your PID runs in an ISR on an AVR without FPU. Healthiest choice?", [["Sabit nokta ya da ISR'da bayrak, hesap main'de", "Fixed point, or flag in the ISR and compute in main"], ["ISR'da double", "double in the ISR"], ["Periyodu rastgele yapmak", "A random period"], ["Hesabı atlamak", "Skipping the calculation"]], "AVR'de bir float çarpma ~100+ çevrimdir. Cortex-M4F'te ise donanım FPU ile 1 çevrimlik iştir.", "A float multiply on AVR costs 100+ cycles. On a Cortex-M4F the hardware FPU does it in one."),
O("Sensörden motora tam zinciri kur.", "Assemble the full chain from sensor to motor.", [["Timer ADC'yi sabit aralıkla tetikler", "A timer triggers the ADC at a fixed rate"], ["ISR örneği halka tampona koyar", "The ISR puts the sample in a ring buffer"], ["Medyan, sonra ortalama ile süz", "Filter: median, then average"], ["Tablodan fiziksel birime çevir", "Convert to physical units via a table"], ["PID hesapla, çıkışı sınırla", "Compute the PID and clamp the output"], ["PWM'i güncelle, watchdog'u besle", "Update PWM, feed the watchdog"]], "Bu uygulamada öğrendiğin parçaların hepsi bu zincirde.", "Every piece you learned here appears in this chain."),
B("Hız hesabı hep 0 çıkıyor. sayim = 12, dt_ms = 10. Hangi satır?", "Speed is always 0. count = 12, dt_ms = 10. Which line?", c`
int32_t sayim = enkoder_fark();
int32_t tur_s = sayim / 1320 * 1000 / dt_ms;
pid_guncelle(tur_s);`, 2, "12 / 1320 tam sayı bölmede 0'dır. Önce çarp: `sayim * 1000 / (1320 * dt_ms)`. O da burada 0,9'dan 0'a iner; bu yüzden birimi büyüt (mili-tur/s).", "12 / 1320 is 0 in integer division. Multiply first: `count * 1000 / (1320 * dt_ms)`. Even that truncates 0.9 to 0 here, so use a finer unit (milli-rev/s).") ]);
}
