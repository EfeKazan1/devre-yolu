// Gömülü, ünite 1-5
"use strict";
{
const t = track("g", "Gömülü", "Embedded", "");
unit(t, "Temeller", "Foundations", "Çip açılınca ne olur, kod nerede yaşar", "What happens at power-up and where code lives");
L(t, ["Gömülü yazılım nedir?", "What is embedded software?"],
["Bilgisayardaki programdan farkını, yani kısıtları ve gerçek zamanı göreceğiz.", "We look at what separates it from desktop code: constraints and real time."],
["“Gerçek zamanlı” hızlı demek değildir; işin söz verilen anda bitmesi demektir.", "“Real-time” does not mean fast; it means finishing by the promised moment."], [
I("Gömülü yazılım, **tek bir işi** yapan cihazın içindeki yazılımdır. İşletim sistemi olmayabilir, `main()` hiç bitmez, RAM birkaç KB'dir. Donanımla **register** denen özel bellek adresleri üzerinden konuşur.", "Embedded software lives inside a device that does **one job**. There may be no OS, `main()` never returns and RAM is a few KB. It talks to hardware through special memory addresses called **registers**.", { c: c`
int main(void) {
    donanim_kur();        // bir kez / once
    while (1) {           // sonsuza dek / forever
        sensor_oku();
        karar_ver();
        motor_sur();
    }
}` }),
P("Kavramı görevine eşle.", "Match each term to its job.", [["Flash", ["Kod, enerji gidince kalır", "Code, survives power loss"]], ["SRAM", ["Değişkenler, enerji gidince silinir", "Variables, lost at power-off"]], ["EEPROM", ["Az sayıda kalıcı ayar", "A few persistent settings"]], ["Register", ["Donanımı kontrol eden adres", "Address that controls hardware"]]], "ATmega328p'de 32 KB flash, 2 KB SRAM, 1 KB EEPROM var. En hızlı biten genelde SRAM'dir.", "The ATmega328p has 32 KB flash, 2 KB SRAM and 1 KB EEPROM. SRAM usually runs out first."),
Q("Hava yastığı 15 ms içinde açılmalı. Kod A ortalama 2 ms, bazen 40 ms sürüyor. Kod B her zaman 12 ms sürüyor. Hangisi?", "An airbag must fire within 15 ms. Code A averages 2 ms but sometimes takes 40. Code B always takes 12 ms. Which one?", [["B: en kötü durumu süreye uyuyor", "B: its worst case meets the deadline"], ["A: ortalaması çok daha hızlı", "A: its average is far faster"], ["İkisi de olur", "Either is fine"], ["Hiçbiri, 1 ms altı gerekir", "Neither, it needs under 1 ms"]], "Sert gerçek zamanda ortalama değil **en kötü durum süresi (WCET)** önemlidir.", "In hard real time the **worst-case execution time (WCET)** matters, not the average."),
O("Bir çipin açılışını sıraya koy.", "Put a chip's start-up in order.", [["Güç gelir, reset kalkar", "Power rises, reset releases"], ["Reset vektöründen startup kodu başlar", "Startup code runs from the reset vector"], [".data flash'tan RAM'e kopyalanır, .bss sıfırlanır", ".data is copied from flash to RAM, .bss is zeroed"], ["main() çağrılır", "main() is called"], ["Çevre birimleri kurulur, sonsuz döngüye girilir", "Peripherals are set up, the endless loop starts"]], "main() ilk çalışan kod değildir; önünde startup kodu vardır.", "main() is not the first code to run; startup code precedes it."),
Q("Bare-metal bir programda `main()` geri dönerse ne olur?", "What happens if `main()` returns in a bare-metal program?", [["Startup koduna bağlıdır; avr-gcc'de kesmeler kapanıp sonsuz döngüye girilir", "It depends on startup code; avr-gcc disables interrupts and loops forever"], ["Program kapanır ve çip kendini söndürür", "The program closes and the chip powers down"], ["İşletim sistemi devralır", "The OS takes over"], ["main() her zaman baştan çağrılır", "main() is always called again"]], "Dönülecek bir işletim sistemi yoktur. Bu yüzden main'i hep sonsuz döngüyle bitiririz.", "There is no OS to return to, so main always ends in an endless loop.") ]);
L(t, ["Bellek haritası", "The memory map"],
["Bir değişkenin hangi bölgede yaşadığını ve ömrünü bileceksin.", "You will know which region a variable lives in and for how long."],
["`static` yerel değişken stack'te değildir.", "A `static` local is not on the stack."], [
I("Dört bölge: **.text** (kod), **.data** (başlangıç değeri olan global/static), **.bss** (sıfırla başlayan global/static), **stack** (yerel değişkenler, dönüş adresleri). Heap, stack'e doğru büyür. İkisi buluşursa çarpışma sessizce belleği bozar.", "Four regions: **.text** (code), **.data** (initialised globals/statics), **.bss** (zeroed globals/statics), **stack** (locals, return addresses). The heap grows toward the stack. If they meet, memory is silently corrupted.", { c: c`
int hiz = 50;           // .data
int sayac;              // .bss
const char ad[] = "X";  // .rodata
void f(void) {
    int a = 1;          // stack
    static int n;       // .bss
}` }),
P("Değişkeni yerine koy.", "Place each variable.", [["int g = 5;", ".data"], ["static int s;", ".bss"], [["fonksiyondaki int x;", "int x; in a function"], "stack"], ["malloc(16)", "heap"]], ".data'nın ilk değerleri flash'ta da yer kaplar: hem flash hem RAM harcar.", ".data initial values also occupy flash, so it costs both flash and RAM."),
W("Ekrana ne basar?", "What does it print?", "123", "static yerel değişken çağrılar arasında yaşar ve yalnız bir kez ilklenir.", "A static local survives between calls and is initialised only once.", { run: 1, c: c`
int f(void) { static int n = 0; return ++n; }
printf("%d", f());
printf("%d", f());
printf("%d", f());` }),
B("Bu fonksiyon ara sıra çöp döndürüyor. Hatalı satıra dokun.", "This function sometimes returns garbage. Tap the faulty line.", c`
char *id_yaz(uint8_t id) {
    char buf[8];
    sprintf(buf, "S%u", id);
    return buf;
}`, 4, "`buf` stack'te yaşar; fonksiyon bitince yeri başkasına verilir. Tamponu çağıran versin ya da `static` yap (o zaman da yeniden girişli olmaz).", "`buf` lives on the stack and its space is reused after return. Let the caller pass the buffer, or make it `static` (which is then not re-entrant)."),
N("ATmega328p'de 2048 bayt SRAM var. .data 300, .bss 1100 bayt. Stack ve heap için kaç bayt kalır?", "The ATmega328p has 2048 bytes of SRAM. .data is 300, .bss 1100. How many bytes remain for stack and heap?", 648, 0, "bayt", "2048 − 1400 = 648. `sprintf` tek başına yüz bayttan fazla stack isteyebilir; bu yüzden pay bırak.", "2048 − 1400 = 648. `sprintf` alone may need over a hundred bytes of stack, so leave headroom."),
M("Hangileri stack taşması riskini artırır?", "Which of these raise the risk of stack overflow?", 3, [["Derin özyineleme", "Deep recursion"], ["Fonksiyon içinde 1 KB'lık yerel dizi", "A 1 KB local array"], ["İç içe geçen kesmeler", "Nested interrupts"], ["Flash'ta tutulan `const` tablo", "A `const` table kept in flash"], ["Tek bir `static uint8_t` sayaç", "A single `static uint8_t` counter"]], "Boş RAM'i açılışta 0xAA ile doldurup sonra ne kadarının silindiğine bakmak, stack kullanımını ölçmenin klasik yoludur.", "Painting free RAM with 0xAA at boot and checking what got overwritten is the classic way to measure stack use.") ]);
L(t, ["Sayılar ve bitler", "Numbers and bits"],
["Hex, ikili ve işaretli sayılar arasında kalemsiz geçiş.", "Moving between hex, binary and signed numbers in your head."],
["Bir hex basamağı tam 4 bittir. Ezber değil, dörtlü gruplama.", "One hex digit is exactly 4 bits. Group by four, don't memorise."], [
I("`0xB4` = `1011 0100`. İşaretli 8 bitte en üst bitin ağırlığı **−128**'dir. O yüzden 0xFF = −128 + 127 = −1.", "`0xB4` = `1011 0100`. In signed 8-bit the top bit weighs **−128**, so 0xFF = −128 + 127 = −1."),
R("PORTB'yi `0x2C` yap. Bitlere dokun.", "Set PORTB to `0x2C`. Tap the bits.", "PORTB", "P7 P6 P5 P4 P3 P2 P1 P0", 0x2C, "2 = 0010, C = 1100. Yani 5, 3 ve 2. bitler.", "2 = 0010, C = 1100, so bits 5, 3 and 2."),
W("`0b11010110` hex olarak kaçtır?", "What is `0b11010110` in hex?", ["0xD6", "D6"], "1101 = D, 0110 = 6.", "1101 = D, 0110 = 6."),
N("`int8_t` içinde 0x9C kaçtır?", "What is 0x9C as an `int8_t`?", -100, 0, "", "0x9C = 156; 156 − 256 = −100.", "0x9C = 156; 156 − 256 = −100."),
W("Ekrana ne basar?", "What does it print?", "4", "255 + 5 = 260 = 0x104. uint8_t yalnız alt 8 biti tutar: 0x04.", "255 + 5 = 260 = 0x104. uint8_t keeps only the low 8 bits: 0x04.", { run: 1, c: c`
uint8_t x = 255;
x = x + 5;
printf("%d", x);` }),
M("Hangileri doğrudur?", "Which are true?", 3, [["0x0F ile AND, alt 4 biti bırakır", "AND with 0x0F keeps the low 4 bits"], ["XOR 0xFF tüm bitleri çevirir", "XOR with 0xFF flips every bit"], ["İşaretsiz x >> 3, 8'e bölmedir", "For unsigned x, x >> 3 divides by 8"], ["0x10 onluk 10'dur", "0x10 is decimal 10"], ["int8_t en fazla 128 tutar", "int8_t holds at most 128"]], "0x10 = 16. int8_t aralığı −128…127'dir.", "0x10 = 16. int8_t ranges −128…127.") ]);
L(t, ["Koddan çipe", "From source to chip"],
["Derleyici, linker, .hex ve bootloader zinciri.", "The chain of compiler, linker, .hex and bootloader."],
["“undefined reference” derleyici değil linker hatasıdır.", "“undefined reference” is a linker error, not a compiler error."], [
I("Önişlemci `#include` ve `#define`'ı açar. Derleyici her `.c`'yi tek başına `.o` yapar. **Linker** hepsini birleştirip adres verir ve `.elf` üretir. `objcopy` bundan `.hex` çıkarır, `avrdude` çipe yazar.", "The preprocessor expands `#include` and `#define`. The compiler turns each `.c` into an `.o` on its own. The **linker** joins them, assigns addresses and makes the `.elf`. `objcopy` extracts a `.hex` and `avrdude` writes it."),
O("Komutları doğru sıraya diz.", "Order the commands.", ["avr-gcc -mmcu=atmega328p -Os -c main.c -o main.o", "avr-gcc -mmcu=atmega328p main.o -o main.elf", "avr-objcopy -O ihex main.elf main.hex", "avrdude -p m328p -c arduino -P /dev/ttyUSB0 -U flash:w:main.hex"], "Derle, bağla, dönüştür, yaz.", "Compile, link, convert, flash."),
P("Hatayı kaynağına eşle.", "Match the error to its source.", [["undefined reference to 'uart_init'", "Linker"], ["expected ';' before '}'", ["Derleyici", "Compiler"]], ["avr/io.h: No such file", ["Önişlemci", "Preprocessor"]], ["not in sync: resp=0x00", ["avrdude (yükleme)", "avrdude (upload)"]]], "Hatanın hangi aşamadan geldiğini bilmek, nereye bakacağını söyler.", "Knowing which stage failed tells you where to look."),
W("Ekrana ne basar?", "What does it print?", "11", "Makro metin yapıştırır: 5 + 1 * 5 + 1 = 11. Doğrusu `((x) * (x))`.", "A macro pastes text: 5 + 1 * 5 + 1 = 11. Correct: `((x) * (x))`.", { run: 1, c: c`
#define KARE(x) x * x
printf("%d", KARE(5 + 1));` }),
Q("`uart.h` iki dosyaya include edildi. İçinde `uint8_t sayac = 0;` var ve linker “multiple definition” diyor. Doğru çözüm?", "`uart.h` is included in two files and contains `uint8_t sayac = 0;`. The linker says “multiple definition”. The right fix?", [["Header'da `extern uint8_t sayac;`, tanım tek bir .c'de", "`extern uint8_t sayac;` in the header, the definition in one .c"], ["Include guard eklemek", "Add an include guard"], ["Değişkeni `volatile` yapmak", "Make it `volatile`"], ["-Os yerine -O0 kullanmak", "Use -O0 instead of -Os"]], "Include guard yalnız aynı .c içindeki tekrarı önler; iki ayrı .o yine iki tanım içerir.", "A guard only stops duplicates inside one .c; two .o files would still hold two definitions.") ]);

unit(t, "Register seviyesi", "Register level", "GPIO, maske, timer, PWM", "GPIO, masks, timers, PWM");
L(t, ["GPIO: DDR, PORT, PIN", "GPIO: DDR, PORT, PIN"],
["Bir pini üç register ile yönetmek.", "Controlling a pin with three registers."],
["Pin girişken `PORTx` pull-up'ı açar.", "On an input pin, `PORTx` enables the pull-up."], [
I("AVR'de **DDRx** yönü (1 = çıkış), **PORTx** çıkış değerini ya da pull-up'ı, **PINx** o anki gerçek seviyeyi verir. PINx'e 1 yazmak çıkışı tersler.", "On AVR **DDRx** sets direction (1 = output), **PORTx** the output value or pull-up, **PINx** the real level now. Writing 1 to PINx toggles the output.", { c: c`
DDRB  |=  (1 << PB5);   // çıkış / output
DDRD  &= ~(1 << PD2);   // giriş / input
PORTD |=  (1 << PD2);   // pull-up
if (!(PIND & (1 << PD2)))
    PINB = (1 << PB5);  // toggle` }),
F("PD3'ü pull-up'lı giriş yap.", "Make PD3 an input with pull-up.", c`
DDRD  ‹&=› ‹~›(1 << PD3);
‹PORTD› ‹|=› (1 << PD3);`, ["PIND", "^=", "="], "Yön bitini sil, sonra PORT bitini 1 yap.", "Clear the direction bit, then set the PORT bit."),
Q("Buton pin ile GND arasında, dahili pull-up açık. Butona basınca `PIND & (1<<PD2)` ne verir?", "A button sits between pin and GND with the internal pull-up on. What does `PIND & (1<<PD2)` give when pressed?", [["0", "0"], ["1", "1"], ["4", "4"], ["Belirsiz, pin boşta", "Undefined, the pin floats"]], "Basınca pin GND'ye çekilir. Bırakılınca sonuç 1 değil **4** olur (bit 2); `== 1` yazmak klasik hatadır.", "Pressing pulls the pin to GND. Released it reads **4**, not 1 (bit 2); writing `== 1` is a classic bug."),
B("LED yanıp sönüyor ama PD5'teki motor sürücü sustu. Hatalı satır?", "The LED blinks but the motor driver on PD5 went dead. Which line?", c`
motor_init();   // PD5 çıkış / output
DDRD = (1 << PD6);
while (1) {
    PORTD ^= (1 << PD6);
    _delay_ms(500);
}`, 2, "`=` tüm portu ezer: `motor_init`'in çıkış yaptığı PD5 yeniden giriş olur. `|=` kullan.", "`=` overwrites the whole port, so PD5, which `motor_init` made an output, becomes an input again. Use `|=`."),
R("PB5 ve PB3 çıkış, gerisi giriş. DDRB?", "PB5 and PB3 outputs, the rest inputs. DDRB?", "DDRB", "DDB7 DDB6 DDB5 DDB4 DDB3 DDB2 DDB1 DDB0", 0x28, "0b00101000 = 0x28.", "0b00101000 = 0x28."),
Q("Girişteki pini hiçbir yere bağlamadın ve pull-up kapalı. Ne okursun?", "An input is connected to nothing and the pull-up is off. What do you read?", [["Rastgele: pin yüzüyor (floating)", "Random: the pin floats"], ["Hep 0", "Always 0"], ["Hep 1", "Always 1"], ["Vcc/2'nin sayısal değeri", "A number for Vcc/2"]], "Yüksek empedanslı giriş, elinin yaklaşmasından bile etkilenir. Kullanılmayan pinlere pull-up aç.", "A high-impedance input reacts even to your hand. Enable pull-ups on unused pins.") ]);
L(t, ["Bit maskeleri", "Bit masks"],
["Bir registerın yalnız istediğin bitlerini değiştirmek.", "Changing only the bits you want."],
["Çok bitli alanı yazmadan önce **temizle**.", "**Clear** a multi-bit field before writing it."], [
I("Dört hareket: kur `|=`, sil `&= ~`, çevir `^=`, sına `&`. Alan yazarken önce sil, sonra kur; yoksa eski bitlerle OR'lanır.", "Four moves: set `|=`, clear `&= ~`, toggle `^=`, test `&`. For a field, clear first, then set; otherwise it ORs with old bits.", { c: c`
// MODE alanı bit 4-5 / MODE field is bits 4-5
REG = (REG & ~(0x3 << 4)) | (0x2 << 4);` }),
P("İşi ifadeye eşle.", "Match the job to the expression.", [[["3. biti kur", "Set bit 3"], "r |= (1 << 3)"], [["3. biti sil", "Clear bit 3"], "r &= ~(1 << 3)"], [["3. biti çevir", "Toggle bit 3"], "r ^= (1 << 3)"], [["3. bit 1 mi?", "Is bit 3 set?"], "r & (1 << 3)"]], "Bu dördü elin altında olmalı.", "Have these four at your fingertips."),
W("r son halinde hex kaç?", "What is r at the end, in hex?", ["0x65", "65"], "0x55 = 0101 0101. 4-5. bitler silinir: 0x45. 0x2<<4 = 0x20 eklenir: 0x65.", "0x55 = 0101 0101. Clearing bits 4-5 gives 0x45. Adding 0x2<<4 = 0x20 gives 0x65.", { run: 1, c: c`
uint8_t r = 0x55;
r = (r & ~(0x3 << 4)) | (0x2 << 4);
printf("0x%02X", r);` }),
B("Mod 2'den mod 1'e geçince mod 3 oluyor. Neden?", "Switching from mode 2 to mode 1 yields mode 3. Why?", c`
#define MODE_POS 4
void set_mode(uint8_t m) {
    m &= 0x3;
    REG |= (m << MODE_POS);
}`, 4, "Eski 10 biti silinmeden 01 OR'landı: 11. Önce `REG &= ~(0x3 << MODE_POS)` gerekir.", "01 was ORed onto the old 10 without clearing: 11. You need `REG &= ~(0x3 << MODE_POS)` first."),
W("Ekrana ne basar?", "What does it print?", "yok", "`==` operatörü `&`'den önce gelir: `4 & (4 == 4)` = `4 & 1` = 0. Parantez koy: `(r & 4) == 4`.", "`==` binds tighter than `&`: `4 & (4 == 4)` = `4 & 1` = 0. Write `(r & 4) == 4`.", { run: 1, c: c`
uint8_t r = 4;
if (r & 4 == 4) printf("var");
else            printf("yok");` }),
F("Bayrak bayrak temizle: AVR'de TOV0 bayrağı **1 yazarak** silinir.", "Clear the flag: on AVR, TOV0 is cleared by **writing 1**.", c`
while (!(TIFR0 ‹&› (1 << TOV0))) ;
TIFR0 ‹=› (1 << TOV0);`, ["|=", "&=", "|", "^="], "`|=` okur ve o an 1 olan **diğer** bayrakları da siler. Tek bayrak için düz `=` yaz.", "`|=` reads and also clears any **other** flags that are set. Use a plain `=` for one flag.") ]);
L(t, ["Timer: 1 ms tick", "Timer: the 1 ms tick"],
["Prescaler ve OCR ile kesin zaman üretmek.", "Producing exact time with prescaler and OCR."],
["CTC formülünde **−1** var; sayaç 0'dan başlar.", "The CTC formula has a **−1**; the counter starts at 0."], [
I("CTC modunda sayaç OCR'ye gelince sıfırlanır. `OCR = F_CPU / (prescaler · f) − 1`. 8 bit timer'da sonuç 255'i aşamaz; aşarsa prescaler'ı büyüt.", "In CTC mode the counter resets on reaching OCR. `OCR = F_CPU / (prescaler · f) − 1`. On an 8-bit timer the result must fit in 255; otherwise raise the prescaler."),
N("16 MHz, prescaler 64, Timer0 CTC. 1 ms için OCR0A?", "16 MHz, prescaler 64, Timer0 CTC. OCR0A for 1 ms?", 249, 0, "", "16e6 / 64 / 1000 = 250; −1 = 249.", "16e6 / 64 / 1000 = 250; −1 = 249."),
R("Timer0'ı prescaler 64 ile çalıştır (CS02:0 = 011). TCCR0B?", "Run Timer0 with prescaler 64 (CS02:0 = 011). TCCR0B?", "TCCR0B", "FOC0A FOC0B - - WGM02 CS02 CS01 CS00", 0x03, "CS01 ve CS00 kurulur. CTC biti WGM01 ise TCCR0**A**'dadır.", "Set CS01 and CS00. The CTC bit WGM01 lives in TCCR0**A**."),
O("1 ms tick kurulumunu birleştir.", "Assemble the 1 ms tick setup.", ["cli();", "TCCR0A = (1 << WGM01);", "OCR0A  = 249;", "TIMSK0 = (1 << OCIE0A);", "TCCR0B = (1 << CS01) | (1 << CS00);", "sei();"], "Saati en son açmak iyi alışkanlıktır: sayaç, ayarlar bitince başlar. Ortadaki satırların sırası değişse de çalışırdı; burada istenen kalıp budur.", "Starting the clock last is a good habit: counting begins once setup is done. Middle lines could be swapped and still work; this is the pattern asked for.", { hint: ["Önce kesmeleri kapat, mod, karşılaştırma değeri, kesme izni, saat, kesmeleri aç.", "Disable interrupts, mode, compare value, interrupt enable, clock, enable interrupts."] }),
Q("49 gün sonra cihaz donuyor. `millis` 32 bit ve kod: `if (now > son + 1000)`. Doğrusu?", "The device freezes after 49 days. `millis` is 32-bit and the code is `if (now > last + 1000)`. The fix?", [["`(uint32_t)(now - son) >= 1000`", "`(uint32_t)(now - last) >= 1000`"], ["`now >= son + 1000`", "`now >= last + 1000`"], ["`now`'ı volatile yapmak", "Make `now` volatile"], ["`son`'u int32_t yapmak", "Make `last` int32_t"]], "İşaretsiz fark, taşmadan sonra bile doğru çıkar: 5 − 0xFFFFFFF0 = 21.", "The unsigned difference stays right even across the wrap: 5 − 0xFFFFFFF0 = 21."),
N("16 MHz, 16 bit Timer1, prescaler 256, 1 Hz kesme. OCR1A?", "16 MHz, 16-bit Timer1, prescaler 256, 1 Hz interrupt. OCR1A?", 62499, 0, "", "16e6 / 256 = 62500; −1 = 62499, 65535'e sığar.", "16e6 / 256 = 62500; −1 = 62499, which fits in 65535.") ]);
L(t, ["PWM üretmek", "Generating PWM"],
["Tek pinle ara güç vermek: LED, motor, servo.", "Delivering partial power with one pin: LED, motor, servo."],
["Servo, doluluk yüzdesine değil **darbe süresine** bakar.", "A servo reads **pulse width**, not duty percent."], [
I("Sayaç OCR'yi geçince çıkış düşer. Kaydırıcıyla oyna.", "The output drops when the counter passes OCR. Play with the slider.", { sim: "pwm" }),
N("Hızlı PWM, 16 MHz, prescaler 64, 8 bit. Frekans kaç Hz? (tam sayıya yuvarla)", "Fast PWM, 16 MHz, prescaler 64, 8-bit. Frequency in Hz? (round)", 976.6, 1.6, "Hz", "16e6 / (64 · 256) = 976,6 Hz.", "16e6 / (64 · 256) = 976.6 Hz."),
N("Terslemeyen modda OCR0A = 63. Doluluk yüzde kaç?", "Non-inverting mode, OCR0A = 63. Duty cycle in percent?", 25, .5, "%", "(63 + 1) / 256 = %25.", "(63 + 1) / 256 = 25 %."),
R("OC0A'da terslemeyen hızlı PWM (COM0A = 10, WGM = 11). TCCR0A?", "Non-inverting fast PWM on OC0A (COM0A = 10, WGM = 11). TCCR0A?", "TCCR0A", "COM0A1 COM0A0 COM0B1 COM0B0 - - WGM01 WGM00", 0x83, "0b10000011 = 0x83.", "0b10000011 = 0x83."),
Q("Motor sürerken 200 Hz'de vınlama var. Frekansı 20 kHz yapınca ses kesildi ama MOSFET ısındı. Neden?", "At 200 Hz the motor whines. At 20 kHz it is silent but the MOSFET heats up. Why?", [["Anahtarlama kaybı frekansla artar", "Switching loss grows with frequency"], ["Rds(on) 20 kHz'de büyür", "Rds(on) grows at 20 kHz"], ["Motor daha çok akım ister", "The motor demands more current"], ["Doluluk oranı değişti", "The duty cycle changed"]], "Her geçişte MOSFET kısa süre hem gerilim hem akım taşır. Gate'i güçlü sürücüyle hızlı geçir.", "In every transition the MOSFET briefly carries both voltage and current. Drive the gate hard to shorten it."),
Q("50 Hz servo sinyali: 1,5 ms orta konum. 100 Hz'e çıkarken orta konum için hangi değeri korursun?", "A 50 Hz servo signal has 1.5 ms as centre. Moving to 100 Hz, what do you keep for centre?", [["1,5 ms darbe; doluluk %7,5'ten %15'e çıkar", "The 1.5 ms pulse; duty goes from 7.5 % to 15 %"], ["%7,5 doluluk; darbe 0,75 ms olur", "The 7.5 % duty; pulse becomes 0.75 ms"], ["İkisi de aynı kalır", "Both stay the same"], ["OCR değerini", "The OCR value"]], "Servo elektroniği darbenin süresini ölçer.", "The servo electronics measure pulse duration.") ]);

unit(t, "C tuzakları", "C traps", "Pointer, volatile, tür dönüşümleri, struct", "Pointers, volatile, conversions, structs");
L(t, ["Pointer hataları", "Pointer bugs"],
["Adresle değeri karıştırmadan okumak ve klasik hataları yakalamak.", "Reading addresses versus values and catching the classic bugs."],
["`sizeof(dizi)` fonksiyon parametresinde pointer boyutudur.", "`sizeof(array)` inside a function parameter is the pointer size."], [
I("`p` adres, `*p` o adresteki değer, `p + 1` bir **eleman** ilerisidir (bayt değil). Dizi, fonksiyona geçerken ilk elemanının adresine dönüşür ve boyunu unutur.", "`p` is an address, `*p` the value there, `p + 1` is one **element** further (not one byte). An array passed to a function decays to the address of its first element and forgets its length."),
W("Ekrana ne basar?", "What does it print?", "20 11", "`*p++` önce değeri alır, sonra p'yi ilerletir. `(*p)++` ise değeri artırır. İlk satırdan sonra p, a[1]'i gösterir; ikinci satır a[0]'ı 11 yapar.", "`*p++` takes the value then advances p. `(*q)++` increments the value. After line two p points at a[1]; the next makes a[0] 11.", { run: 1, c: c`
int a[] = {10, 20, 30};
int *p = a, *q = a;
(void)*p++;
(*q)++;
printf("%d %d", *p, a[0]);` }),
B("Tamponun yalnız ilk birkaç baytı temizleniyor. Hatalı satır?", "Only the first few bytes of the buffer get cleared. Which line?", c`
void temizle(uint8_t buf[64]) {
    for (size_t i = 0; i < sizeof(buf); i++)
        buf[i] = 0;
}`, 2, "Parametredeki `buf[64]` aslında `uint8_t *`'dır; `sizeof` AVR'de 2, ARM'da 4 verir. Uzunluğu ayrı parametre yap.", "`buf[64]` in a parameter is really `uint8_t *`; `sizeof` gives 2 on AVR, 4 on ARM. Pass the length separately."),
B("HardFault alıyorsun. Hangi satır?", "You get a HardFault. Which line?", c`
typedef struct { uint8_t len; uint8_t *data; } pkt_t;
void gonder(pkt_t *p) {
    uint8_t n = p->len;
    for (uint8_t i = 0; i <= n; i++)
        uart_putc(p->data[i]);
    if (p == NULL) return;
}`, [3], "NULL kontrolü, pointer kullanıldıktan **sonra** yapılmış; ilk erişim 3. satırda. Derleyici sondaki kontrolü “zaten NULL olamaz” diye silebilir. 4. satırdaki `<=` de ayrıca bir fazla okur.", "The NULL check comes **after** the pointer is used; the first access is line 3. The compiler may delete the late check as impossible. The `<=` on line 4 also reads one too many."),
P("Bildirimi anlamına eşle.", "Match the declaration to its meaning.", [["const uint8_t *p", ["Veri değişmez, p değişir", "Data fixed, p can move"]], ["uint8_t *const p", ["p değişmez, veri değişir", "p fixed, data can change"]], ["uint8_t (*p)[8]", ["8'lik diziye pointer", "Pointer to an array of 8"]], ["uint8_t *p[8]", ["8 pointer'lık dizi", "Array of 8 pointers"]]], "Sağdan sola oku: `* const p` “p sabit bir pointer'dır”.", "Read right to left: `* const p` is “p is a constant pointer”."),
F("0x40020014 adresindeki 32 bit yazmaca eriş.", "Access the 32-bit register at 0x40020014.", c`
#define GPIOA_ODR (‹*›(‹volatile› ‹uint32_t› ‹*›)0x40020014UL)
GPIOA_ODR |= (1UL << 5);`, ["const", "uint8_t", "&"], "İçteki `*` “pointer'a çevir”, dıştaki `*` “o adresteki değere eriş” demektir. CMSIS bunu struct'larla yapar.", "The inner `*` casts to a pointer, the outer `*` accesses the value there. CMSIS does this with structs.") ]);
L(t, ["volatile", "volatile"],
["Derleyicinin neyi sildiğini ve volatile'ın neyi **çözmediğini**.", "What the compiler removes and what volatile does **not** solve."],
["volatile, atomiklik sağlamaz.", "volatile does not give atomicity."], [
I("Derleyici, bir değişkenin yalnız gördüğü kodla değiştiğini varsayar. `volatile` “her okuma ve yazmayı gerçekten yap” der. Üç yerde şart: donanım registerları, ISR ile paylaşılan değişkenler, (dikkatle) başka görevin değiştirdiği bayraklar.", "The compiler assumes a variable changes only through code it can see. `volatile` says “really perform every read and write”. Needed for hardware registers, variables shared with an ISR, and (carefully) flags changed by another task."),
B("-O0'da çalışıyor, -Os'ta sonsuza dek bekliyor. Hangi satır düzeltilmeli?", "Works at -O0, hangs forever at -Os. Which line needs fixing?", c`
#include <avr/interrupt.h>
uint8_t hazir = 0;
ISR(USART_RX_vect) { hazir = UDR0; }
int main(void) {
    sei();
    while (!hazir) ;
    isle(hazir);
}`, 2, "Derleyici `hazir`'ı bir kez okuyup sonsuz döngü üretir. `volatile uint8_t hazir` olmalı.", "The compiler reads `hazir` once and emits an infinite loop. It must be `volatile uint8_t hazir`."),
V("volatile bu sorunu çözer mi?", "Does volatile solve this problem?", ["Çözer", "Solves it"], ["Çözmez", "Does not"], [[["ISR'ın kurduğu 8 bit bayrağı main görmüyor", "main never sees an 8-bit flag set by the ISR"], true], [["AVR'de main 32 bit sayacı yarım okuyor", "main on AVR reads a 32-bit counter half-updated"], false], [["`sayac++` hem ISR'da hem main'de yapılıyor", "`count++` runs in both ISR and main"], false], [["Peş peşe iki register yazmasından ilki siliniyor", "The first of two register writes is optimised away"], true]], "volatile yalnız erişimin yapılmasını garanti eder. Bölünmezlik için kesme kapatmak ya da atomik tür gerekir.", "volatile only guarantees that the access happens. Indivisibility needs interrupts off or an atomic type."),
Q("`const volatile uint32_t *STATUS` mantıklı mı?", "Does `const volatile uint32_t *STATUS` make sense?", [["Evet: kod yazamaz ama donanım değiştirebilir", "Yes: code may not write it but hardware may change it"], ["Hayır, const ile volatile çelişir", "No, const and volatile contradict"], ["Evet ama yalnız C++'ta", "Yes, but only in C++"], ["Hayır, derlenmez", "No, it does not compile"]], "Salt okunur durum yazmaçları tam olarak böyledir. Mülakatlarda sık sorulur.", "Read-only status registers are exactly this. A frequent interview question."),
Q("`volatile int *p` verildi. `return *p * *p;` kare alır mı?", "Given `volatile int *p`, does `return *p * *p;` compute a square?", [["Garanti değil: iki okumada değer farklı olabilir", "Not guaranteed: the two reads may differ"], ["Evet, her zaman", "Yes, always"], ["Hayır, derlenmez", "No, it does not compile"], ["Evet, volatile ikinci okumayı önler", "Yes, volatile prevents the second read"]], "Önce yerel değişkene al: `int v = *p; return v * v;`", "Copy to a local first: `int v = *p; return v * v;`"),
O("Güvenli bayrak kullanımını diz: ISR yazsın, main tek sefer işlesin.", "Order the safe flag pattern: ISR writes, main handles once.", ["volatile uint8_t yeni_veri = 0;", "ISR(TIMER0_COMPA_vect) { yeni_veri = 1; }", "while (1) {", "    if (yeni_veri) {", "        yeni_veri = 0;", "        veriyi_isle();", "    }", "}"], "Bayrağı işlemden **önce** indir. Sonra indirirsen, işlem sürerken gelen yeni olayı silersin.", "Clear the flag **before** processing. If you clear it after, you erase an event that arrived meanwhile.") ]);
L(t, ["Gizli tür dönüşümleri", "Hidden conversions"],
["Integer promotion, signed/unsigned karşılaştırma, kaydırma.", "Integer promotion, signed/unsigned comparison, shifts."],
["AVR'de `int` 16 bittir. Aynı kod PC'de çalışıp çipte taşabilir.", "`int` is 16-bit on AVR. The same code may work on a PC and overflow on the chip."], [
I("`int`'ten küçük türler işlemden önce `int`'e yükseltilir. `int` ile `unsigned int` karşılaşırsa **unsigned** kazanır, −1 dev bir sayıya döner.", "Types smaller than `int` are promoted to `int` before arithmetic. When `int` meets `unsigned int`, **unsigned** wins and −1 becomes huge."),
W("PC'de (32 bit int) ne basar?", "What does it print on a PC (32-bit int)?", "buyuk", "−1 unsigned'a çevrilir: 4294967295 > 1.", "−1 converts to unsigned: 4294967295 > 1.", { run: 1, c: c`
int a = -1;
unsigned int b = 1;
if (a > b) printf("buyuk");
else       printf("kucuk");` }),
W("Ekrana ne basar?", "What does it print?", "0", "`~x` int'e yükselir: 0xFFFFFFAA. 0xAA'ya eşit değildir. `(uint8_t)~x == 0xAA` yaz.", "`~x` promotes to int: 0xFFFFFFAA, not equal to 0xAA. Write `(uint8_t)~x == 0xAA`.", { run: 1, c: c`
uint8_t x = 0x55;
printf("%d", ~x == 0xAA);` }),
B("AVR'de pil gerilimi saçma çıkıyor. adc = 800. Hatalı satır?", "On AVR the battery voltage is nonsense. adc = 800. Which line?", c`
uint16_t adc = adc_oku();
uint32_t mv;
mv = adc * 5000 / 1024;
uart_print_u32(mv);`, 3, "800 · 5000 = 4.000.000 ve AVR'de işlem 16 bit yapılır; sonuç taşar. mv'nin 32 bit olması yetmez: `(uint32_t)adc * 5000 / 1024`.", "800 · 5000 = 4,000,000 but AVR computes in 16 bits and overflows. A 32-bit destination is not enough: `(uint32_t)adc * 5000 / 1024`."),
Q("AVR'de `1 << 20` neden yanlıştır?", "Why is `1 << 20` wrong on AVR?", [["`1` 16 bit int'tir; 20 kaydırma tanımsız davranıştır", "`1` is a 16-bit int; shifting by 20 is undefined"], ["AVR'de kaydırma komutu yoktur", "AVR has no shift instruction"], ["Sonuç negatif olur ama bit doğrudur", "The result is negative but the bit is right"], ["Yalnız 0'dan 7'ye kadar kaydırılabilir", "You can only shift by 0 to 7"]], "`1UL << 20` yaz. STM32'de de `1 << 31` işaretli taşmadır; `1UL << 31` kullan.", "Write `1UL << 20`. On STM32 `1 << 31` is a signed overflow too; use `1UL << 31`."),
B("Bu döngü hiç bitmiyor. Hangi satır?", "This loop never ends. Which line?", c`
void ters_yaz(const uint8_t *b, uint8_t n) {
    for (uint8_t i = n - 1; i >= 0; i--)
        uart_putc(b[i]);
}`, 2, "İşaretsiz sayı her zaman ≥ 0'dır; 0'dan sonra 255'e döner. `for (uint8_t i = n; i-- > 0; )` kalıbını kullan.", "An unsigned value is always ≥ 0; after 0 it wraps to 255. Use `for (uint8_t i = n; i-- > 0; )`."),
W("Ekrana ne basar?", "What does it print?", "-1 255", "Aynı bitler (0xFF), farklı yorum.", "Same bits (0xFF), different interpretation.", { run: 1, c: c`
int8_t  a = 0xFF;
uint8_t b = -1;
printf("%d %d", a, b);` }) ]);
L(t, ["struct, hizalama, endian", "struct, alignment, endian"],
["Yapıların bellekte gerçekte nasıl durduğu.", "How structures really sit in memory."],
["Struct'ı doğrudan hatta basmak, iki farklı çip arasında bozulur.", "Dumping a struct onto the wire breaks between different chips."], [
I("32 bit bir çipte `uint32_t`, 4'ün katı adreste durmak ister; derleyici araya **padding** koyar. Little-endian çipler (AVR, Cortex-M, x86) düşük baytı önce saklar. Modbus ise yüksek baytı önce yollar.", "On a 32-bit chip a `uint32_t` wants an address divisible by 4, so the compiler inserts **padding**. Little-endian chips (AVR, Cortex-M, x86) store the low byte first. Modbus sends the high byte first."),
W("32 bit ARM ya da PC'de ne basar?", "What does it print on 32-bit ARM or a PC?", "12", "1 + (3 boş) + 4 + 1 + (3 boş) = 12. Büyükten küçüğe dizersen 8 olur.", "1 + (3 pad) + 4 + 1 + (3 pad) = 12. Ordering members large to small gives 8.", { run: 1, c: c`
struct s { uint8_t a; uint32_t b; uint8_t c; };
printf("%d", (int)sizeof(struct s));` }),
W("Little-endian çipte ne basar?", "What does it print on a little-endian chip?", "34 12", "Düşük bayt düşük adreste.", "The low byte sits at the low address.", { run: 1, c: c`
uint16_t v = 0x1234;
uint8_t *p = (uint8_t *)&v;
printf("%02X %02X", p[0], p[1]);` }),
F("Modbus'tan gelen iki baytı (yüksek önce) 16 bit yap.", "Combine two Modbus bytes (high first) into 16 bits.", c`
uint16_t reg = ((uint16_t)buf[‹3›] ‹<<› 8) ‹|› buf[‹4›];`, ["&", ">>", "&&"], "Cevap: ID, fonksiyon, bayt sayısı, sonra veri: buf[3] yüksek, buf[4] düşük. Kaydırarak birleştirmek her endian'da çalışır.", "The reply is ID, function, byte count, then data: buf[3] high, buf[4] low. Shifting works on any endianness."),
B("Cortex-M0'da HardFault veriyor, M4'te çalışıyor. Hangi satır?", "HardFaults on Cortex-M0 but works on M4. Which line?", c`
uint8_t buf[16];
uart_al(buf, 16);
uint32_t id = *(uint32_t *)&buf[1];
isle(id);`, 3, "Hizasız 32 bit erişim: M0 desteklemez. Ayrıca strict aliasing ihlalidir. `memcpy(&id, &buf[1], 4)` kullan.", "An unaligned 32-bit access: M0 cannot do it. It also violates strict aliasing. Use `memcpy(&id, &buf[1], 4)`."),
Q("`__attribute__((packed))` ne kazandırır, neye mal olur?", "What does `__attribute__((packed))` buy and cost?", [["Padding gider; hizasız erişim yavaşlar, üye adresi almak tehlikeli olur", "Padding goes; unaligned access is slower and taking member addresses is risky"], ["Struct otomatik big-endian olur", "The struct becomes big-endian"], ["Yalnız derleme süresi uzar", "Only compile time grows"], ["RAM yerine flash'ta tutulur", "It moves from RAM to flash"]], "packed, endian sorununu çözmez.", "packed does not solve endianness.") ]);

unit(t, "Kesme ve zaman", "Interrupts and time", "ISR, atomiklik, ADC, watchdog", "ISRs, atomicity, ADC, watchdog");
L(t, ["Kesme yazmak", "Writing an ISR"],
["Kısa ISR, bayrak ve donanımın arka planda yaptıkları.", "Short ISRs, flags and what hardware does behind the scenes."],
["ISR içinde `printf` ve `_delay_ms` olmaz.", "No `printf` or `_delay_ms` in an ISR."], [
I("Kesme gelince çip o anki komutu bitirir, dönüş adresini saklar ve vektöre atlar. AVR'de ISR boyunca diğer kesmeler kapalıdır. Kural: **veriyi al, bayrak kaldır, çık**.", "On an interrupt the chip finishes the current instruction, saves the return address and jumps to the vector. On AVR other interrupts stay off during the ISR. Rule: **grab data, set a flag, leave**."),
B("115200 baud'da baytlar kayboluyor. Hangi satır suçlu?", "Bytes are lost at 115200 baud. Which line is guilty?", c`
ISR(USART_RX_vect) {
    uint8_t c = UDR0;
    rb_put(&rx, c);
    printf("geldi: %02X\n", c);
}`, 4, "Bir bayt 87 µs'de gelir. printf ise en az 10 karakter yollar, yani ~900 µs. ISR sürerken gelenler donanımın 2 baytlık tamponunu taşırır.", "A byte arrives every 87 µs. printf sends 10+ characters, about 900 µs, and the 2-byte hardware buffer overruns."),
O("RX kesmesinin adımlarını sırala.", "Order the steps of an RX interrupt.", [["Stop biti alınır, RXC0 bayrağı kalkar", "Stop bit received, RXC0 flag rises"], ["Çip çalışan komutu bitirir", "The CPU finishes the current instruction"], ["PC stack'e yazılır, I biti sıfırlanır", "PC is pushed, the I bit is cleared"], ["ISR, SREG'i ve kullandığı registerları saklar", "The ISR saves SREG and the registers it uses"], ["UDR0 okunur, RXC0 iner", "UDR0 is read, RXC0 drops"], ["reti: dönülür, I biti yeniden 1 olur", "reti: return, the I bit is set again"]], "UDR0'ı okumadan çıkarsan bayrak inmez ve ISR hemen yeniden çağrılır.", "If you leave without reading UDR0 the flag stays up and the ISR fires again at once."),
M("ISR içinde hangilerinden kaçınırsın?", "What do you avoid inside an ISR?", 3, [["`_delay_ms(10)`", "`_delay_ms(10)`"], ["`malloc()`", "`malloc()`"], ["Mutex beklemek", "Waiting on a mutex"], ["Halka tampona bir bayt koymak", "Putting one byte in a ring buffer"], ["Bir sayaç artırmak", "Incrementing a counter"]], "Bekleyen ya da süresi belirsiz her iş main'e/göreve aittir.", "Anything that waits or has unbounded time belongs in main or a task."),
N("Kesme her 100 µs'de geliyor, ISR 30 µs sürüyor. ISR işlemcinin yüzde kaçını yer?", "An interrupt fires every 100 µs and its ISR takes 30 µs. What percent of the CPU does it eat?", 30, 0, "%", "30 / 100. Geri kalan her işin ~1,43 kat uzar.", "30 / 100. Everything else takes about 1.43 times longer."),
Q("`ISR(USART_RX_vetc)` yazdın (harf hatası). Kesme gelince ne olur?", "You wrote `ISR(USART_RX_vetc)` (typo). What happens on the interrupt?", [["Derleyici yalnız uyarır; çip varsayılan işleyiciyle reset vektörüne atlar", "Only a compiler warning; the chip jumps to the reset vector via the default handler"], ["Derleme hatası verir", "It is a compile error"], ["Kesme sessizce yok sayılır", "The interrupt is silently ignored"], ["En yakın adlı ISR çalışır", "The ISR with the closest name runs"]], "“Cihaz bayt gelince baştan başlıyor” belirtisinin nedeni çoğu zaman budur.", "This is often why “the device restarts whenever a byte arrives”.") ]);
L(t, ["Yarış durumu", "Race conditions"],
["Aynı veriye iki yerden dokununca ne kırılır.", "What breaks when two contexts touch the same data."],
["`x++` tek işlem değildir: oku, artır, yaz.", "`x++` is not one operation: read, modify, write."], [
I("Simülasyonda korumasız okumayı izle, sonra `cli()`'yi aç.", "Watch the unguarded read, then enable `cli()`.", { sim: "race" }),
F("32 bit sayacı AVR'de güvenli oku.", "Read the 32-bit counter safely on AVR.", c`
uint32_t millis(void) {
    uint32_t m;
    uint8_t s = ‹SREG›;
    ‹cli()›;
    m = ‹ms›;
    ‹SREG = s›;
    return m;
}`, ["sei()", "PORTB", "reti()"], "Sonda `sei()` yerine eski SREG geri yüklenir; yoksa kesmeleri zaten kapalı olan bir çağıranın kesmelerini açarsın.", "Restore the old SREG instead of calling `sei()`; otherwise you would enable interrupts for a caller that had them off."),
N("ISR 1000, main 1000 kez `sayac++` yaptı. Kesme bir kez, main'in okuma ile yazması arasına girip bir artış yaptı. Sayaç kaç?", "ISR and main each did `count++` 1000 times. Once, the ISR hit between main's read and write and made one increment. Final count?", 1999, 0, "", "main eski değeri geri yazdı ve ISR'ın o tek artışını sildi.", "main wrote back the stale value and erased that one ISR increment."),
B("Ara sıra PB0 kendiliğinden eski haline dönüyor. ISR'da da `PORTB`'nin başka bitleri değişiyor. main'de hangi satır riskli?", "PB0 sometimes reverts by itself. The ISR changes other bits of `PORTB`. Which main line is risky?", c`
uint8_t durum = oku();
if (durum)
    PORTB |= 0x03;
bekle();`, 3, "Oku-değiştir-yaz bölünebilir. ATmega328p'de tek bit `|=` PORTB'de tek `sbi` komutu olur ve atomiktir; iki bitlik maske ise üç komuttur. STM32'de bunun için **BSRR** vardır.", "Read-modify-write can be split. On the ATmega328p a single-bit `|=` on PORTB is one atomic `sbi`, but a two-bit mask takes three instructions. STM32 has **BSRR** for this."),
V("Kesmeleri kapatmadan güvenli mi? (AVR, ISR yazar, main okur, hepsi volatile)", "Safe without disabling interrupts? (AVR, ISR writes, main reads, all volatile)", ["Güvenli", "Safe"], ["Değil", "Unsafe"], [["uint8_t bayrak", true], ["uint16_t sayac", false], [["Tek üretici, tek tüketici, uint8_t head/tail halka tampon", "Single-producer single-consumer ring with uint8_t head/tail"], true], [["Üç alanlı struct", "A three-field struct"], false]], "Cortex-M'de hizalı 32 bit okuma tek komuttur, uint16_t ve uint32_t orada güvenlidir; struct yine değildir.", "On Cortex-M an aligned 32-bit read is one instruction, so uint16_t and uint32_t are fine there; a struct still is not."),
Q("Kritik bölge neden olabildiğince kısa tutulur?", "Why keep critical sections as short as possible?", [["Kapalıyken gelen kesmeler gecikir, gecikme (latency/jitter) artar", "Interrupts arriving meanwhile are delayed, raising latency and jitter"], ["cli() RAM harcar", "cli() uses RAM"], ["Watchdog durur", "The watchdog stops"], ["Derleyici optimizasyonu kapanır", "The optimiser switches off"]], "Aynı türden iki kesme gelirse yalnız biri hatırlanır; bayrak tek bittir.", "If the same interrupt occurs twice only one is remembered; the flag is a single bit.") ]);
L(t, ["ADC okumak", "Reading the ADC"],
["Referans, çözünürlük, saat ve örnekleme.", "Reference, resolution, clock and sampling."],
["Referansın gürültüsü doğrudan ölçümüne biner.", "Noise on the reference lands directly in your reading."], [
I("Bit sayısını ve örnekleme hızını değiştir; sonra sinyali hızlandırıp **aliasing**'i yakala.", "Change bits and sampling rate, then speed up the signal and catch **aliasing**.", { sim: "adc" }),
N("10 bit, Vref 5 V, okunan 614. Gerilim kaç V? (iki ondalık)", "10-bit, Vref 5 V, reading 614. Voltage in V? (two decimals)", 3, .01, "V", "614 · 5 / 1024 = 2,998 V.", "614 · 5 / 1024 = 2.998 V."),
R("AVcc referans (REFS = 01), sağa yaslı, kanal ADC3. ADMUX?", "AVcc reference (REFS = 01), right-adjusted, channel ADC3. ADMUX?", "ADMUX", "REFS1 REFS0 ADLAR - MUX3 MUX2 MUX1 MUX0", 0x43, "REFS0 = 0x40, kanal 3 = 0x03.", "REFS0 = 0x40, channel 3 = 0x03."),
Q("AVR ADC'si 10 bit için 50–200 kHz saat ister. F_CPU 16 MHz. Prescaler?", "The AVR ADC wants a 50–200 kHz clock for 10 bits. F_CPU is 16 MHz. Prescaler?", ["128", "64", "32", "2"], "16 MHz / 128 = 125 kHz. 64 ile 250 kHz olur ve doğruluk düşer.", "16 MHz / 128 = 125 kHz. With 64 it is 250 kHz and accuracy drops."),
O("Tek dönüşümlü okumayı sırala.", "Order a single conversion.", ["ADMUX = (ADMUX & 0xF0) | (ch & 0x0F);", "ADCSRA |= (1 << ADSC);", "while (ADCSRA & (1 << ADSC)) ;", "return ADC;"], "Kanal seç, başlat, bit inene kadar bekle, oku. 13 ADC saati ≈ 104 µs.", "Select channel, start, wait for the bit to drop, read. 13 ADC clocks ≈ 104 µs."),
Q("Kanal değiştirdikten sonraki ilk okuma, önceki kanalın değerine yakın çıkıyor. En olası neden?", "After switching channels the first reading is close to the previous channel. Most likely cause?", [["Kaynak empedansı yüksek, örnekleme kapasitörü yetişemiyor", "High source impedance: the sampling capacitor does not settle"], ["ADC bozuk", "The ADC is broken"], ["Prescaler fazla büyük", "The prescaler is too large"], ["volatile eksik", "Missing volatile"]], "Datasheet 10 kΩ altını önerir. Girişe 100 nF koy, tampon op-amp kullan ya da ilk okumayı at.", "The datasheet recommends under 10 kΩ. Add 100 nF at the input, buffer with an op-amp, or discard the first reading."),
Q("Besleme 5,0 V'tan 4,8 V'a düştü, Vref = AVcc. Sabit 2,5 V giriş artık kaç okunur?", "The supply sags from 5.0 to 4.8 V with Vref = AVcc. What does a constant 2.5 V input read now?", ["533", "512", "491", "1023"], "2,5 / 4,8 · 1024 = 533. Mutlak gerilim ölçeceksen dahili 1,1 V ya da harici referans kullan. Potansiyometre gibi oransal sensörde ise AVcc doğrudur.", "2.5 / 4.8 · 1024 = 533. For absolute voltages use the internal 1.1 V or an external reference. For ratiometric sensors like a pot, AVcc is right.") ]);
L(t, ["Watchdog", "Watchdog"],
["Takılan cihazı insansız kurtarmak.", "Recovering a hung device with nobody around."],
["Yanlış yerden beslenen watchdog, watchdog değildir.", "A watchdog fed from the wrong place is no watchdog."], [
I("Döngüyü kilitle ve ne olduğuna bak.", "Hang the loop and see what happens.", { sim: "wdt" }),
B("Ana döngü kilitlendi ama cihaz resetlenmedi. Hangi satır yüzünden?", "The main loop hung but the device never reset. Which line is why?", c`
ISR(TIMER1_COMPA_vect) {
    tick++;
    wdt_reset();
}
int main(void) {
    wdt_enable(WDTO_1S);
    while (1) { sensor_oku(); motor_sur(); }
}`, 3, "Timer kesmesi, main takılsa da çalışır ve watchdog'u besler. Beslemeyi ana döngünün sonuna, işler gerçekten bittiyse koy.", "The timer ISR keeps running and feeds the dog while main hangs. Feed at the end of the main loop, only once the work is really done."),
Q("RTOS'ta 4 görev var. Watchdog'u nasıl beslersin?", "An RTOS has 4 tasks. How do you feed the watchdog?", [["Her görev “yaşıyorum” biti kaldırır; bekçi görev hepsi varsa besler", "Each task raises an alive bit; a supervisor feeds only if all are set"], ["En yüksek öncelikli görev besler", "The highest-priority task feeds it"], ["Idle görevi besler", "The idle task feeds it"], ["Her görev kendi başına besler", "Every task feeds it independently"]], "Diğer şıklarda bir görev ölse bile besleme sürer.", "In the other options feeding continues even when one task is dead."),
O("Reset sonrası sağlıklı açılışı diz (ATmega328p).", "Order a sane start-up after reset (ATmega328p).", ["uint8_t neden = MCUSR;", "MCUSR = 0;", "wdt_disable();", "if (neden & (1 << WDRF)) hata_kaydet();", "donanim_kur();", "wdt_enable(WDTO_500MS);"], "Watchdog reset'inden sonra WDT açık kalır ve WDRF silinmeden kapatılamaz. Silmezsen cihaz sonsuz reset döngüsüne girer.", "After a watchdog reset the WDT stays on and cannot be disabled until WDRF is cleared. Skip that and you get a reset loop."),
Q("Watchdog 1 s. Kod: SD karta yazma en kötü 1,4 s. En doğru yaklaşım?", "Watchdog is 1 s. Writing the SD card takes 1.4 s worst case. Best approach?", [["Yazmayı parçala ya da süreyi en kötü duruma göre seç", "Split the write, or size the timeout to the worst case"], ["Yazarken watchdog'u kapat", "Disable the watchdog while writing"], ["Beslemeyi SD sürücüsünün bekleme döngüsüne koy", "Feed it in the SD driver's wait loop"], ["Watchdog kullanma", "Do not use a watchdog"]], "Bekleme döngüsünde beslersen, kart takıldığında cihaz da sonsuza dek takılır.", "If you feed in the wait loop, a stuck card hangs the device forever."),
M("Watchdog hangilerini yakalar?", "Which can a watchdog catch?", 2, [["Sonsuz döngüde kalan I2C beklemesi", "An I2C wait stuck in an endless loop"], ["Deadlock yüzünden duran bekçi görev", "A supervisor task stopped by a deadlock"], ["Yanlış hesaplanan motor hızı", "A miscalculated motor speed"], ["Yanlış kalibre edilmiş sensör", "A badly calibrated sensor"]], "Watchdog canlılığı ölçer, doğruluğu değil.", "A watchdog measures liveness, not correctness.") ]);

unit(t, "Protokoller 1", "Protocols 1", "UART, I2C, SPI ve halka tampon", "UART, I2C, SPI and the ring buffer");
L(t, ["UART 1: çerçeve ve baud", "UART 1: frames and baud"],
["Bir baytın telde nasıl göründüğü ve baud hatasının sınırı.", "How a byte looks on the wire and how much baud error is allowed."],
["Hat boşta **1**'dir; veri **LSB önce** gider.", "The line idles **high** and data goes **LSB first**."], [
I("Saat hattı yok; iki taraf hızda anlaşır. Alıcı start kenarında senkronlanıp her biti ortasından örnekler.", "There is no clock line; both sides agree on speed. The receiver syncs on the start edge and samples mid-bit.", { sim: "uart" }),
N("16 MHz, 9600 baud, normal hız (U2X = 0). UBRR0?", "16 MHz, 9600 baud, normal speed (U2X = 0). UBRR0?", 103, 0, "", "16e6 / (16 · 9600) − 1 = 103,17 → 103.", "16e6 / (16 · 9600) − 1 = 103.17 → 103."),
N("115200 baud, 8N1. Saniyede en fazla kaç bayt?", "115200 baud, 8N1. Maximum bytes per second?", 11520, 0, "bayt/s", "Bir bayt 10 bittir: start + 8 + stop.", "One byte takes 10 bits: start + 8 + stop."),
W("Lojik analizörde start'tan sonra bitler sırayla: 1 0 0 0 0 0 1 0. Hangi karakter?", "After the start bit the analyser shows: 1 0 0 0 0 0 1 0. Which character?", "A", "LSB önce: ters çevir → 0100 0001 = 0x41 = 'A'.", "LSB first: reverse → 0100 0001 = 0x41 = 'A'."),
R("Alıcı, verici ve RX kesmesi açık. UCSR0B?", "Receiver, transmitter and RX interrupt enabled. UCSR0B?", "UCSR0B", "RXCIE0 TXCIE0 UDRIE0 RXEN0 TXEN0 UCSZ02 RXB80 TXB80", 0x98, "RXCIE0 | RXEN0 | TXEN0 = 0x98.", "RXCIE0 | RXEN0 | TXEN0 = 0x98."),
Q("16 MHz'te 115200 (U2X = 0) için UBRR 8 → gerçek hız 111111, hata −%3,5. Seri port ara sıra bozuk. En iyi düzeltme?", "At 16 MHz, UBRR 8 for 115200 (U2X = 0) gives 111111, −3.5 % error. The link glitches. Best fix?", [["U2X = 1, UBRR = 16: hata +%2,1'e iner", "U2X = 1, UBRR = 16: error becomes +2.1 %"], ["UBRR = 9 yapmak", "Use UBRR = 9"], ["Parity eklemek", "Add parity"], ["Kabloyu uzatmak", "Use a longer cable"]], "Kesin çözüm 14,7456 MHz gibi bir baud kristali ya da 16 MHz'te tam çıkan 250000 / 500000 baud'dur.", "The clean solution is a baud crystal such as 14.7456 MHz, or 250000 / 500000 baud which divide exactly at 16 MHz."),
M("PC'den hiçbir şey gelmiyor. Mantıklı ilk kontroller?", "Nothing arrives from the PC. Sensible first checks?", 3, [["TX karşı tarafın RX'ine gidiyor mu", "Is TX wired to the other side's RX"], ["GND ortak mı", "Is GND shared"], ["Baud ve 8N1 iki tarafta aynı mı", "Do baud and 8N1 match"], ["Pull-up değeri 4k7 mi", "Is the pull-up 4k7"], ["Slave adresi doğru mu", "Is the slave address right"]], "Pull-up ve adres I2C sorularıdır.", "Pull-ups and addresses are I2C questions.") ]);
L(t, ["I2C 1: adres ve ACK", "I2C 1: address and ACK"],
["İki telle onlarca cihaz.", "Dozens of devices on two wires."],
["Pull-up yoksa hat hiç 1 olamaz.", "Without pull-ups the bus can never go high."], [
I("SDA ve SCL open-drain'dir. Slave'i sök, pull-up'ı büyüt ve hatta ne olduğuna bak.", "SDA and SCL are open-drain. Unplug the slave, raise the pull-up, watch the bus.", { sim: "i2c" }),
N("MPU6050'nin 7 bit adresi 0x68. Okuma için telden geçen adres baytı onluk kaçtır?", "The MPU6050's 7-bit address is 0x68. What decimal address byte goes on the wire for a read?", 209, 0, "", "(0x68 << 1) | 1 = 0xD1 = 209. Yazmada 0xD0.", "(0x68 << 1) | 1 = 0xD1 = 209. For write it is 0xD0."),
O("MPU6050'den tek register okuma sırası.", "Order a single-register read from the MPU6050.", ["START", ["Adres + W, ACK", "Address + W, ACK"], ["Register numarası, ACK", "Register number, ACK"], "REPEATED START", ["Adres + R, ACK", "Address + R, ACK"], ["Veri baytı, master NACK", "Data byte, master NACKs"], "STOP"], "Son bayta master **NACK** der: “yeter, hattı bırak”.", "The master **NACKs** the last byte: “enough, release the bus”."),
Q("IMU'nun datasheet'i “address 0xD0” diyor, kütüphanen 7 bit istiyor. Ne yazarsın?", "The IMU datasheet says “address 0xD0”, your library wants 7 bits. What do you pass?", ["0x68", "0xD0", "0xD1", "0x34"], "0xD0 zaten kaydırılmış hâli. STM32 HAL ise tam tersine kaydırılmış (0xD0) ister.", "0xD0 is already shifted. STM32 HAL, on the other hand, wants the shifted form (0xD0)."),
C("Bu bağlantı çalışmıyor: SCL hiç 1 olamıyor. SDA'da olup SCL'de unutulan parçaya dokun.", "This bus does not work: SCL can never go high. Tap the part SDA has but SCL is missing.", "i2cnopull", "R1", "SDA'da pull-up var, SCL'de yok. Open-drain hat, direnç olmadan 1'e çıkamaz.", "SDA has a pull-up, SCL has none. An open-drain line cannot rise without a resistor."),
Q("Aynı hatta iki tane 0x68 adresli IMU gerekiyor. En basit çözüm?", "You need two IMUs with address 0x68 on one bus. Simplest solution?", [["Birinin AD0 pinini 3V3'e çek: 0x69 olur", "Tie AD0 of one to 3V3: it becomes 0x69"], ["Pull-up'ı ikiye katla", "Double the pull-up"], ["Hızı 400 kHz yap", "Go to 400 kHz"], ["İkisine de aynı anda yaz", "Write to both at once"]], "Adres pini yoksa TCA9548A gibi bir I2C çoklayıcı kullanılır.", "With no address pin, use an I2C multiplexer such as the TCA9548A.") ]);
L(t, ["SPI 1: dört tel", "SPI 1: four wires"],
["Hızlı, basit, tam çift yönlü.", "Fast, simple, full duplex."],
["Okumak için de yazmak zorundasın.", "You must write in order to read."], [
I("Saat darbesi ver ve iki yazmacın yer değiştirmesini izle.", "Pulse the clock and watch the two registers swap.", { sim: "spi" }),
R("SPI açık, master, mod 0, f/16 (SPR = 01). SPCR?", "SPI on, master, mode 0, f/16 (SPR = 01). SPCR?", "SPCR", "SPIE SPE DORD MSTR CPOL CPHA SPR1 SPR0", 0x51, "SPE | MSTR | SPR0 = 0x51.", "SPE | MSTR | SPR0 = 0x51."),
F("Bir bayt gönderip al.", "Transfer one byte.", c`
uint8_t spi_xfer(uint8_t d) {
    ‹SPDR› = d;
    while (!(‹SPSR› & (1 << ‹SPIF›))) ;
    return ‹SPDR›;
}`, ["SPCR", "UDR0", "SPE"], "Aynı register hem yazılır hem okunur, çünkü baytlar yer değiştirir.", "The same register is written and read because the bytes swap."),
B("WHO_AM_I hep 0xFF dönüyor. Hangi satır yanlış yerde?", "WHO_AM_I always returns 0xFF. Which line is in the wrong place?", c`
PORTB &= ~(1 << CS);
spi_xfer(0x75 | 0x80);
PORTB |= (1 << CS);
uint8_t id = spi_xfer(0xFF);`, 3, "CS, okuma bitmeden kalktı; sensör MISO'yu bıraktı ve hat 1'de kaldı. CS iki aktarım boyunca 0 olmalı.", "CS rose before the read; the sensor released MISO and it floated high. CS must stay low across both transfers."),
P("Protokolü ihtiyaca eşle.", "Match the protocol to the need.", [["SPI", ["SD kart, ekran: yüksek hız, kısa mesafe", "SD card, display: high speed, short distance"]], ["I2C", ["8 yavaş sensör, yalnız 2 pin", "8 slow sensors, only 2 pins"]], ["RS-485", ["100 m kablo, gürültülü fabrika", "100 m cable, noisy factory"]], ["CAN", ["Araçta öncelikli, çok düğümlü ağ", "Prioritised multi-node network in a vehicle"]]], "Mülakatta “hangisini, neden?” diye sorulur: hız, mesafe, pin sayısı ve gürültüyle cevap ver.", "Interviewers ask “which and why?”: answer with speed, distance, pin count and noise."),
N("SPI'da 5 slave (hepsine ayrı CS), I2C'de 5 slave. SPI kaç pin fazla ister?", "5 slaves on SPI (separate CS each) versus 5 on I2C. How many more pins does SPI need?", 6, 0, "pin", "SPI: 3 + 5 = 8. I2C: 2.", "SPI: 3 + 5 = 8. I2C: 2.") ]);
L(t, ["Halka tampon", "Ring buffer"],
["ISR ile main arasındaki güvenli köprü.", "The safe bridge between ISR and main."],
["Boyut 2'nin kuvvetiyse `%` yerine `&` yeter.", "If the size is a power of two, `&` replaces `%`."], [
I("Bayt koy, bayt oku, sonra taşır.", "Put bytes, read bytes, then overflow it.", { sim: "ring" }),
F("ISR'ın yazma fonksiyonunu tamamla.", "Complete the ISR-side put.", c`
#define N 64            // 2'nin kuvveti / power of two
uint8_t next = (head + 1) ‹&› (N - 1);
if (next ‹==› ‹tail›) { tasma++; return; }
buf[‹head›] = c;
head = next;`, ["%", "!=", "next"], "Önce veriyi yaz, **sonra** head'i ilerlet. Tersini yaparsan main henüz yazılmamış baytı okur.", "Write the data, **then** advance head. The other way round, main could read a byte not written yet."),
N("N = 64, bir göz boş bırakılıyor. head = 5, tail = 60. Tamponda kaç bayt var?", "N = 64 with one slot kept empty. head = 5, tail = 60. How many bytes are stored?", 9, 0, "bayt", "(5 − 60) & 63 = 9.", "(5 − 60) & 63 = 9."),
N("115200 baud 8N1. main en kötü 8 ms başka işte. Tampon en az kaç bayt saklayabilmeli? (yukarı yuvarla)", "115200 baud 8N1. main may be busy for 8 ms. How many bytes must the buffer hold at least? (round up)", 93, 0, "bayt", "11520 bayt/s · 0,008 = 92,2 → 93. 128'lik tampon seçilir.", "11520 bytes/s · 0.008 = 92.2 → 93. Pick a 128-byte buffer."),
B("Uzun çalışınca veriler karışıyor. N = 100. Hangi satır?", "Data gets scrambled after a while. N = 100. Which line?", c`
#define N 100
static uint8_t buf[N];
uint8_t rb_get(void) {
    uint8_t c = buf[tail];
    tail = (tail + 1) & (N - 1);
    return c;
}`, 5, "`& (N − 1)` yalnız 2'nin kuvvetinde modülodur. 99 = 0b1100011 birçok indeksi atlar. N = 128 yap ya da `%` kullan.", "`& (N − 1)` equals modulo only for powers of two. 99 = 0b1100011 skips many indices. Use N = 128 or `%`."),
Q("`head` ve `tail` neden AVR'de `uint8_t` seçilir?", "Why are `head` and `tail` `uint8_t` on AVR?", [["Tek komutla okunur, kesme kapatmak gerekmez", "They are read in one instruction, so no interrupt lock is needed"], ["uint16_t diziyi indeksleyemez", "uint16_t cannot index an array"], ["volatile yalnız 8 bitte çalışır", "volatile works only on 8 bits"], ["Flash'ta yer kazanmak için", "To save flash"]], "Bedeli: tampon en fazla 256 bayt olur.", "The price: at most a 256-byte buffer.") ]);
}
