// Algoritma: sonradan eklenen dersler / lessons added later
"use strict";
{
const t = TRACKS.find(x => x.id == "al");
unitBefore(t, "Algoritma kurmak", "Sıfırdan: kod gibi düşünmek", "From zero: thinking in code", "İzleme, koşul, döngü, hız, özyineleme", "Tracing, conditions, loops, speed, recursion");
LX("iz", ["Kodu elle izlemek", "Tracing code by hand"],
["Çalıştırmadan ne olacağını söyleyebilmek.", "Saying what happens without running it."],
["Aklından değil, tabloyla izle: her satırda değişkenlerin değerini yaz.", "Trace with a table, not in your head: write each variable at each line."], [
I("İzleme tablosu: her değişkene bir sütun, her adıma bir satır. Algoritmada zorlananların çoğu mantıkta değil, bir değişkenin o anki değerini unutmakta takılır. Bu alışkanlık hem mülakatta tahtada hem hata ararken işine yarar.", "A trace table: a column per variable, a row per step. Most people struggle not with logic but with forgetting a variable's current value. This habit pays off at the whiteboard and while debugging."),
T("a = 2, b = 5. Sırayla: a = a + b; b = a − b; a = a − b. Doldur.", "a = 2, b = 5. In order: a = a + b; b = a − b; a = a − b. Fill in.", [[["Adım", "Step"], "a", "b"], ["1", [_(7), ""], "5"], ["2", "7", [_(2), ""]], ["3", [_(5), ""], "2"]], "İki değişken üçüncü olmadan yer değiştirdi. Gerçekte geçici değişken kullan; taşma derdi olmaz.", "Two variables swapped without a third. In real code use a temporary; no overflow worries."),
W("Ekrana ne basar?", "What does it print?", "4", "n: 13 → 6 → 3 → 1 → 0. Dört adım: 13'ün ikili uzunluğu.", "n: 13 → 6 → 3 → 1 → 0. Four steps: the binary length of 13.", { c: c`
int n = 13, k = 0;
while (n > 0) { n = n / 2; k++; }
printf("%d", k);`, run: 1 }),
W("Ekrana ne basar?", "What does it print?", "3 1", "En büyük 9 (indeks 3), en küçük 1 (indeks 1).", "Largest 9 (index 3), smallest 1 (index 1).", { c: c`
int a[] = {4, 1, 7, 9, 3}, b = 0, k = 0;
for (int i = 1; i < 5; i++) {
  if (a[i] > a[b]) b = i;
  if (a[i] < a[k]) k = i;
}
printf("%d %d", b, k);`, run: 1 }),
Q("Uzun bir döngüyü elle izlerken en akıllıca kısayol?", "The smartest shortcut when tracing a long loop?", [["İlk iki ve son turu izleyip aradaki kuralı bulmak", "Trace the first two and last rounds and find the rule between"], ["Bütün turları yazmak", "Write every round"], ["Yalnız ilk turu izlemek", "Trace only the first round"], ["Tahmin etmek", "Guess"]], "Hatalar en çok ilk ve son turda saklanır.", "Bugs hide mostly in the first and last rounds.") ]);
LX("kosul", ["Koşulları doğru kurmak", "Getting conditions right"],
["Aralıklar, sıralama ve sınır değerleri.", "Ranges, ordering and boundary values."],
["Önce en dar koşul. Geniş olan üstte durursa alttakiler hiç çalışmaz.", "Narrowest condition first. A wide one on top hides the rest."], [
I("`if / else if` zincirinde **ilk doğru** olan çalışır, gerisi atlanır. Sınırı kâğıda sayı doğrusu olarak çiz: hangi uç dahil? `>=` ile `>` arasındaki fark tek değerdir ama hata tam orada çıkar.", "In an `if / else if` chain the **first true** branch runs and the rest are skipped. Draw the boundary on a number line: which end is included? `>=` and `>` differ by one value, and that is where bugs live."),
B("Pil 9,8 V'ken bile yalnız “düşük” uyarısı geliyor, motor kesilmiyor. Hangi satır suçlu?", "Even at 9.8 V only the “low” warning shows, the motor is not cut. Which line is to blame?", c`
if (v < 11.0) uyar();
else if (v < 10.0) motorKes();
else calis();`, 1, "9,8 zaten 11'den küçük, ilk dal kapıyor. Dar koşul (< 10) üstte olmalı.", "9.8 is already below 11, so the first branch catches it. The narrow test (< 10) must come first."),
W("Ekrana ne basar?", "What does it print?", "B", "85 ≥ 90 değil, ≥ 80 evet; zincir orada biter.", "85 is not ≥ 90 but ≥ 80; the chain ends there.", { c: c`
int n = 85; char h;
if (n >= 90) h = 'A';
else if (n >= 80) h = 'B';
else if (n >= 70) h = 'C';
else h = 'F';
printf("%c", h);`, run: 1 }),
Q("`!(a > 5 && b < 3)` neye eşittir?", "`!(a > 5 && b < 3)` equals?", [["`a <= 5 || b >= 3`", "`a <= 5 || b >= 3`"], ["`a <= 5 && b >= 3`", "`a <= 5 && b >= 3`"], ["`a < 5 || b > 3`", "`a < 5 || b > 3`"], ["`a > 5 || b < 3`", "`a > 5 || b < 3`"]], "De Morgan: “değil” içeri girince ve ↔ veya yer değiştirir, karşılaştırmalar tersine döner.", "De Morgan: pushing “not” inside swaps and/or and flips the comparisons."),
Q("`if (i < n && a[i] == x)` yazımında sıra neden önemli?", "Why does the order matter in `if (i < n && a[i] == x)`?", [["İlki yanlışsa ikincisi hiç çalışmaz, dizi dışı okunmaz", "If the first is false the second never runs, avoiding an out-of-range read"], ["Hız için", "For speed"], ["Derleyici ister", "The compiler requires it"], ["Fark etmez", "It does not"]], "Kısa devre değerlendirme: pointer'da `p && p->x` aynı kalıptır.", "Short-circuit evaluation: `p && p->x` is the same pattern.") ]);
LX("dongu", ["Döngüyü tasarlamak", "Designing a loop"],
["Her döngünün taşıdığı söz: değişmez.", "The promise every loop carries: the invariant."],
["Döngü yazmadan önce “i. turdan sonra ne doğru olacak?” diye bir cümle kur.", "Before writing, form a sentence: “after round i, what is true?”"], [
I("**Değişmez** (invariant): her turun sonunda doğru kalan cümle. Örnek: “`en`, ilk i elemanın en büyüğüdür.” Bu cümle başlangıcı (`en = a[0]`), güncellemeyi ve bitişi kendiliğinden söyler. Durma koşulunu da ondan çıkarırsın.", "**Invariant**: a sentence that stays true after every round. Example: “`mx` is the largest of the first i elements.” It dictates the start (`mx = a[0]`), the update and the end."),
O("Diziyi yerinde sıkıştır: sıfırları at, kalanları başa topla.", "Compact in place: drop zeros, gather the rest at the front.", ["int w = 0;", "for (int r = 0; r < n; r++) {", "  if (a[r] != 0)", "    a[w++] = a[r];", "}", "return w;"], "Değişmez: a[0..w) = ilk r elemanın sıfır olmayanları. w, r'yi hiç geçemez; bu yüzden güvenli.", "Invariant: a[0..w) holds the nonzeros of the first r. w never passes r, so it is safe."),
W("Yukarıdaki kod {0, 4, 0, 7, 1} için kaç döndürür?", "What does it return for {0, 4, 0, 7, 1}?", "3", "Kalan: 4 7 1.", "Left: 4 7 1."),
B("Bazen son eleman kontrol edilmiyor. Hangi satır?", "Sometimes the last element is not checked. Which line?", c`
bool sirali(const int *a, int n) {
  for (int i = 0; i < n - 2; i++)
    if (a[i] > a[i + 1]) return false;
  return true;
}`, 2, "Son çift (n−2, n−1). Koşul `i < n - 1` olmalı.", "The last pair is (n−2, n−1). The test must be `i < n - 1`."),
Q("`for (unsigned i = n - 1; i >= 0; i--)` neden bitmez?", "Why does `for (unsigned i = n - 1; i >= 0; i--)` never end?", [["İşaretsiz sayı hep ≥ 0'dır, 0'dan sonra en büyük değere döner", "Unsigned is always ≥ 0 and wraps to the maximum after 0"], ["n yanlış", "n is wrong"], ["i-- hatalı", "i-- is invalid"], ["Biter", "It ends"]], "Kalıp: `for (unsigned i = n; i-- > 0; )`.", "The idiom: `for (unsigned i = n; i-- > 0; )`.") ]);
LX("bigo", ["Ne kadar hızlı? Büyük O", "How fast? Big O"],
["Veri 10 katına çıkınca süre ne olur?", "What happens to time when data grows tenfold?"],
["O küçük n'de aldatır: 20 elemanda basit yöntem çoğu zaman daha hızlıdır.", "Big O misleads for small n: with 20 elements the simple way is often faster."], [
I("**O(1)** boydan bağımsız (dizi erişimi). **O(log n)** her adımda yarıya bölme (ikili arama). **O(n)** bir kez gezme. **O(n log n)** iyi sıralama. **O(n²)** iç içe iki döngü. Sabit katsayı yazılmaz, ama gömülüde onu da ölçersin.", "**O(1)** independent of size (array access). **O(log n)** halving each step (binary search). **O(n)** one pass. **O(n log n)** good sorting. **O(n²)** two nested loops. Constants are dropped, but on embedded you measure them too."),
P("Kodu karmaşıklığına eşle.", "Match code to complexity.", [[["Halka tampona bayt koymak", "Pushing to a ring buffer"], ["O(1)", "O(1)"]], [["Sıralı tabloda ikili arama", "Binary search in a table"], ["O(log n)", "O(log n)"]], [["Ortalama almak", "Computing a mean"], ["O(n)", "O(n)"]], [["Her çifti karşılaştırmak", "Comparing every pair"], ["O(n²)", "O(n²)"]]], "Halka tamponun ISR'da sevilmesinin nedeni O(1) olması.", "Being O(1) is why ISRs love ring buffers."),
N("O(n²) algoritma 1000 elemanda 20 ms. 5000 elemanda yaklaşık kaç ms?", "An O(n²) algorithm takes 20 ms for 1000 items. About how many ms for 5000?", 500, 0, "ms", "5² = 25 kat.", "5² = 25 times."),
Q("Lidar 360 nokta veriyor, her noktayı haritadaki 100 000 hücreyle karşılaştırıyorsun, 10 Hz. Yorum?", "Lidar gives 360 points, each compared with 100,000 map cells, at 10 Hz. Verdict?", [["Saniyede 360 milyon karşılaştırma: noktanın hücresini doğrudan indeksle", "360 million comparisons per second: index the cell directly"], ["Sorun yok", "Fine"], ["Lidarı yavaşlat", "Slow the lidar"], ["Haritayı büyüt", "Enlarge the map"]], "Hücre = (x − x0)/çözünürlük: O(n·m) işi O(n)'e indirir.", "Cell = (x − x0)/resolution: turns O(n·m) into O(n)."),
Q("Gerçek zamanlı sistemde neden **en kötü** durum konuşulur?", "Why discuss the **worst** case in real-time systems?", [["Tek geç kalan tur bile hatadır", "Even one late cycle is a failure"], ["Ortalama ölçülemez", "Averages cannot be measured"], ["Daha kolay hesaplanır", "It is easier"], ["Standart böyle", "Because of a standard"]], "Quicksort ortalamada hızlı, en kötüde O(n²): gömülüde bu yüzden dikkatle seçilir.", "Quicksort is fast on average but O(n²) worst case, so embedded picks it with care.") ]);
LX("rec", ["Özyineleme ve stack", "Recursion and the stack"],
["Kendini çağıran fonksiyon ve onun gömülüdeki bedeli.", "Functions that call themselves and their embedded cost."],
["Durma koşulu ilk satır olsun.", "Make the stop condition the first line."], [
I("Özyineleme: problemi aynı problemin küçüğüne indir. Her çağrı stack'te yeni bir kutu açar. Ağaç ve harita gezmede çok doğaldır; ama 2 KB RAM'li çipte derinlik belli değilse stack taşar. Çözüm: döngü + kendi **yığının**.", "Recursion reduces a problem to a smaller copy of itself. Each call opens a new box on the stack. It suits trees and maps, but on a 2 KB chip unknown depth overflows it. The fix: a loop with your own **stack**."),
W("Ekrana ne basar?", "What does it print?", "24", "4 · 3 · 2 · 1.", "4 · 3 · 2 · 1.", { cpp: 1, c: c`
int f(int n) { if (n <= 1) return 1; return n * f(n - 1); }
int main() { printf("%d", f(4)); }` }),
W("Ekrana ne basar?", "What does it print?", "1 2 3", "Yazdırma çağrıdan sonra: en derindeki önce basar.", "Printing comes after the call, so the deepest prints first.", { cpp: 1, c: c`
void g(int n) {
  if (n == 0) return;
  g(n - 1);
  printf(n == 1 ? "%d" : " %d", n);
}
int main() { g(3); }` }),
N("Her çağrı 32 bayt stack harcıyor, elinde 512 bayt var. En çok kaç iç içe çağrı?", "Each call uses 32 bytes and you have 512. How many nested calls at most?", 16, 0, "", "ISR'lar da aynı stack'i kullanır; gerçekte daha az.", "ISRs share the stack, so fewer in practice."),
B("Fibonacci n = 40'ta dakikalar sürüyor. Hangi satır?", "Fibonacci takes ages at n = 40. Which line?", c`
uint32_t fib(int n) {
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}`, 3, "Aynı değerler milyonlarca kez yeniden hesaplanıyor. İki değişkenli bir döngü 40 adımda bitirir. Buna dinamik programlamanın en küçük örneği denebilir.", "The same values are recomputed millions of times. A two-variable loop finishes in 40 steps: the smallest example of dynamic programming.") ]);

after(t, "al2");
LX("iki", ["İki işaretçi", "Two pointers"],
["İç içe döngüyü tek geçişe indirmek.", "Turning nested loops into one pass."],
["Hangi ucu oynatacağına karar veren gerekçeyi cümle olarak söyle.", "State in words why you move that end."], [
I("Sıralı dizide toplamı hedefe eşit iki sayı: soldan ve sağdan başla. Toplam küçükse sol ilerler (daha büyük sayı gerekir), büyükse sağ geri gelir. Her adım bir elemanı **sonsuza dek** eler, bu yüzden O(n).", "Find two numbers with a target sum in a sorted array: start at both ends. Sum too small: move left up. Too big: move right down. Each step rules out one element **forever**, hence O(n)."),
F("Tamamla.", "Complete it.", c`
int l = 0, r = n - 1;
while (l ‹<› r) {
  int t = a[l] + a[r];
  if (t == hedef) return true;
  if (t < hedef) ‹l++›;
  else ‹r--›;
}
return false;`, ["<=", "l--", "r++"], "`l <= r` olsaydı aynı elemanı iki kez kullanırdın.", "With `l <= r` you could use the same element twice."),
O("İki sıralı kaydı (GPS ve IMU) zamana göre tek listede birleştir.", "Merge two sorted logs (GPS and IMU) by time.", ["int i = 0, j = 0, k = 0;", "while (i < n && j < m)", "  c[k++] = a[i].t <= b[j].t ? a[i++] : b[j++];", "while (i < n) c[k++] = a[i++];", "while (j < m) c[k++] = b[j++];"], "Birleştirmeli sıralamanın (merge sort) kalbi. ROS'ta mesajları zamana göre eşlemek de budur.", "The heart of merge sort, and of time-synchronising ROS messages."),
W("Ekrana ne basar? (palindrom mu)", "What does it print? (is it a palindrome)", "1", "Uçlardan ortaya: k-k, a-a, y ortada.", "From the ends inward: k-k, a-a, y in the middle.", { c: c`
const char *s = "kayak";
int l = 0, r = 4, ok = 1;
while (l < r) if (s[l++] != s[r--]) ok = 0;
printf("%d", ok);`, run: 1 }),
Q("Sırasız dizide iki sayının toplamını O(n)'de bulmak için?", "For an unsorted array, how do you do two-sum in O(n)?", [["Görülenleri hash tabloda tut, `hedef − x` var mı bak", "Keep seen values in a hash table and look for `target − x`"], ["İki işaretçi doğrudan", "Two pointers directly"], ["İkili arama", "Binary search"], ["İmkânsız", "Impossible"]], "Bellek harcayıp zaman kazanırsın. Mülakatların en ünlü sorusu.", "You trade memory for time. The most famous interview question.") ]);
LX("pencere", ["Kayan pencere", "Sliding window"],
["Ardışık parçalarla ilgili soruların anahtarı.", "The key to questions about consecutive runs."],
["Pencereyi baştan toplama; gireni ekle, çıkanı düş.", "Do not re-add the window; add what enters, subtract what leaves."], [
I("Sabit pencere: son k elemanın toplamı. Değişken pencere: koşul bozulana dek sağı aç, bozulunca soldan kapat. Sağ ve sol yalnız ileri gider, bu yüzden toplam O(n).", "Fixed window: sum of the last k. Variable window: extend right until the condition breaks, then shrink from the left. Both ends only move forward, so O(n)."),
W("{2, 1, 5, 1, 3, 2}, k = 3. En büyük pencere toplamı?", "{2, 1, 5, 1, 3, 2}, k = 3. Largest window sum?", "9", "8, 7, 9, 6 → 9.", "8, 7, 9, 6 → 9."),
O("Toplamı sınırı aşmayan en uzun ardışık parça (değerler artı).", "Longest run with sum within a limit (positive values).", ["int l = 0, top = 0, en = 0;", "for (int r = 0; r < n; r++) {", "  top += a[r];", "  while (top > sinir) top -= a[l++];", "  if (r - l + 1 > en) en = r - l + 1;", "}"], "Örnek: art arda en çok kaç işi pil bütçesine sığdırırsın?", "Example: how many consecutive jobs fit the battery budget?"),
Q("Bu yöntem neden **eksi** değerlerde bozulur?", "Why does this break with **negative** values?", [["Soldan atmak toplamı artırabilir, küçültme mantığı çöker", "Removing from the left may increase the sum, so shrinking logic fails"], ["Eksi sayılar taşar", "Negatives overflow"], ["Bozulmaz", "It does not"], ["Döngü biter", "The loop ends"]], "O zaman önek toplamı + sıralı yapı gerekir.", "Then you need prefix sums plus an ordered structure."),
N("1 kHz veri, son 1 s'nin RMS'i isteniyor. Her örnekte baştan hesaplarsan saniyede kaç kare alma olur?", "1 kHz data, RMS of the last 1 s. Recomputing each sample costs how many squarings per second?", 1000000, 0, "", "1000 · 1000. Kayan pencereyle örnek başına bir ekleme, bir çıkarma.", "1000 · 1000. A sliding window needs one add and one subtract per sample.") ]);
LX("onek", ["Önek toplamı", "Prefix sums"],
["Bir kez hazırla, sonsuz soruya anında cevap ver.", "Prepare once, answer any range instantly."],
["P[0] = 0 koy; indeks hatalarının çoğu kaybolur.", "Set P[0] = 0 and most index errors vanish."], [
I("P[i] = ilk i elemanın toplamı. a[l..r) aralığının toplamı = P[r] − P[l]. Enkoder, akım ya da enerji kaydında “10. ile 25. saniye arasında ne harcandı?” sorusu tek çıkarmadır. İki boyutta da olur: haritada bir dikdörtgendeki dolu hücre sayısı.", "P[i] = sum of the first i elements. The sum of a[l..r) = P[r] − P[l]. In an energy log “how much between second 10 and 25?” is one subtraction. It works in 2D too: occupied cells in a map rectangle."),
T("a = {3, 1, 4, 1, 5}. P'yi doldur.", "a = {3, 1, 4, 1, 5}. Fill P.", [["P0", "P1", "P2", "P3", "P4", "P5"], ["0", "3", [_(4), ""], [_(8), ""], "9", [_(14), ""]]], "Her biri bir öncekine a[i] ekler.", "Each adds a[i] to the previous."),
N("Aynı tabloyla a[1..4) (1, 4, 1) toplamı?", "With that table, the sum of a[1..4) (1, 4, 1)?", 6, 0, "", "P[4] − P[1] = 9 − 3.", "P[4] − P[1] = 9 − 3."),
Q("Veri sürekli değişiyorsa önek toplamının derdi?", "What hurts if the data keeps changing?", [["Bir değişiklik sonraki bütün P'leri bozar: O(n)", "One change invalidates all later P: O(n)"], ["Bellek yetmez", "Not enough memory"], ["Çıkarma yavaşlar", "Subtraction slows"], ["Derdi yok", "Nothing"]], "Sık değişen veride Fenwick ağacı ikisini de O(log n) yapar.", "For changing data a Fenwick tree makes both O(log n)."),
W("P dizisi 0 5 5 9 9 20. Hangi eleman (0'dan sayarak) en büyük artışı verdi?", "P is 0 5 5 9 9 20. Which element (from 0) gave the largest increase?", "4", "a[4] = 20 − 9 = 11.", "a[4] = 20 − 9 = 11.") ]);
after(t, "al5");
LX("fsm2", ["Durum makinesi 2: tablo ve hiyerarşi", "State machines 2: tables and hierarchy"],
["On durumlu bir aracın kontrolünü yönetilebilir tutmak.", "Keeping a ten-state vehicle manageable."],
["Her durum–olay çiftinin cevabı olsun; “olmaz” diyorsan onu da yaz.", "Give every state–event pair an answer, even “ignore”."], [
I("Tabloda satır durum, sütun olay, hücre yeni durumdur. Boş hücre, düşünmediğin bir durumdur ve hatayı orada bulursun. **Hiyerarşi**: “acil durdurma” her durumda geçerliyse on yere yazma; üst durumda bir kez yaz. Her duruma **giriş** ve **çıkış** işi ver.", "Rows are states, columns events, cells the next state. An empty cell is a case you did not consider. **Hierarchy**: if “emergency stop” applies everywhere, write it once in a parent state. Give each state **entry** and **exit** actions."),
F("Tablolu makinenin kalbi.", "The heart of a table-driven machine.", c`
typedef enum { BEKLE, GIT, DUR, DN } durum_t;
static const durum_t T[‹DN›][OLAY_N] = { /* ... */ };
void olay(olay_t e) {
  durum_t y = T[‹d›][‹e›];
  if (y != d) { cikis(d); d = y; giris(d); }
}`, ["y", "OLAY_N"], "Giriş işi geçişte bir kez çalışır; motoru burada açar, çıkışta kaparsın.", "Entry runs once per transition; start the motor there and stop it on exit."),
Q("Motoru `cikis(GIT)` içinde kapatmanın yararı?", "Why stop the motor inside `exit(GO)`?", [["Durumdan hangi yolla çıkılırsa çıkılsın motor kapanır", "The motor stops whichever way you leave"], ["Kod hızlanır", "It is faster"], ["Tablo küçülür", "The table shrinks"], ["Yararı yok", "No benefit"]], "RAII'nin durum makinesindeki karşılığı.", "It is RAII for state machines."),
V("Araç modu için geçerli bir geçiş mi?", "Is this a valid mode transition?", ["Olmalı", "Allow"], ["Olmamalı", "Forbid"], [[["HAZIR → GÖREV (operatör onayı ile)", "READY → MISSION (operator approved)"], true], [["ACİL → GÖREV (kendiliğinden)", "EMERGENCY → MISSION (automatically)"], false], [["GÖREV → ACİL (her zaman)", "MISSION → EMERGENCY (always)"], true], [["HATA → HAZIR (hata sürerken)", "FAULT → READY (while still faulty)"], false]], "Acilden çıkış her zaman insan onayı ister.", "Leaving emergency always needs a human."),
N("6 durum, 5 olay. Her hücreyi bir kez sınayan test sayısı?", "6 states, 5 events. Tests to cover each cell once?", 30, 0, "", "Tablo, test listesini de kendiliğinden verir.", "The table hands you the test list as well.") ]);

unitBefore(t, "Çipte verimli kod", "Veri yapıları", "Data structures", "Yığın, kuyruk, liste, hash, öncelik kuyruğu, ağaç", "Stack, queue, list, hash, heap, tree");
LX("yigin", ["Yığın ve kuyruk", "Stacks and queues"],
["Son giren mi önce çıksın, ilk giren mi?", "Last in first out, or first in first out?"],
["Boşken almayı, doluyken koymayı mutlaka sına.", "Always test popping empty and pushing full."], [
I("**Yığın** (stack, LIFO): tabak yığını; geri alma, parantez eşleme, fonksiyon çağrıları. **Kuyruk** (FIFO): sıra; UART tamponu, mesajlar, BFS. İkisi de dizi üstünde O(1)'dir.", "**Stack** (LIFO): a pile of plates; undo, bracket matching, function calls. **Queue** (FIFO): a line; UART buffers, messages, BFS. Both are O(1) on an array."),
W("Yığına sırayla: koy 1, koy 2, al, koy 3, koy 4, al, al. Son alınan?", "Stack: push 1, push 2, pop, push 3, push 4, pop, pop. Last popped?", "3", "Alınanlar: 2, 4, 3.", "Popped: 2, 4, 3."),
O("Parantez dengesi: `{[()]}`.", "Bracket balance: `{[()]}`.", [["Açan işaret gelince yığına koy", "Push an opening bracket"], ["Kapatan gelince yığın boşsa hata", "On a closer, an empty stack is an error"], ["Tepedekini al, eşi değilse hata", "Pop; if it does not match, error"], ["Sonda yığın boşsa dengeli", "Balanced if empty at the end"]], "Derleyicinin “eksik }” uyarısı budur. Yorumlayıcı ve JSON ayrıştırıcı da aynı kalıp.", "This is your compiler's “missing }”. JSON parsers use the same pattern."),
Q("İki yığınla kuyruk nasıl yapılır?", "How do you build a queue from two stacks?", [["Birine koy; öteki boşalınca hepsini ters çevirerek aktar", "Push to one; when the other empties, pour everything over, reversing it"], ["Yapılamaz", "It cannot be done"], ["Her koymada sırala", "Sort on each push"], ["Yalnız ilkini kullan", "Use only the first"]], "Her eleman en çok iki kez taşınır: ortalama O(1).", "Each element moves at most twice: amortised O(1)."),
B("Yığın bazen bellek bozuyor. Hangi satır?", "This stack sometimes corrupts memory. Which line?", c`
#define N 8
static int s[N], ust = 0;
bool koy(int x) {
  if (ust > N) return false;
  s[ust++] = x;
  return true;
}`, 4, "ust = 8 iken s[8] yazılır. Koşul `ust >= N` olmalı.", "With ust = 8 it writes s[8]. The test must be `ust >= N`.") ]);
LX("liste", ["Bağlı liste ve sabit havuz", "Linked lists and fixed pools"],
["malloc olmadan dinamik yapı.", "Dynamic structure without malloc."],
["Silerken önce sonrakini sakla.", "When deleting, save the next pointer first."], [
I("Her düğüm bir sonrakinin adresini tutar. Ortadan silmek O(1), ama n. elemana gitmek O(n). Gömülüde düğümler **sabit havuzdan** alınır: boş düğümler de kendi aralarında bir liste oluşturur (free list). Böylece ayırma süresi hep aynıdır ve bellek parçalanmaz.", "Each node holds the next one's address. Deleting is O(1) but reaching the nth is O(n). On embedded, nodes come from a **fixed pool** whose free nodes form a list of their own (free list): constant-time allocation, no fragmentation."),
O("Listeyi ters çevir.", "Reverse a list.", ["node *on = NULL;", "while (p) {", "  node *s = p->next;", "  p->next = on;", "  on = p;", "  p = s;", "}", "return on;"], "Üç işaretçi: önceki, şimdiki, sonraki. Mülakat klasiği; önce üç düğümle çiz.", "Three pointers: previous, current, next. A classic: draw it with three nodes first."),
B("Listeyi boşaltırken çöküyor. Hangi satır?", "It crashes while freeing the list. Which line?", c`
while (p) {
  birak(p);
  p = p->next;
}`, 3, "Bırakılan düğümden okuyor. Önce `n = p->next`, sonra bırak.", "It reads a freed node. Save `n = p->next` first."),
Q("Listede döngü olup olmadığını ek bellek kullanmadan bulmak?", "Detect a cycle in a list without extra memory?", [["Biri tek, biri çift adım atan iki işaretçi", "Two pointers, one stepping once, one twice"], ["Sayıp 1000'de durmak", "Count and stop at 1000"], ["Sıralamak", "Sort it"], ["Olmaz", "Impossible"]], "Döngü varsa hızlı olan yavaşı arkadan yakalar.", "In a cycle the fast one laps the slow one."),
N("Havuzda 20 düğüm, her biri 12 bayt veri + 2 bayt pointer (AVR). Toplam bayt?", "A pool of 20 nodes, each 12 data bytes + a 2-byte pointer (AVR). Total bytes?", 280, 0, "", "Derlemede belli: linker sığmazsa sana söyler.", "Known at compile time: the linker tells you if it does not fit.") ]);
LX("hash", ["Hash tablosu", "Hash tables"],
["Aramayı tek adıma indirmek.", "Reducing search to one step."],
["Çakışma istisna değil, kuraldır. Ona göre yaz.", "Collisions are the rule, not the exception. Write for them."], [
I("Anahtarı bir sayıya çevir (hash), tablo boyuna göre kalan al, o göze koy. İki anahtar aynı göze düşerse **çakışma**: ya sıradaki boş göze bak (açık adresleme) ya göze liste as. Gömülüde sabit boy + açık adresleme tercih edilir.", "Turn the key into a number (hash), take it modulo the table size, use that slot. Two keys in one slot **collide**: probe the next free slot (open addressing) or hang a list. Embedded favours a fixed size with open addressing."),
T("Tablo boyu 7, hash = k % 7, çakışınca bir sağa. Sırayla 10, 17, 4, 24 konuyor. Göz numaraları?", "Table size 7, hash = k % 7, on collision move right. Insert 10, 17, 4, 24. Slots?", [["10", "17", "4", "24"], ["3", [_(4), ""], [_(5), ""], [_(6), ""]]], "17 % 7 = 3 dolu → 4. 4 % 7 = 4 dolu → 5. 24 % 7 = 3 → 4, 5, 6.", "17 % 7 = 3 taken → 4. 4 % 7 = 4 taken → 5. 24 % 7 = 3 → 4, 5, 6."),
Q("Boy 64 iken `hash % 64` yerine ne yazılır?", "For size 64, what replaces `hash % 64`?", [["`hash & 63`", "`hash & 63`"], ["`hash >> 64`", "`hash >> 64`"], ["`hash | 63`", "`hash | 63`"], ["`hash / 64`", "`hash / 64`"]], "Halka tampondaki numaranın aynısı.", "The same trick as in the ring buffer."),
Q("Açık adreslemede bir elemanı silip gözü “boş” yaparsan ne bozulur?", "With open addressing, what breaks if deletion marks the slot “empty”?", [["Arkasına kaymış elemanlar artık bulunamaz", "Elements shifted past it can no longer be found"], ["Hiçbir şey", "Nothing"], ["Tablo büyür", "The table grows"], ["Hash değişir", "The hash changes"]], "“Silinmiş” diye ayrı bir işaret (mezar taşı) gerekir.", "You need a separate “deleted” mark (a tombstone)."),
Q("Seri komut isimlerini (“led”, “motor”…) hızlı bulmak istiyorsun, 12 komut var. En mantıklısı?", "You want to look up serial command names (“led”, “motor”…), 12 of them. Most sensible?", [["Düz dizi + strcmp", "A plain array with strcmp"], ["Hash tablosu", "A hash table"], ["Kırmızı-siyah ağaç", "A red-black tree"], ["Veri tabanı", "A database"]], "12 elemanda basit olan kazanır. Doğru yapıyı seçmek, süslü olanı seçmek değildir.", "With 12 items simple wins. Choosing right is not choosing fancy.") ]);
LX("heap", ["Öncelik kuyruğu", "Priority queues"],
["Her an en acil olanı bulmak.", "Always finding the most urgent item."],
["Heap sıralı değildir; yalnız **tepesi** en küçüktür.", "A heap is not sorted; only its **top** is the smallest."], [
I("**İkili heap**, dizide saklanan bir ağaçtır: i'nin çocukları 2i+1 ve 2i+2, anne-babası (i−1)/2. Koyma ve alma O(log n), en küçüğe bakma O(1). Zamanlayıcılar, A*, Dijkstra ve “en yakın 5 engel” bunun üstünde durur.", "A **binary heap** is a tree stored in an array: children of i at 2i+1 and 2i+2, parent at (i−1)/2. Push and pop O(log n), peek O(1). Schedulers, A*, Dijkstra and “nearest 5 obstacles” sit on it."),
V("Geçerli min-heap mi?", "Is it a valid min-heap?", ["Geçerli", "Valid"], ["Geçersiz", "Invalid"], [["1 3 2 7 4", true], ["2 5 1 9 8", false], ["1 2 3 4 5", true], ["3 3 4 3 9", true]], "2 5 1: çocuk 1, anne 2'den küçük. Eşitlik sorun değil.", "2 5 1: child 1 is smaller than parent 2. Equality is fine."),
W("Min-heap {1, 3, 2, 7, 4}. 0 eklendi (sona) ve yukarı itildi. Yeni dizi? (boşluklu)", "Min-heap {1, 3, 2, 7, 4}. 0 is appended and sifted up. New array? (spaces)", "0 3 1 7 4 2", "indeks 5 → anne 2 (değer 2) ile değişir → anne 0 (değer 1) ile değişir.", "Index 5 swaps with parent 2 (value 2), then with parent 0 (value 1)."),
F("Yukarı itme.", "Sift up.", c`
void yukari(int *h, int i) {
  while (i > 0 && h[‹(i - 1) / 2›] ‹>› h[i]) {
    int p = (i - 1) / 2;
    int t = h[p]; h[p] = h[i]; h[i] = t;
    i = ‹p›;
  }
}`, ["2 * i + 1", "<", "i - 1"], "En çok ağacın boyu kadar döner: 1000 elemanda 10 adım.", "At most the tree's height: 10 steps for 1000 elements."),
Q("10 000 ölçümden en **büyük** 5'ini bulmak, RAM az. En iyisi?", "Find the **largest** 5 of 10,000 samples with little RAM. Best?", [["5'lik min-heap: yeni değer tepeden büyükse tepeyi değiştir", "A min-heap of 5: replace the top when a new value beats it"], ["Hepsini saklayıp sıralamak", "Store all and sort"], ["Max-heap'e hepsini koymak", "Push all to a max-heap"], ["Ortalama almak", "Average them"]], "Tepe, tutulanların en zayıfıdır: elemesi kolaydır. 5 sayıyla biter.", "The top is the weakest kept, easy to evict. Five numbers of memory.") ]);
LX("agac", ["Ağaçlar", "Trees"],
["Arama ağacı, gezinme ve robotik kullanımları.", "Search trees, traversal and robotics uses."],
["Dengesiz ağaç, bağlı listeye döner.", "An unbalanced tree degrades to a linked list."], [
I("**İkili arama ağacı**: solda küçükler, sağda büyükler. Dengeliyse arama O(log n). Ortadan gezinme (inorder) sıralı liste verir. Robotikte: **k-d tree** en yakın lidar noktasını, **octree** 3B haritayı, davranış ağacı kararları tutar; TF de bir ağaçtır.", "**Binary search tree**: smaller left, larger right. Balanced search is O(log n). Inorder traversal gives sorted output. In robotics: a **k-d tree** finds the nearest lidar point, an **octree** stores 3D maps, behaviour trees hold decisions, and TF is a tree."),
W("5, 3, 8, 1, 4 sırayla ağaca eklendi. Inorder gezinme? (boşluklu)", "Insert 5, 3, 8, 1, 4. Inorder traversal? (spaces)", "1 3 4 5 8", "Her zaman sıralı çıkar.", "It always comes out sorted."),
N("Dengeli ağaçta 1 milyon eleman. Arama en çok yaklaşık kaç adım?", "A balanced tree with 1 million items. Search takes at most about how many steps?", 20, 0, "", "2²⁰ ≈ 1 milyon.", "2²⁰ ≈ 1 million."),
Q("1, 2, 3, 4, 5 sırayla eklenirse ağacın boyu?", "Insert 1, 2, 3, 4, 5 in order. Tree height?", [["5: düz bir zincir olur", "5: it becomes a chain"], ["3", "3"], ["2", "2"], ["1", "1"]], "Sıralı veri dengesiz ağacın düşmanıdır; AVL ve kırmızı-siyah ağaç bunu düzeltir.", "Sorted input is the enemy; AVL and red-black trees rebalance."),
Q("TF ağacında bir çerçevenin neden yalnız **bir** anne-babası olabilir?", "Why may a TF frame have only **one** parent?", [["İki yol olsaydı iki farklı dönüşüm çıkabilirdi", "Two paths could give two different transforms"], ["Bellek için", "To save memory"], ["RViz izin vermez", "RViz forbids it"], ["Hız için", "For speed"]], "Ağaçta iki düğüm arasında tek yol vardır.", "In a tree there is exactly one path between two nodes.") ]);

unitBefore(t, "Çipte verimli kod", "Yol bulma", "Path finding", "BFS, Dijkstra, A*, dinamik programlama", "BFS, Dijkstra, A*, dynamic programming");
LX("bfs", ["BFS: dalga gibi yayılmak", "BFS: spreading like a wave"],
["Izgarada en az adımlı yol.", "The fewest-step path on a grid."],
["Hücreyi kuyruktan **çıkarken** değil, **koyarken** ziyaret edildi say.", "Mark a cell visited when you **push** it, not when you pop it."], [
I("Başlangıçtan suya taş atmış gibi yayıl: önce 1 adım uzaktakiler, sonra 2... Kuyruk (FIFO) bunu kendiliğinden sağlar. Hedefe ilk vardığında yol en kısadır. Geri dönmek için her hücrede “nereden geldim”i sakla.", "Spread like a ripple: cells 1 step away, then 2... A queue (FIFO) does it naturally. The first time you reach the goal the path is shortest. Store “where I came from” in each cell to walk back."),
O("Izgarada BFS.", "BFS on a grid.", ["koy(kuyruk, bas); gez[bas] = 1;", "while (!bos(kuyruk)) {", "  c = al(kuyruk);", "  if (c == hedef) break;", "  for (k : komsular(c))", "    if (!gez[k] && !duvar[k]) { gez[k] = 1; once[k] = c; koy(kuyruk, k); }", "}"], "`once` dizisini hedeften geriye izlersen yol çıkar.", "Follow `once` back from the goal to get the path."),
N("Boş ızgarada (0,0)'dan (3,4)'e, 4 yönlü hareket. En kısa yol kaç adım?", "Empty grid, (0,0) to (3,4), 4-way moves. Shortest path in steps?", 7, 0, "", "Manhattan uzaklığı: 3 + 4.", "Manhattan distance: 3 + 4."),
Q("Kuyruk yerine yığın kullanırsan ne olur?", "What if you use a stack instead of a queue?", [["DFS olur: yol bulur ama en kısa olduğu garanti değil", "It becomes DFS: finds a path, not necessarily the shortest"], ["Aynı sonuç", "Same result"], ["Hiç bitmez", "It never ends"], ["Daha kısa yol bulur", "It finds a shorter one"]], "Tek veri yapısı değişikliği bütün algoritmayı değiştirir.", "One data structure swap changes the algorithm."),
Q("Haritadaki ayrı odaları (bağlı boş bölgeleri) saymak için?", "To count separate rooms (connected free regions) on a map?", [["Gezilmemiş her boş hücreden yeni BFS başlat, kaç kez başladığını say", "Start a new BFS from each unvisited free cell and count the starts"], ["Hücreleri say", "Count cells"], ["Duvarları say", "Count walls"], ["Dijkstra", "Dijkstra"]], "Taşırma (flood fill). Kamera görüntüsünde lekeleri ayırmak da aynı iş.", "Flood fill. Separating blobs in an image is the same job.") ]);
LX("dijk", ["Dijkstra: yolların bedeli farklıysa", "Dijkstra: when steps cost differently"],
["Kısa değil **ucuz** yolu bulmak.", "Finding the **cheapest**, not the shortest, path."],
["Eksi maliyet varsa yanlış sonuç verir.", "Negative costs give wrong answers."], [
I("BFS her adımı 1 sayar. Gerçekte duvara yakın hücre pahalıdır, çamur yavaştır. Dijkstra kuyruk yerine **öncelik kuyruğu** kullanır: her seferinde toplam maliyeti en düşük hücreyi açar. Bir hücre açıldığında maliyeti kesinleşmiştir.", "BFS counts each step as 1. In reality cells near walls are costly and mud is slow. Dijkstra replaces the queue with a **priority queue**: always expand the lowest total cost. Once expanded, a cell's cost is final."),
T("A–B 4, A–C 1, C–B 2, B–D 5, C–D 8. A'dan en ucuz maliyetler?", "A–B 4, A–C 1, C–B 2, B–D 5, C–D 8. Cheapest costs from A?", [["C", "B", "D"], ["1", [_(3), ""], [_(8), ""]]], "B: A–C–B = 3 < 4. D: 3 + 5 = 8 < 1 + 8.", "B: A–C–B = 3 < 4. D: 3 + 5 = 8 < 1 + 8."),
O("Açılma sırası (yukarıdaki grafikte).", "Expansion order for that graph.", [["A (0)", "A (0)"], ["C (1)", "C (1)"], ["B (3)", "B (3)"], ["D (8)", "D (8)"]], "Hep en ucuz olan.", "Always the cheapest."),
F("Gevşetme (relax) adımı.", "The relax step.", c`
float y = g[c] ‹+› maliyet(c, k);
if (y ‹<› g[k]) {
  g[k] = ‹y›;
  once[k] = c;
  koy(pk, k, y);
}`, ["-", ">", "g[c]"], "Daha iyi yol bulduysan güncelle. Bütün en kısa yol algoritmalarının ortak cümlesi.", "If you found a better way, update. The shared sentence of all shortest-path algorithms."),
Q("Nav2 costmap'inde maliyet ne demektir?", "What does cost mean in the Nav2 costmap?", [["Duvara yakınlık cezası: planlayıcı ucuz yani güvenli yolu seçer", "A penalty for nearness to walls: cheap means safe"], ["Pil tüketimi", "Battery use"], ["Hücrenin yaşı", "The cell's age"], ["Lidar gücü", "Lidar power"]], "İnflation ayarı aslında maliyet haritasını çizmektir.", "Tuning inflation is painting the cost map.") ]);
LX("astar1", ["A* 1: hedefe doğru aramak", "A* 1: searching towards the goal"],
["Dijkstra'ya bir pusula takmak.", "Giving Dijkstra a compass."],
["Tahmin (h) gerçek maliyeti **aşmamalı**, yoksa en iyi yol kaçar.", "The estimate (h) must **not exceed** the true cost or the best path may be missed."], [
I("A*, her hücreye f = g + h verir. **g**: başlangıçtan buraya gerçek maliyet. **h**: buradan hedefe tahmin (kuş uçuşu). En küçük f açılır. h = 0 ise Dijkstra olur. Simülasyonda ağırlığı değiştirip kaç hücre açıldığını izle.", "A* scores each cell f = g + h. **g**: true cost from the start. **h**: estimate to the goal (straight line). Expand the smallest f. With h = 0 it is Dijkstra. Change the weight in the simulation and watch how many cells open.", { sim: "astar" }),
N("Hücre (2,1), hedef (5,5), g = 3. h Manhattan. f kaç?", "Cell (2,1), goal (5,5), g = 3. Manhattan h. f?", 10, 0, "", "h = 3 + 4 = 7.", "h = 3 + 4 = 7."),
P("Hareket biçimini uygun h'ye eşle.", "Match motion to the right h.", [[["4 yön", "4-way"], ["|dx| + |dy|", "|dx| + |dy|"]], [["8 yön, çapraz √2", "8-way, diagonal √2"], ["Oktil uzaklık", "Octile distance"]], [["Her açı", "Any angle"], ["√(dx² + dy²)", "√(dx² + dy²)"]]], "8 yönde Manhattan fazla tahmin eder ve en iyi yolu kaçırabilir.", "With 8-way moves Manhattan overestimates and may miss the best path."),
Q("Ağırlığı 1'den 2'ye çıkardın (f = g + 2h). Beklenen?", "You raise the weight from 1 to 2 (f = g + 2h). Expect?", [["Daha az hücre açılır, yol biraz uzun olabilir", "Fewer cells opened, path may be a bit longer"], ["Yol hep daha kısa", "Always a shorter path"], ["Hiç yol bulunmaz", "No path"], ["Fark yok", "No change"]], "Yol en çok 2 kat pahalı olur. Zaman darsa bilinçli takas.", "The path costs at most twice the optimum. A deliberate trade when time is short."),
V("h kabul edilebilir mi (gerçeği aşmıyor mu)?", "Is h admissible (never above the truth)?", ["Kabul", "Admissible"], ["Değil", "Not"], [["h = 0", true], [["Kuş uçuşu uzaklık", "Straight-line distance"], true], [["Manhattan × 3 (4 yön, adım 1)", "Manhattan × 3 (4-way, step 1)"], false], [["Engelleri yok sayan gerçek yol", "The true path ignoring obstacles"], true]], "Kural: engeli yok sayarak hesaplanan her uzaklık güvenlidir.", "Rule: any distance computed by ignoring obstacles is safe.") ]);
LX("astar2", ["A* 2: robotta çalıştırmak", "A* 2: running it on a robot"],
["Ders kitabından gerçek araca geçince çıkan sorunlar.", "What shows up when the textbook meets a vehicle."],
["Izgara yolu köşelidir; robot köşe dönemez. Yumuşatma gerekir.", "Grid paths have corners; robots cannot take them. Smooth the path."], [
I("Gerçekte eklenenler: robotun gövdesi kadar **şişirme**, çapraz geçişte iki köşe dolu mu denetimi, yolu **yumuşatma**, değişen dünyada **yeniden planlama** (D* Lite önceki sonucu kullanır). Çok boyutlu durumlarda (kol, sürü) ızgara patlar; **RRT** gibi rastgele örnekleme devreye girer.", "Real additions: **inflate** by the body, check both corners on diagonal moves, **smooth** the path, **replan** as the world changes (D* Lite reuses results). In many dimensions (arms, swarms) grids explode and random sampling such as **RRT** takes over."),
B("Robot iki çapraz engelin arasındaki sıfır genişlikli boşluktan geçmeye çalışıyor. Hangi satır eksik kontrol ediyor?", "The robot tries to squeeze between two diagonal obstacles. Which line checks too little?", c`
for (int i = 0; i < 8; i++) {
  int nx = x + DX[i], ny = y + DY[i];
  if (icerde(nx, ny) && !dolu(nx, ny))
    ekle(nx, ny);
}`, 3, "Çaprazda `dolu(x + DX, y)` ve `dolu(x, y + DY)` de boş olmalı.", "For diagonals `full(x + DX, y)` and `full(x, y + DY)` must also be free."),
N("0,05 m hücre, robot yarıçapı 0,23 m. Şişirme en az kaç hücre?", "0.05 m cells, robot radius 0.23 m. Inflate by at least how many cells?", 5, 0, "", "0,23 / 0,05 = 4,6 → yukarı yuvarla.", "0.23 / 0.05 = 4.6 → round up."),
O("Köşeli yolu sadeleştir (görüş hattı).", "Simplify a jagged path (line of sight).", [["İlk noktayı tut", "Keep the first point"], ["Ondan düz çizgiyle görülen en uzak noktayı bul", "Find the farthest point visible in a straight line"], ["Aradakileri at, o noktayı tut", "Drop those between, keep it"], ["Hedefe dek tekrarla", "Repeat to the goal"]], "“Görülen” = aradaki çizgi hiçbir dolu hücreden geçmiyor.", "“Visible” = the line crosses no occupied cell."),
N("200×200 harita, hücre başına g (float) + önceki (uint16) + durum (1 bayt). Kaç bayt?", "200×200 map, per cell g (float) + previous (uint16) + state (1 byte). How many bytes?", 280000, 0, "", "7 · 40 000 = 280 KB. ATmega'ya sığmaz, büyük STM32'ye ya da Pi'ye uyar.", "7 · 40,000 = 280 KB. Not for an ATmega; fine for a big STM32 or a Pi.") ]);
LX("dp", ["Dinamik programlama", "Dynamic programming"],
["Alt sonuçları saklayarak hızlanmak.", "Going fast by remembering sub-results."],
["Önce cümleyi kur: “D[i] ne demek?” Cümle yoksa kod da yok.", "First the sentence: “what does D[i] mean?” No sentence, no code."], [
I("Üç adım: 1. **Durum**: D[i] = ilk i için en iyi cevap. 2. **Geçiş**: D[i] öncekilerden nasıl çıkar? 3. **Başlangıç**. Izgarada en ucuz yol: D[y][x] = maliyet + min(üst, sol). Mülakatta en korkulan konu ama kalıp hep aynı.", "Three steps: 1. **State**: D[i] = best answer for the first i. 2. **Transition**: how does D[i] follow from earlier ones? 3. **Base case**. Cheapest grid path: D[y][x] = cost + min(up, left). The most feared interview topic, but the pattern repeats."),
T("Yalnız sağa ve aşağı. Maliyetler: üst satır 1 3 1, alt satır 2 1 5. D'yi doldur.", "Only right and down. Costs: top row 1 3 1, bottom row 2 1 5. Fill D.", [[["Sütun", "Column"], "1", "2", "3"], [["üst", "top"], "1", "4", [_(5), ""]], [["alt", "bottom"], "3", [_(4), ""], [_(9), ""]]], "Alt 2: 1 + min(4, 3) = 4. Alt 3: 5 + min(5, 4) = 9.", "Bottom 2: 1 + min(4, 3) = 4. Bottom 3: 5 + min(5, 4) = 9."),
W("Ekrana ne basar? (merdiven: 1 ya da 2 basamak, kaç yol)", "What does it print? (stairs: 1 or 2 steps, how many ways)", "8", "1 2 3 5 8: her basamak önceki ikinin toplamı.", "1 2 3 5 8: each is the sum of the previous two.", { c: c`
int a = 1, b = 1;
for (int i = 2; i <= 5; i++) { int c = a + b; a = b; b = c; }
printf("%d", b);`, run: 1 }),
O("En büyük ardışık toplam (Kadane).", "Maximum subarray sum (Kadane).", ["int s = a[0], en = a[0];", "for (int i = 1; i < n; i++) {", "  s = s > 0 ? s + a[i] : a[i];", "  if (s > en) en = s;", "}", "return en;"], "Durum: s = **i'de biten** en iyi toplam. Eksiye düşen geçmişi taşımanın anlamı yok.", "State: s = the best sum **ending at i**. There is no point carrying a negative past."),
W("Kadane'e {-2, 3, -1, 4, -6, 2} verildi. Sonuç?", "Kadane on {-2, 3, -1, 4, -6, 2}. Result?", "6", "3 − 1 + 4 = 6.", "3 − 1 + 4 = 6.") ]);

unitBefore(t, "Sonuncu", "Robotik ve yapay zekâ algoritmaları", "Robotics and AI algorithms", "En küçük kareler, RANSAC, gradyan inişi, sinir ağı", "Least squares, RANSAC, gradient descent, neural nets");
LX("lsq", ["En küçük kareler", "Least squares"],
["Gürültülü noktalara doğru uydurmak.", "Fitting a line to noisy points."],
["Hatanın karesi alındığı için tek uç değer doğruyu kendine çeker.", "Because errors are squared, one outlier drags the line."], [
I("y = a·x + b için a = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)², b = ȳ − a·x̄. Sensör kalibrasyonu (gerçek − okunan), duvar doğrusu bulma, motor için kV/kS bulma hep budur. Toplamları biriktirerek bellek harcamadan hesaplanır.", "For y = a·x + b: a = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)², b = ȳ − a·x̄. Sensor calibration, finding a wall line, identifying motor kV/kS are all this. Running sums do it with no memory."),
T("Noktalar (1, 3), (2, 5), (3, 7). Doğruyu bul.", "Points (1, 3), (2, 5), (3, 7). Find the line.", [["a", "b"], [[_(2, .001), ""], [_(1, .001), ""]]], "Her adımda 2 artıyor, x = 0'da 1.", "It rises 2 per step and is 1 at x = 0."),
N("Load cell: 0 kg → 120, 2 kg → 920 okunuyor. 620 okununca kaç kg? (iki ondalık)", "Load cell: 0 kg → 120, 2 kg → 920. Reading 620 is how many kg? (two decimals)", 1.25, .001, "kg", "Eğim 400/kg: 500 / 400.", "Slope 400 per kg: 500 / 400."),
Q("Kalibrasyonu iki noktayla mı on noktayla mı yaparsın, neden?", "Calibrate with two points or ten, and why?", [["On: gürültü ortalanır ve eğrilik varsa görünür", "Ten: noise averages out and any curvature shows"], ["İki: fazlası bozar", "Two: more hurts"], ["Bir yeter", "One is enough"], ["Fark etmez", "No difference"]], "Artıklara (residual) bak: rastgele dağılmıyorsa sensör doğrusal değildir.", "Look at residuals: if they are not random the sensor is not linear."),
Q("Lidarda duvar doğrusunun önünde bir insan duruyor. Uydurma nasıl bozulur?", "A person stands before a wall in the lidar scan. How does the fit suffer?", [["Doğru, insana doğru eğilir", "The line tilts toward the person"], ["Bozulmaz", "It does not"], ["Duvar kaybolur", "The wall vanishes"], ["b sıfır olur", "b becomes zero"]], "Çözüm sıradaki derste: RANSAC.", "The fix is next: RANSAC.") ]);
LX("ransac", ["RANSAC: uç değerleri yok saymak", "RANSAC: ignoring outliers"],
["Verinin yarısı çöpken doğruyu bulmak.", "Finding the line when half the data is junk."],
["Rastgeledir: her çalıştırmada biraz farklı sonuç verebilir.", "It is random: results may vary slightly each run."], [
I("Rastgele 2 nokta seç, doğru çiz, ona yakın kaç nokta olduğunu say. Bunu birçok kez yap, en çok destek alanı tut. Son olarak yalnız destekleyenlerle en küçük kareler yap. Zemin düzlemi, şerit, duvar ve görüntü eşleştirmede kullanılır.", "Pick 2 random points, draw the line, count points near it. Repeat many times and keep the best supported. Finally run least squares on its supporters only. Used for ground planes, lanes, walls and image matching."),
O("RANSAC'ı sırala.", "Order RANSAC.", [["Rastgele 2 nokta seç", "Pick 2 random points"], ["Doğruyu hesapla", "Compute the line"], ["Eşikten yakın noktaları say", "Count points within the threshold"], ["En iyisiyse sakla", "Keep it if best"], ["Tekrarla", "Repeat"], ["En iyinin destekçileriyle yeniden uydur", "Refit on the best one's supporters"]], "Son adım, iki noktanın gürültüsünü temizler.", "The last step cleans the noise of the two points."),
N("Noktaların yarısı doğru. Seçilen 2 noktanın ikisi de doğru olma olasılığı yüzde kaç?", "Half the points are good. Chance that both picked points are good, in %?", 25, 0, "%", "0,5². 16 denemede hiç yakalayamama olasılığı 0,75¹⁶ ≈ %1.", "0.5². In 16 tries the chance of never hitting is 0.75¹⁶ ≈ 1 %."),
Q("Düzlem bulmak için kaç nokta seçilir ve deneme sayısı nasıl değişir?", "How many points for a plane, and how do the tries change?", [["3 nokta, daha çok deneme", "3 points, more tries"], ["2 nokta, aynı", "2 points, same"], ["3 nokta, daha az", "3 points, fewer"], ["1 nokta", "1 point"]], "Hepsinin iyi olma olasılığı 0,5³'e düşer.", "The chance all are good falls to 0.5³."),
Q("Eşiği (doğruya yakınlık) fazla büyük seçtin. Sonuç?", "You set the closeness threshold too large. Result?", [["Çöp noktalar da destekçi sayılır, doğru kayar", "Junk counts as support and the line shifts"], ["Hiç destekçi çıkmaz", "No support"], ["Daha hassas olur", "It gets more precise"], ["Program durur", "The program stops"]], "Eşiği sensör gürültüsünün 2–3 katı al: lidar ±2 cm ise 5 cm.", "Use 2–3 times sensor noise: for ±2 cm lidar, 5 cm.") ]);
LX("grad", ["Gradyan inişi", "Gradient descent"],
["Sisli dağdan aşağı inmek: yapay zekânın motoru.", "Walking downhill in fog: the engine of AI."],
["Adım (öğrenme hızı) büyükse vadinin iki yanına sıçrarsın.", "Too big a step (learning rate) and you bounce across the valley."], [
I("Bir hata fonksiyonun var. Eğimine bak, ters yönde küçük bir adım at, tekrarla: w = w − η · dE/dw. Sinir ağı eğitmek, PID kazancı bulmak, poz grafını çözmek: aynı fikir, farklı boyutlar.", "You have an error function. Look at its slope, step a little the other way, repeat: w = w − η · dE/dw. Training a neural net, tuning PID gains, solving a pose graph: the same idea in different dimensions."),
T("E = (w − 3)², dE/dw = 2(w − 3). w = 0, η = 0,25. İki adım at.", "E = (w − 3)², dE/dw = 2(w − 3). w = 0, η = 0.25. Take two steps.", [[["Adım", "Step"], "dE/dw", "w"], ["1", "−6", [_(1.5, .001), ""]], ["2", [_(-3, .001), ""], [_(2.25, .001), ""]]], "0 + 1,5; sonra 1,5 + 0,75. Hedef 3'e her adımda yarı yol.", "0 + 1.5; then 1.5 + 0.75. Halfway to 3 each step."),
N("Aynı problemde η = 1. w = 0'dan bir adım sonra w kaç?", "Same problem with η = 1. w after one step from 0?", 6, 0, "", "0 − 1 · (−6) = 6. Sonraki adımda yine 0: sonsuza dek sallanır.", "0 − 1 · (−6) = 6. Next step back to 0: it swings forever."),
P("Hata eğrisini nedene eşle.", "Match the loss curve to its cause.", [[["Patlayıp sonsuza gidiyor", "Blows up to infinity"], ["η çok büyük", "η too large"]], [["Çok yavaş iniyor", "Falls very slowly"], ["η çok küçük", "η too small"]], [["Eğitim iner, sınama yükselir", "Training falls, validation rises"], ["Ezberleme", "Overfitting"]], [["İkisi de yüksek kalır", "Both stay high"], ["Model çok basit", "Model too simple"]]], "Eğriyi okumak, kod yazmaktan daha çok zaman kazandırır.", "Reading the curve saves more time than writing code."),
Q("Neden bütün veri yerine küçük gruplar (mini-batch) kullanılır?", "Why use mini-batches instead of all data?", [["Bellek yeter, adım sık atılır, hafif gürültü çukurdan çıkmaya yardım eder", "It fits memory, steps are frequent, slight noise helps escape dips"], ["Daha doğru gradyan verir", "The gradient is more exact"], ["Zorunludur", "It is mandatory"], ["Veri azalır", "It reduces data"]], "Tam gradyan daha doğru ama adım başına çok pahalıdır.", "The full gradient is more exact but expensive per step.") ]);
LX("nn", ["Sinir ağını elle hesapla", "A neural net by hand"],
["Kara kutu denen şey çarpma ve toplamadır.", "The so-called black box is multiply and add."],
["Doğrusal olmayan adım (ReLU) olmazsa bütün katmanlar tek katmana iner.", "Without a nonlinearity (ReLU) all layers collapse to one."], [
I("Bir nöron: z = w1·x1 + w2·x2 + b, sonra ReLU: z eksi ise 0. Katman, birçok nöronun yan yana durmasıdır, yani matris çarpımı. Çip üstünde bu, int8 çarp-topla döngüsüdür; CMSIS-NN ve hızlandırıcılar tam bunu hızlandırır.", "A neuron: z = w1·x1 + w2·x2 + b, then ReLU: 0 if negative. A layer is many neurons side by side, i.e. a matrix product. On a chip it is an int8 multiply-accumulate loop, exactly what CMSIS-NN and accelerators speed up."),
T("Girdi (2, 1). N1: w = (1, −1), b = 0. N2: w = (−2, 1), b = 1. ReLU'dan sonra?", "Input (2, 1). N1: w = (1, −1), b = 0. N2: w = (−2, 1), b = 1. After ReLU?", [["N1", "N2"], [[_(1), ""], [_(0), ""]]], "N1: 2 − 1 = 1. N2: −4 + 1 + 1 = −2 → 0.", "N1: 2 − 1 = 1. N2: −4 + 1 + 1 = −2 → 0."),
W("Ekrana ne basar?", "What does it print?", "7", "3·2 + (−1)·4 + 5 = 7.", "3·2 + (−1)·4 + 5 = 7.", { c: c`
int8_t w[2] = {3, -1}, x[2] = {2, 4};
int32_t z = 5;
for (int i = 0; i < 2; i++) z += w[i] * x[i];
printf("%d", (int)(z > 0 ? z : 0));`, run: 1 }),
N("Tam bağlı katman: 128 girdi, 32 nöron, bias var. Kaç parametre?", "Dense layer: 128 inputs, 32 neurons, with bias. Parameters?", 4128, 0, "", "128 · 32 + 32.", "128 · 32 + 32."),
Q("Görüntüde neden evrişim (convolution) kullanılır?", "Why use convolution on images?", [["Aynı küçük filtre her yerde kullanılır: az parametre, kayan nesneyi de tanır", "One small filter is reused everywhere: few parameters, finds shifted objects"], ["Renkli olduğu için", "Because of colour"], ["Daha çok parametre ister", "It needs more parameters"], ["Tam bağlıdan yavaştır", "It is slower than dense"]], "3×3 filtre 9 ağırlık; 640×480 görüntüde tam bağlı tek nöron 307 200 ağırlık isterdi.", "A 3×3 filter has 9 weights; one dense neuron on 640×480 would need 307,200.") ]);
LX("kume", ["Kümeleme: noktadan nesneye", "Clustering: from points to objects"],
["Lidar noktalarını “şu insan, şu direk” diye ayırmak.", "Splitting lidar points into “that person, that pole”."],
["k-means küme sayısını önceden ister; sahada bunu bilmezsin.", "k-means needs the number of clusters; in the field you do not know it."], [
I("**Öklid kümeleme**: birbirine d'den yakın noktalar aynı nesnedir; komşudan komşuya yayılırsın (BFS!). **DBSCAN** buna “en az m komşu” şartı ekler, yalnız kalanı gürültü sayar. **k-means**: k merkez seç, noktaları en yakın merkeze ata, merkezleri ortala, tekrarla.", "**Euclidean clustering**: points closer than d belong together; spread neighbour to neighbour (BFS!). **DBSCAN** adds “at least m neighbours” and calls loners noise. **k-means**: choose k centres, assign points to the nearest, average, repeat."),
W("Bir çizgideki noktalar: 1,0 1,2 1,3 4,0 4,1 9,0. d = 0,5. Kaç küme (tek noktalar dahil)?", "Points on a line: 1.0 1.2 1.3 4.0 4.1 9.0. d = 0.5. How many clusters (singletons included)?", "3", "{1,0 1,2 1,3} {4,0 4,1} {9,0}.", "{1.0 1.2 1.3} {4.0 4.1} {9.0}."),
T("k-means, k = 2. Noktalar 1, 2, 9, 10; merkezler 1 ve 2 ile başladı. İlk turdan sonra merkezler?", "k-means, k = 2. Points 1, 2, 9, 10; centres start at 1 and 2. Centres after round one?", [["m1", "m2"], [[_(1, .001), ""], [_(7, .001), ""]]], "1 → m1. 2, 9, 10 → m2: ortalama 7. Sonraki turda 2, m1'e geçer.", "1 → m1. 2, 9, 10 → m2: mean 7. Next round 2 moves to m1."),
Q("Uzaktaki nesneler parça parça bölünüyor, yakındakiler iyi. Neden?", "Far objects break into pieces, near ones are fine. Why?", [["Işınlar uzakta açılır: d uzaklığa göre büyümeli", "Beams spread with range: d should grow with distance"], ["Lidar kirli", "The lidar is dirty"], ["d çok büyük", "d is too large"], ["Robot yavaş", "The robot is slow"]], "1° çözünürlükte 10 m'de iki ışın arası 17 cm'dir.", "At 1° resolution two beams are 17 cm apart at 10 m."),
Q("Kümeleme robotta ne işe yarar?", "What is clustering for on a robot?", [["Her kümeyi izleyip hızını tahmin etmek için", "To track each cluster and estimate its speed"], ["Haritayı küçültmek", "To shrink the map"], ["Pil ölçmek", "To measure battery"], ["TF yayınlamak", "To publish TF"]], "Nokta bulutu → küme → takip → TTC → fren.", "Point cloud → cluster → track → TTC → brake.") ]);

unitBefore(t, "Sonuncu", "Mülakat desenleri", "Interview patterns", "Soruyu tanı, kalıbı seç, sınırları söyle", "Recognise the question, choose the pattern, state limits");
LX("tani", ["Soruyu tanımak", "Recognising the question"],
["Yeni görünen sorunun altındaki eski kalıp.", "The old pattern beneath a new-looking question."],
["Kod yazmaya hemen başlama. Önce soruyu tekrar et, örnek ver, sınırları sor.", "Do not start coding at once. Restate, give an example, ask about limits."], [
I("İpuçları: “sıralı” → ikili arama ya da iki işaretçi. “Ardışık parça” → kayan pencere, önek toplamı. “En az adım” → BFS. “Kaç farklı yol / en iyi” → DP. “En büyük k” → heap. “Daha önce gördüm mü” → hash. “İç içe parantez, geri al” → yığın.", "Clues: “sorted” → binary search or two pointers. “Consecutive run” → sliding window, prefix sums. “Fewest steps” → BFS. “How many ways / best” → DP. “Top k” → heap. “Seen before” → hash. “Nested brackets, undo” → stack."),
P("Soruyu kalıba eşle.", "Match question to pattern.", [[["Son 100 ölçümde en uzun titreşimsiz süre", "Longest vibration-free stretch"], ["Kayan pencere", "Sliding window"]], [["Labirentten en kısa çıkış", "Shortest way out of a maze"], ["BFS", "BFS"]], [["Aynı seri no'yu iki kez görmek", "Seeing a serial number twice"], ["Hash", "Hash"]], [["En yakın 3 engel", "Nearest 3 obstacles"], ["Heap", "Heap"]]], "Kalıbı adıyla söylemek, görüşmecinin düşünceni izlemesini sağlar.", "Naming the pattern lets the interviewer follow your thinking."),
O("Tahta başında iyi bir akış.", "A good whiteboard flow.", [["Soruyu kendi cümlenle tekrar et", "Restate the question"], ["Küçük bir örnek çöz", "Solve a small example"], ["Sınırları ve bellek kısıtını sor", "Ask about limits and memory"], ["Basit çözümü söyle, hızını belirt", "Give the simple solution and its cost"], ["İyileştir ve kodla", "Improve and code"], ["Uç durumla sına", "Test an edge case"]], "Sessizce yazılan doğru koddan, sesli düşünülen eksik kod çoğu zaman daha iyi izlenim bırakır.", "Incomplete code thought aloud often impresses more than silent correct code."),
Q("“1..n arası sayılardan biri eksik, bul.” Ek bellek yok, taşma derdi yok. En zarif yol?", "“One number from 1..n is missing.” No extra memory, no overflow. Most elegant?", [["1..n ile dizinin XOR'u", "XOR of 1..n with the array"], ["Sıralamak", "Sort"], ["Hash", "Hash"], ["İç içe döngü", "Nested loops"]], "Aynı sayılar birbirini siler, eksik olan kalır. Toplam yöntemi de olur ama taşabilir.", "Equal numbers cancel, the missing one stays. Sums also work but may overflow."),
Q("Çözümünde hata olduğunu fark ettin. En iyi davranış?", "You notice a bug in your solution. Best behaviour?", [["Yüksek sesle söyleyip düzeltmek", "Say it aloud and fix it"], ["Görülmemesini ummak", "Hope nobody sees"], ["Özür dileyip susmak", "Apologise and go quiet"], ["Konuyu değiştirmek", "Change the subject"]], "Kendi hatasını bulan mühendis, aranan mühendistir.", "An engineer who finds their own bug is the one they want.") ]);
LX("gomalg", ["Gömülü mülakat klasikleri", "Embedded interview classics"],
["Kısa C fonksiyonları, elde yazmak için.", "Short C functions to write by hand."],
["Her birinde önce girdi denetimi, sonra iş.", "In each: check the input first, then do the work."], [
O("Taşma güvenli `memmove`: kaynak ve hedef çakışabilir.", "`memmove` that survives overlap.", ["uint8_t *d = h; const uint8_t *s = k;", "if (d < s)", "  while (n--) *d++ = *s++;", "else", "  { d += n; s += n; while (n--) *--d = *--s; }"], "Hedef kaynaktan sonraysa sondan başa kopyala, yoksa kendi verini ezersin.", "If the destination is after the source copy backwards, or you overwrite your own data."),
W("Ekrana ne basar? (kendi atoi'n)", "What does it print? (your own atoi)", "-42", "İşaret ayrı tutulur, rakam olmayan yerde durur.", "The sign is kept apart; it stops at a non-digit.", { c: c`
const char *s = "-42V";
int i = 1, r = 0;
if (*s == '-') { i = -1; s++; }
while (*s >= '0' && *s <= '9') r = r * 10 + (*s++ - '0');
printf("%d", i * r);`, run: 1 }),
W("Ekrana ne basar? (32 bit bayt sırası çevirme)", "What does it print? (32-bit byte swap)", "78563412", "Her bayt karşı uca gider.", "Each byte moves to the opposite end.", { c: c`
uint32_t x = 0x12345678;
x = (x >> 24) | ((x >> 8) & 0xFF00) | ((x << 8) & 0xFF0000) | (x << 24);
printf("%X", (unsigned)x);`, run: 1 }),
Q("Dört bayta hizalı adresi yukarı yuvarlamak: `(a + 3) & ~3`. 8 için?", "Round an address up to 4: `(a + 3) & ~3`. For 8?", [["`(a + 7) & ~7`", "`(a + 7) & ~7`"], ["`(a + 8) & ~8`", "`(a + 8) & ~8`"], ["`a | 7`", "`a | 7`"], ["`a & 7`", "`a & 7`"]], "Genel: (a + n − 1) & ~(n − 1), n ikinin kuvveti.", "In general (a + n − 1) & ~(n − 1) for a power of two n."),
Q("“Bu makinenin little-endian olduğunu nasıl anlarsın?”", "“How do you find out whether this machine is little-endian?”", [["1 değerli bir int'in ilk baytına bak: 1 ise little", "Look at the first byte of an int holding 1: if 1, little"], ["sizeof(int)", "sizeof(int)"], ["1 << 31", "1 << 31"], ["Datasheet dışında yolu yok", "Only the datasheet tells"]], "`uint16_t x = 1; *(uint8_t *)&x`.", "`uint16_t x = 1; *(uint8_t *)&x`.") ]);
LX("bitir", ["Bitirme: verini kendin tasarla", "Final: design the whole thing"],
["Tek problemde veri yapısı, algoritma ve gömülü kısıt.", "Data structure, algorithm and embedded limits in one problem."],
["Doğru cevap tek değil; gerekçen var mı, ona bak.", "There is no single right answer; ask whether you have a reason."], [
I("Görev: insansız teknenin MCU'su 50 Hz'de 8 sensör okur, bozuk okumaları atar, son 2 saniyeyi tutar, kritik eşikte alarm verir ve telemetriyi yollar. RAM 64 KB. Şimdi parça parça seç.", "Task: an unmanned boat's MCU reads 8 sensors at 50 Hz, drops bad readings, keeps the last 2 seconds, alarms on a critical threshold and sends telemetry. 64 KB of RAM. Now choose piece by piece."),
N("8 sensör, 50 Hz, 2 saniye, örnek başına 4 bayt değer + 4 bayt zaman. Kaç bayt?", "8 sensors, 50 Hz, 2 seconds, 4-byte value + 4-byte time each. How many bytes?", 6400, 0, "", "8 · 100 · 8. Zamanı satır başına bir kez tutsan 3600'e iner.", "8 · 100 · 8. Storing time once per row cuts it to 3600."),
P("İhtiyacı seçime eşle.", "Match need to choice.", [[["Son 2 saniye", "Last 2 seconds"], ["Halka tampon", "Ring buffer"]], [["Tek örneklik sıçrama", "Single-sample spike"], ["Medyan", "Median"]], [["Eşikte titreyen alarm", "Alarm chattering at the threshold"], ["Histerezis", "Hysteresis"]], [["Mod yönetimi", "Mode handling"], ["Durum makinesi", "State machine"]]], "Dört küçük ve bilinen parça, bir büyük ve zeki parçadan iyidir.", "Four small known parts beat one big clever part."),
Q("Alarm, medyan filtresi yüzünden 2 örnek geç geliyor. Kabul edilir mi?", "The median delays the alarm by 2 samples. Acceptable?", [["40 ms: sınırı gereksinimden oku, gerekiyorsa kritik kanalda filtreyi kısalt", "40 ms: check the requirement, shorten the filter on the critical channel if needed"], ["Asla", "Never"], ["Her zaman", "Always"], ["Filtreyi kaldır", "Remove the filter"]], "“Duruma göre” demek yetmez; neye göre olduğunu sayıyla söyle.", "“It depends” is not enough; say on what, with a number."),
O("Veri akışını kur.", "Assemble the data flow.", [["DMA ile oku", "Read by DMA"], ["Aralık denetimi", "Range check"], ["Medyan", "Median"], ["Halka tampona yaz", "Write to the ring buffer"], ["Eşik + histerezis", "Threshold + hysteresis"], ["Telemetri paketi + CRC", "Telemetry packet + CRC"]], "Her okun üstünde bir hız ve bir en kötü süre yazabiliyorsan tasarım bitmiştir.", "When you can write a rate and a worst-case time on every arrow, the design is done.") ]);
}
