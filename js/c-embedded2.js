// Gömülü, ünite 6-10
"use strict";
{
const t = TRACKS[0];
unit(t, "C++ ile gömülü", "Embedded C++", "Class, RAII, şablon ve bedelleri", "Classes, RAII, templates and their costs");
L(t, ["class ve RAII", "class and RAII"],
["Donanımı bir nesneyle temsil etmek ve kaynağı otomatik bırakmak.", "Representing hardware as an object and releasing resources automatically."],
["Gömülü C++'ta genelde exception ve RTTI kapalıdır.", "Embedded C++ usually has exceptions and RTTI disabled."], [
I("**RAII**: kaynağı kurucu alır, yıkıcı bırakır. Fonksiyondan hangi `return` ile çıkarsan çık kilit açılır. Kesme kilidi bunun en güzel örneğidir.", "**RAII**: the constructor acquires, the destructor releases. Whichever `return` you take, the lock opens. An interrupt lock is the best example.", { c: c`
class KesmeKilidi {
    uint8_t s_;
public:
    KesmeKilidi() : s_(SREG) { cli(); }
    ~KesmeKilidi() { SREG = s_; }
};
uint32_t millis() {
    KesmeKilidi k;     // burada kapanır / locks
    return ms;         // çıkışta açılır / unlocks
}` }),
B("Kilit hiç işe yaramıyor. Hangi satır?", "The lock has no effect. Which line?", c`
uint32_t millis() {
    KesmeKilidi();
    return ms;
}`, 2, "İsimsiz geçici nesne satır sonunda ölür; kesmeler hemen açılır. `KesmeKilidi k;` yaz.", "An unnamed temporary dies at the end of the statement, so interrupts reopen at once. Write `KesmeKilidi k;`."),
W("Ekrana ne basar? (C++)", "What does it print? (C++)", "ABba", "Yıkıcılar ters sırada çalışır.", "Destructors run in reverse order.", { cpp: 1, c: c`
struct T {
    char c;
    T(char x) : c(x) { putchar(c); }
    ~T() { putchar(c + 32); }
};
void f() { T a('A'); T b('B'); }
int main() { f(); }` }),
P("C++ kavramını C karşılığına eşle.", "Match the C++ idea to its C counterpart.", [["class Uart { ... }", ["struct + uart_* fonksiyonları", "struct + uart_* functions"]], ["this", ["İlk parametre uart_t *self", "First parameter uart_t *self"]], ["virtual", ["struct içinde fonksiyon pointer'ı", "Function pointer in a struct"]], ["private", ["static, .c dosyasında gizli", "static, hidden in the .c"]]], "C++ çoğu zaman elle yaptığın kalıbı dile taşır.", "C++ mostly turns patterns you do by hand into language features."),
Q("Sınıfa `virtual` fonksiyon eklemek neye mal olur?", "What does adding a `virtual` function cost?", [["Nesne başına bir vptr, sınıf başına vtable, dolaylı çağrı", "A vptr per object, a vtable per class, an indirect call"], ["Yalnız derleme süresi", "Only compile time"], ["Her çağrıda heap ayırma", "A heap allocation per call"], ["Hiçbir şey, sıfır maliyet", "Nothing, zero cost"]], "Seçim derleme anında belliyse şablon kullanıp bu bedeli sıfırlayabilirsin. AVR'de vtable RAM'de de yer kaplar.", "If the choice is known at compile time, a template removes this cost. On AVR the vtable also occupies RAM."),
Q("Pin sınıfını kopyalanamaz yapmak istiyorsun. Nasıl?", "You want a Pin class to be non-copyable. How?", ["`Pin(const Pin&) = delete;`", "`Pin(const Pin&) = default;`", "`const Pin();`", "`static Pin();`"], "Donanımın iki sahibi olmamalı. Atama operatörünü de sil.", "Hardware must not have two owners. Delete the assignment operator as well.") ]);
L(t, ["Kurucular ve ilklendirme", "Constructors and initialisation"],
["Global nesneler ne zaman kurulur, sıra neden önemli.", "When globals are constructed and why order matters."],
["Üyeler, ilk değer listesindeki sırayla değil **tanım sırasıyla** kurulur.", "Members are initialised in **declaration order**, not list order."], [
I("Global nesnelerin kurucuları `main()`'den **önce** çalışır; o anda saat ayarın yapılmamış olabilir. Farklı .cpp dosyalarındaki globallerin sırası ise belirsizdir.", "Constructors of globals run **before** `main()`, when your clock setup may not have happened. The order between different .cpp files is unspecified."),
W("Ekrana ne basar? (C++)", "What does it print? (C++)", "2 1", "Önce `a_`, sonra `b_` kurulur. Parametreler doğru yere gider: a_=2, b_=1. Listenin sırası yalnız uyarı üretir.", "`a_` is initialised first, then `b_`. Values still go where written: a_=2, b_=1. List order only causes a warning.", { cpp: 1, c: c`
struct S {
    int a_, b_;
    S(int x, int y) : b_(x), a_(y) {}
};
int main() { S s(1, 2); printf("%d %d", s.a_, s.b_); }` }),
B("Boyut hep çöp. Hangi satır asıl neden?", "The size is always garbage. Which line is the root cause?", c`
class Tampon {
    uint8_t *veri_;
    size_t   boy_;
public:
    Tampon(size_t n) : boy_(n), veri_(havuz_al(boy_)) {}
};`, 5, "`veri_` önce tanımlı olduğu için önce kurulur ve henüz atanmamış `boy_`'u kullanır. `havuz_al(n)` yaz.", "`veri_` is declared first, so it is initialised first using an unset `boy_`. Write `havuz_al(n)`."),
Q("Global `Uart uart1(115200);` kurucusunda register yazıyor ve seri port sessiz. En olası neden?", "Global `Uart uart1(115200);` writes registers in its constructor and the port is silent. Most likely cause?", [["main'deki saat ayarından önce çalıştı", "It ran before the clock setup in main"], ["Global nesne kurucusu hiç çağrılmaz", "Constructors of globals are never called"], ["115200 int'e sığmaz", "115200 does not fit an int"], ["Kurucular const'tır", "Constructors are const"]], "Kalıp: kurucu yalnız ayarı saklar, donanımı `begin()`/`init()` açar. Arduino'daki `Serial.begin()` bu yüzden var.", "Pattern: the constructor stores settings, `begin()`/`init()` touches hardware. That is why Arduino has `Serial.begin()`."),
Q("`explicit Pwm(int kanal)` içindeki `explicit` neyi önler?", "What does `explicit` in `explicit Pwm(int channel)` prevent?", [["`Pwm` bekleyen fonksiyona yanlışlıkla `5` verilmesini", "Accidentally passing `5` where a `Pwm` is expected"], ["Kurucunun iki kez çağrılmasını", "Calling the constructor twice"], ["Nesnenin kopyalanmasını", "Copying the object"], ["Kalıtımı", "Inheritance"]], "Tek parametreli kurucular varsayılan olarak gizli dönüşüm yapar.", "Single-argument constructors otherwise act as implicit conversions."),
M("Heap yasağı olan projede hangileri kullanılabilir?", "The project bans the heap. Which can you use?", 3, [["std::array<uint8_t, 64>", "std::array<uint8_t, 64>"], ["constexpr fonksiyon", "constexpr function"], ["Placement new + static tampon", "Placement new + a static buffer"], ["std::vector (varsayılan ayırıcı)", "std::vector (default allocator)"], ["std::string (uzun metin)", "std::string (long text)"]], "vector ve uzun string heap ister. Uzun çalışan cihazda parçalanma, günler sonra çöken sistem demektir.", "vector and long strings use the heap. In long-running devices fragmentation means crashes days later.") ]);
L(t, ["Şablon ve constexpr", "Templates and constexpr"],
["Hesabı çipe değil derleyiciye yaptırmak.", "Letting the compiler do the maths instead of the chip."],
["Şablon her farklı parametre için yeni kod üretir: flash şişebilir.", "Each different template argument generates new code, which can bloat flash."], [
I("Boyu derlemede belli olan halka tampon: sıfır heap, yanlış boyda derleme hatası.", "A ring buffer sized at compile time: no heap, and a compile error for a bad size.", { c: c`
template <typename T, uint8_t N>
class Halka {
    static_assert((N & (N - 1)) == 0, "N 2'nin kuvveti olmali");
    T buf_[N];
    volatile uint8_t bas_ = 0, son_ = 0;
public:
    bool koy(T v) {
        uint8_t n = (bas_ + 1) & (N - 1);
        if (n == son_) return false;
        buf_[bas_] = v; bas_ = n;
        return true;
    }
};` }),
F("UBRR'yi derleme anında hesapla ve hatayı denetle.", "Compute UBRR at compile time and check the result.", c`
‹constexpr› uint32_t ubrr(uint32_t f, uint32_t b) {
    return f / (16 * b) - 1;
}
‹static_assert›(ubrr(16000000UL, 9600) ‹==› 103, "baud");`, ["volatile", "assert", "="], "`assert` çalışırken, `static_assert` derlerken bakar.", "`assert` checks at run time, `static_assert` at compile time."),
W("Ekrana ne basar? (C++)", "What does it print? (C++)", "120", "Derleyici özyinelemeyi kendisi açar; çipte yalnız 120 sabiti kalır.", "The compiler unrolls the recursion; only the constant 120 reaches the chip.", { cpp: 1, c: c`
constexpr int f(int n) { return n < 2 ? 1 : n * f(n - 1); }
int main() { constexpr int x = f(5); printf("%d", x); }` }),
Q("`Pin<PORTB_ADR, 5>::set()` şablonunun `digitalWrite(13, HIGH)`'a üstünlüğü?", "Why can a `Pin<PORTB_ADR, 5>::set()` template beat `digitalWrite(13, HIGH)`?", [["Adres ve bit derlemede sabit: tek `sbi` komutuna inebilir", "Address and bit are compile-time constants, so it can become a single `sbi`"], ["RAM'de tablo tuttuğu için", "It keeps a table in RAM"], ["Kesmeleri kapattığı için", "It disables interrupts"], ["Hiç üstünlüğü yok", "It has no advantage"]], "digitalWrite her çağrıda tabloya bakar ve ~50 çevrim harcar.", "digitalWrite does table lookups every call and costs around 50 cycles."),
B("Derlenmiyor. Hangi satır?", "It does not compile. Which line?", c`
template <int N> struct Dizi { int d[N]; };
int main() {
    int n = 8;
    Dizi<4> a;
    Dizi<n> b;
}`, 5, "Şablon parametresi derleme anında bilinmelidir. `constexpr int n = 8;` olsa çalışırdı.", "A template argument must be known at compile time. `constexpr int n = 8;` would work."),
Q("`Halka<uint8_t,64>`, `Halka<uint8_t,128>`, `Halka<uint16_t,64>` kullandın. Flash'ta kaç ayrı sınıf kodu olabilir?", "You used `Halka<uint8_t,64>`, `Halka<uint8_t,128>`, `Halka<uint16_t,64>`. How many separate class codes may end up in flash?", ["3", "1", "2", "0"], "Her birleşim ayrı bir türdür. Ortak kısmı şablonsuz tabana taşımak şişmeyi azaltır.", "Each combination is a distinct type. Moving common code to a non-template base reduces bloat.") ]);
L(t, ["C++ hata avı", "C++ bug hunt"],
["Bu derste yalnız hata var. Mülakat gibi düşün: belirti, neden, çözüm.", "Only bugs in this lesson. Think like an interview: symptom, cause, fix."],
["Kodu yukarıdan aşağı değil, verinin yolunu izleyerek oku.", "Follow the data, not the page order."], [
B("Türetilmiş sürücünün yıkıcısı hiç çalışmıyor, motor açık kalıyor. Hangi satır?", "The derived driver's destructor never runs and the motor stays on. Which line?", c`
struct Surucu {
    virtual void hiz(int v) = 0;
    ~Surucu() {}
};
struct Bldc : Surucu {
    void hiz(int v) override { pwm(v); }
    ~Bldc() { pwm(0); }
};
void kapat(Surucu *s) { delete s; }`, 3, "Taban sınıf pointer'ı ile silinen nesnenin tabanında `virtual ~Surucu()` olmalı. Olmazsa davranış tanımsızdır.", "Deleting through a base pointer needs `virtual ~Surucu()`. Otherwise it is undefined behaviour."),
B("Filtre her çağrıda sıfırlanıyor. Hangi satır?", "The filter resets on every call. Which line?", c`
class Filtre { float y_ = 0; public:
    float guncelle(float x) { return y_ += 0.1f * (x - y_); } };
float isle(Filtre f, float x) {
    return f.guncelle(x);
}`, 3, "`Filtre f` değer ile geçiyor: her çağrıda kopyası güncellenip atılıyor. `Filtre &f` yaz.", "`Filtre f` is passed by value: a copy is updated and discarded. Use `Filtre &f`."),
B("Kesme ile ayarlanan bayrak bazen hiç görülmüyor. Hangi satır?", "A flag set by an interrupt is sometimes never seen. Which line?", c`
class Dugme {
    bool basildi_ = false;
public:
    void isr() { basildi_ = true; }
    bool al() { bool b = basildi_; basildi_ = false; return b; }
};`, 2, "ISR ile paylaşılıyor: `volatile bool` ya da `std::atomic<bool>` olmalı. 5. satırdaki oku-sil ikilisi de ayrıca bölünebilir.", "Shared with an ISR: needs `volatile bool` or `std::atomic<bool>`. The read-then-clear on line 5 can also be split."),
W("Ekrana ne basar? (C++)", "What does it print? (C++)", "TT", "`f(Taban b)` nesneyi dilimler (slicing): yalnız Taban kısmı kopyalanır.", "`f(Taban b)` slices the object: only the base part is copied.", { cpp: 1, c: c`
struct Taban { virtual ~Taban() {} virtual char ad() { return 'T'; } };
struct Alt : Taban { char ad() override { return 'A'; } };
void f(Taban b) { putchar(b.ad()); }
int main() { Alt a; f(a); Taban t = a; putchar(t.ad()); }` }),
B("Bazen çöp basıyor. Hangi satır?", "Sometimes prints garbage. Which line?", c`
const char *durum_yaz(int k) {
    std::string s = "kod:" + std::to_string(k);
    return s.c_str();
}`, 3, "`s` fonksiyon sonunda ölür, c_str() boşa düşer. C'deki yerel dizi hatasının aynısı.", "`s` dies at return and c_str() dangles. The same bug as returning a local array in C."),
O("Yarış durumu olmayan “al ve sil” fonksiyonunu diz.", "Assemble a race-free take-and-clear.", ["bool al() {", "    KesmeKilidi k;", "    bool b = basildi_;", "    basildi_ = false;", "    return b;", "}"], "Kilidi yıkıcı açar; `return`'den önce açmayı unutamazsın.", "The destructor unlocks; you cannot forget it before `return`.") ]);

unit(t, "Protokoller 2", "Protocols 2", "Paket, CRC, Modbus, DMA'lı SPI", "Packets, CRC, Modbus, SPI with DMA");
L(t, ["UART 2: paket ve CRC", "UART 2: packets and CRC"],
["Bayt akışından güvenilir mesaj çıkarmak.", "Getting reliable messages out of a byte stream."],
["UART mesaj sınırı bilmez. Sınırı sen kurarsın.", "UART knows no message boundary. You create it."], [
I("AA | LEN | VERİ | CHK biçimini bayt bayt çöz.", "Parse AA | LEN | DATA | CHK byte by byte.", { sim: "fsm" }),
Q("Yalnız toplama (sum) sağlaması kullanıyorsun. Hangi bozulma kesin kaçar?", "You only use an additive checksum. Which corruption always slips through?", [["İki baytın yer değiştirmesi", "Two bytes swapped"], ["Tek bitin dönmesi", "A single bit flip"], ["Bir baytın 0x00 olması (önceki 0x41)", "One byte becoming 0x00 (was 0x41)"], ["LEN alanının 1 artması", "LEN increasing by 1"]], "Toplama sıraya duyarsızdır. CRC-16 sırayı, tüm tek ve çift bit hatalarını (kısa çerçevede) ve 16 bite kadar patlamaları yakalar.", "Addition ignores order. CRC-16 catches ordering, all 1- and 2-bit errors in short frames and bursts up to 16 bits."),
B("Bozuk bir LEN gelince cihaz çöküyor. Hangi satırdan sonra denetim eksik? Bozuk değerin okunduğu satıra dokun.", "A corrupt LEN crashes the device. Tap the line that accepts the bad value unchecked.", c`
static uint8_t pay[32];
case S_LEN:
    len = b;
    i = 0;
    st = S_DATA;
    break;
case S_DATA:
    pay[i++] = b;
    if (i == len) st = S_CRC;`, 3, "LEN = 200 gelirse `pay` 32 bayttan taşar. `if (b == 0 || b > sizeof pay) { st = S_SOF; break; }`. Dışarıdan gelen uzunluğa asla güvenme.", "LEN = 200 overflows the 32-byte `pay`. `if (b == 0 || b > sizeof pay) { st = S_SOF; break; }`. Never trust a length from outside."),
Q("Veri içinde de 0xAA geçebiliyor. Alıcı ortadan bağlandı. Nasıl toparlar?", "0xAA may also occur in data. The receiver joins mid-stream. How does it recover?", [["Yanlış başlangıçta CRC tutmaz, yeni SOF aranır", "A false start fails CRC, then it hunts for the next SOF"], ["Toparlayamaz, reset gerekir", "It cannot, a reset is required"], ["Parity biti bunu çözer", "The parity bit solves it"], ["Baud otomatik ayarlanır", "The baud adjusts itself"]], "Daha temizi: COBS ya da byte stuffing ile SOF baytını veride hiç bırakmamak, artı zaman aşımı.", "Cleaner: use COBS or byte stuffing so the SOF byte never appears in data, plus a timeout."),
N("Çerçeve: SOF 1, LEN 1, TİP 1, veri 8, CRC 2. 115200 8N1'de kaç µs sürer? (tam sayı)", "Frame: SOF 1, LEN 1, TYPE 1, data 8, CRC 2. How many µs at 115200 8N1? (integer)", 1128.5, 3, "µs", "13 bayt · 10 bit / 115200 = 1128 µs.", "13 bytes · 10 bits / 115200 = 1128 µs."),
O("CRC-16/MODBUS çekirdeğini birleştir.", "Assemble the CRC-16/MODBUS core.", ["uint16_t crc = 0xFFFF;", "while (n--) {", "    crc ^= *p++;", "    for (uint8_t i = 0; i < 8; i++)", "        crc = (crc & 1) ? (crc >> 1) ^ 0xA001 : crc >> 1;", "}", "return crc;"], "0xA001, 0x8005'in ters çevrilmişidir. Modbus CRC'yi **düşük bayt önce** yollar.", "0xA001 is 0x8005 reversed. Modbus sends the CRC **low byte first**.") ]);
L(t, ["I2C 2: takılan hat", "I2C 2: the stuck bus"],
["Sahada karşına çıkan I2C: kilitlenme, pull-up hesabı, clock stretching.", "I2C in the field: lock-ups, pull-up maths, clock stretching."],
["Her bekleme döngüsüne zaman aşımı koy.", "Put a timeout on every wait loop."], [
I("MCU okuma ortasında resetlenirse slave SDA'yı 0'da tutmaya devam eder: hâlâ saat bekliyordur. Çözüm: SCL'ye elle **9 darbe**, sonra STOP.", "If the MCU resets mid-read, the slave keeps SDA low: it is still waiting for clocks. Fix: send **9 manual pulses** on SCL, then a STOP."),
O("Hat kurtarma adımlarını diz.", "Order the bus recovery.", [["I2C çevre birimini kapat, pinleri GPIO open-drain yap", "Disable the I2C peripheral, make the pins open-drain GPIO"], ["SDA 0 mı bak", "Check that SDA is low"], ["SDA 1 olana dek en çok 9 SCL darbesi ver", "Send up to 9 SCL pulses until SDA rises"], ["Elle STOP üret (SCL 1 iken SDA 0→1)", "Create a STOP by hand (SDA rises while SCL is high)"], ["Çevre birimini yeniden kur", "Re-initialise the peripheral"]], "Bu kod, uçan ya da uzaktaki her cihazda olmalı.", "This code belongs in every flying or remote device."),
B("Sensör kablosu kopunca bütün robot donuyor. Hangi satır?", "When the sensor wire breaks the whole robot freezes. Which line?", c`
void twi_start(void) {
    TWCR = (1 << TWINT) | (1 << TWSTA) | (1 << TWEN);
    while (!(TWCR & (1 << TWINT)))
        ;
}`, 3, "Sınırsız bekleme. Süre ya da sayaçla sınırla ve hata kodu döndür.", "An unbounded wait. Limit it by time or count and return an error code."),
N("Hat kapasitansı 200 pF, 400 kHz (tr en çok 300 ns). En büyük pull-up kaç kΩ? tr = 0,8473·R·C (iki ondalık)", "Bus capacitance 200 pF at 400 kHz (tr max 300 ns). Largest pull-up in kΩ? tr = 0.8473·R·C (two decimals)", 1.77, .02, "kΩ", "300e-9 / (0,8473 · 200e-12) = 1770 Ω.", "300e-9 / (0.8473 · 200e-12) = 1770 Ω."),
N("Standart cihaz 3 mA'e kadar 0,4 V'a çekebiliyor. 3,3 V'ta en küçük pull-up kaç Ω? (tam sayı)", "A standard device sinks 3 mA at 0.4 V. Smallest pull-up at 3.3 V in Ω? (integer)", 967, 3, "Ω", "(3,3 − 0,4) / 0,003 = 967 Ω. Değer 967 Ω ile 1,77 kΩ arasında seçilir.", "(3.3 − 0.4) / 0.003 = 967 Ω. So choose between 967 Ω and 1.77 kΩ."),
Q("Slave SCL'yi 0'da tutuyor ama hata yok. Ne oluyor?", "A slave holds SCL low, yet nothing is wrong. What is happening?", [["Clock stretching: “hazır değilim, bekle”", "Clock stretching: “not ready, wait”"], ["Arbitration kaybı", "Arbitration loss"], ["General call", "General call"], ["NACK", "NACK"]], "Bazı masterlar bunu desteklemez ya da hatalı destekler: eski Raspberry Pi'lerin (BCM2835) donanımsal I2C'si bununla ünlüdür.", "Some masters support it badly or not at all: the hardware I2C on older Raspberry Pis (BCM2835) is famous for it.") ]);
L(t, ["SPI 2: mod, hız, DMA", "SPI 2: modes, speed, DMA"],
["Bit kayması, paylaşılan hat ve büyük aktarımlar.", "Bit shifts, shared buses and bulk transfers."],
["Yanlış mod çoğu zaman “bir bit kaymış” veri verir.", "A wrong mode often gives data shifted by one bit."], [
P("Modu CPOL/CPHA ile eşle.", "Match the mode to CPOL/CPHA.", [["Mode 0", "CPOL=0 CPHA=0"], ["Mode 1", "CPOL=0 CPHA=1"], ["Mode 2", "CPOL=1 CPHA=0"], ["Mode 3", "CPOL=1 CPHA=1"]], "Mod = CPOL·2 + CPHA. Mod 0 ve 3'ün ikisi de yükselen kenarda örnekler.", "Mode = CPOL·2 + CPHA. Modes 0 and 3 both sample on the rising edge."),
Q("WHO_AM_I 0x68 olmalı, 0x34 okuyorsun. Ne düşünürsün?", "WHO_AM_I should be 0x68 but you read 0x34. What do you suspect?", [["Bir bit kaymış: CPHA/CPOL yanlış", "Shifted by one bit: wrong CPHA/CPOL"], ["Sensör bozuk", "Dead sensor"], ["CS bağlı değil", "CS not connected"], ["Pull-up eksik", "Missing pull-up"]], "0x68 >> 1 = 0x34. Sayının ikiyle ilişkisi her zaman bit kaymasını düşündürsün.", "0x68 >> 1 = 0x34. A factor of two should always make you think of a bit shift."),
N("240×320 ekran, piksel 16 bit, SPI 40 MHz. Tam kare en az kaç ms? (bir ondalık)", "A 240×320 display, 16 bits per pixel, SPI at 40 MHz. Minimum ms per full frame? (one decimal)", 30.72, .1, "ms", "240·320·16 / 40e6 = 30,7 ms, yani en fazla ~32 kare/s. DMA CPU'yu bu süre boyunca serbest bırakır.", "240·320·16 / 40e6 = 30.7 ms, about 32 fps at best. DMA frees the CPU for that time."),
B("DMA'lı gönderimde ekrana ara sıra çöp geliyor. Hangi satır?", "With DMA the display occasionally shows garbage. Which line?", c`
void yaz(const char *s) {
    uint8_t buf[32];
    size_t n = hazirla(buf, s);
    CS_LOW();
    spi_dma_basla(buf, n);
}`, 2, "Fonksiyon döner ama DMA hâlâ stack'teki `buf`'ı okur. `static` tampon ya da aktarım bitene kadar yaşayan bellek gerekir. CS de DMA bitti kesmesinde kaldırılmalı.", "The function returns while DMA still reads `buf` from the stack. Use a `static` buffer or memory that outlives the transfer. CS must rise in the DMA-complete interrupt."),
Q("DMA “bitti” kesmesinde CS'yi hemen kaldırdın, son bayt bozuk. Neden?", "You raise CS right in the DMA-complete interrupt and the last byte is corrupt. Why?", [["DMA veriyi SPI yazmacına koydu ama son bitler hâlâ telde: BSY'yi bekle", "DMA filled the SPI register but the last bits are still shifting: wait for BSY"], ["DMA öncelik sırası yanlış", "Wrong DMA priority"], ["CS pull-up istiyor", "CS needs a pull-up"], ["SPI modu değişti", "The SPI mode changed"]], "RS-485'te DE'yi erken indirmekle aynı hata: “tampon boş” ile “hat boş” farklıdır.", "Same mistake as dropping DE early on RS-485: “buffer empty” is not “line idle”."),
Q("Aynı SPI hattında SD kart ve IMU var. Birini okurken öteki de cevap veriyor. İlk neye bakarsın?", "An SD card and an IMU share a bus. Both answer when you read one. First check?", [["Açılışta kullanılmayan CS'ler 1'e çekiliyor mu (pull-up)", "Are idle CS lines held high at boot (pull-up)"], ["Baud oranı", "Baud rate"], ["I2C adresleri", "I2C addresses"], ["Watchdog süresi", "Watchdog timeout"]], "Reset anında MCU pinleri girişte yüzer; CS hatlarına 10k pull-up koy.", "At reset MCU pins float as inputs; put 10k pull-ups on CS lines.") ]);
L(t, ["Modbus RTU ve RS-485", "Modbus RTU and RS-485"],
["Fabrikaların ortak dili.", "The shared language of factories."],
["Register verisi yüksek bayt önce, CRC düşük bayt önce.", "Register data is high byte first, CRC low byte first."], [
I("Slave seç, olmayan 4 numarayı dene, sonra DE'yi bırakmayan master'ı gör.", "Pick a slave, try the missing number 4, then see a master that never releases DE.", { sim: "rs485" }),
W("Slave 1'den, 0x0000 adresinden 2 holding register iste. CRC hariç çerçeveyi hex yaz (boşluklu).", "Ask slave 1 for 2 holding registers from 0x0000. Write the frame in hex without CRC (spaces).", ["01 03 00 00 00 02", "010300000002"], "ID 01, fonksiyon 03, adres 00 00, adet 00 02. CRC C4 0B olarak eklenir.", "ID 01, function 03, address 00 00, count 00 02. The CRC adds C4 0B."),
Q("Cevap: `01 83 02 C0 F1`. Ne diyor?", "The reply is `01 83 02 C0 F1`. What does it say?", [["Fonksiyon 03 için hata: geçersiz veri adresi", "Exception for function 03: illegal data address"], ["131 numaralı fonksiyonun verisi", "Data from function 131"], ["CRC hatası", "A CRC error"], ["Slave meşgul", "Slave busy"]], "0x83 = 0x03 | 0x80 istisna demektir; 01 geçersiz fonksiyon, 02 geçersiz adres, 03 geçersiz değer.", "0x83 = 0x03 | 0x80 marks an exception; 01 illegal function, 02 illegal address, 03 illegal value."),
N("9600 baud, 11 bit/karakter. t3.5 kaç ms? (iki ondalık)", "9600 baud, 11 bits per character. t3.5 in ms? (two decimals)", 4.01, .02, "ms", "3,5 · 11 / 9600 = 4,01 ms. 19200 üstünde sabit 1,75 ms önerilir.", "3.5 · 11 / 9600 = 4.01 ms. Above 19200 a fixed 1.75 ms is recommended."),
B("Master cevabın ilk baytlarını kaçırıyor, slave'in gönderdiğinin de son baytı bozuk. Slave kodunda hangi satır?", "The master sees the slave's last byte corrupted. Which line in the slave?", c`
DE_HIGH();
for (uint8_t i = 0; i < n; i++) {
    while (!(UCSR0A & (1 << UDRE0))) ;
    UDR0 = buf[i];
}
DE_LOW();`, 6, "UDRE “tampon boşaldı” demektir, son bayt hâlâ kayıyor. DE'yi indirmeden önce **TXC0** beklenmeli (ve gönderim öncesi TXC0 silinmeli).", "UDRE means the buffer is empty while the last byte is still shifting. Wait for **TXC0** before dropping DE (and clear TXC0 before sending)."),
Q("30 m kabloda ara sıra CRC hatası var. Kısa kabloda yok. İlk ne yaparsın?", "Occasional CRC errors on a 30 m cable, none on a short one. What first?", [["İki uca 120 Ω sonlandırma ve A/B'ye bias kontrolü", "Check 120 Ω termination at both ends and A/B biasing"], ["CRC'yi 32 bite çıkar", "Go to a 32-bit CRC"], ["Her cihaza 120 Ω koy", "Put 120 Ω at every device"], ["t3.5'i kısalt", "Shorten t3.5"]], "Sonlandırma yalnız iki uçta olur. Her cihaza konursa sürücü aşırı yüklenir.", "Terminate only the two ends. At every node it overloads the drivers.") ]);

unit(t, "STM32 ve RTOS", "STM32 and RTOS", "Cortex-M registerları, DMA, FreeRTOS", "Cortex-M registers, DMA, FreeRTOS");
L(t, ["STM32'ye geçiş", "Moving to STM32"],
["AVR'de bildiğinin 32 bit karşılığı.", "The 32-bit counterpart of what you know from AVR."],
["Önce saat! Saati açılmamış çevre biriminin registerları yazılmaz.", "Clock first! A peripheral without its clock ignores register writes."], [
I("AVR'den farklar: her çevre birimine **RCC**'den saat verilir; pin modu 2 bitle seçilir (`MODER`); atomik pin yazma için **BSRR** vardır; kesme önceliği **NVIC**'te ayarlanır (küçük sayı = yüksek öncelik).", "Differences from AVR: each peripheral gets its clock from **RCC**; pin mode takes 2 bits (`MODER`); **BSRR** writes pins atomically; **NVIC** holds interrupt priorities (lower number = more urgent).", { c: c`
RCC->AHB1ENR |= RCC_AHB1ENR_GPIOAEN;
GPIOA->MODER &= ~(3U << (5 * 2));
GPIOA->MODER |=  (1U << (5 * 2));   // PA5 çıkış / output
GPIOA->BSRR   = 1U << 5;            // 1
GPIOA->BSRR   = 1U << (5 + 16);     // 0` }),
P("AVR bilgini STM32'ye taşı (F4).", "Carry your AVR knowledge to STM32 (F4).", [["DDRx", "MODER"], ["PINx", "IDR"], ["UDR0", "USARTx->DR"], ["sei / cli", "__enable_irq / __disable_irq"]], "Kavram aynı, isimler farklı.", "Same ideas, different names."),
B("PA5 hiç kıpırdamıyor. Debugger'da MODER hiç değişmiyor. Hangi satır yanlış?", "PA5 never moves. In the debugger MODER never changes. Which line is wrong?", c`
RCC->APB1ENR |= RCC_AHB1ENR_GPIOAEN;
GPIOA->MODER &= ~(3U << 10);
GPIOA->MODER |=  (1U << 10);
GPIOA->BSRR = 1U << 5;`, 1, "Bit adı AHB1ENR'nin ama yazılan register APB1ENR. GPIOA'ya saat gitmedi, yazmalar boşa düştü.", "The bit belongs to AHB1ENR but APB1ENR is written. GPIOA has no clock, so writes are lost."),
N("PC13'ü 0 yapmak için BSRR'ye yazılacak değer 1U << kaç?", "To drive PC13 low you write 1U << what to BSRR?", 29, 0, "", "Üst 16 bit reset içindir: 13 + 16 = 29.", "The upper 16 bits reset pins: 13 + 16 = 29."),
Q("`BSRR` neden `ODR |=`'den iyidir?", "Why is `BSRR` better than `ODR |=`?", [["Tek yazmadır; araya kesme girse de başka pin bozulmaz", "It is one write; an interrupt cannot corrupt other pins"], ["Daha yüksek akım verir", "It supplies more current"], ["Saat gerektirmez", "It needs no clock"], ["Pull-up'ı da açar", "It also enables the pull-up"]], "`ODR |=` oku-değiştir-yaz'dır, yarış durumuna açıktır.", "`ODR |=` is read-modify-write and open to races."),
N("Timer saati 84 MHz, PSC = 83, ARR = 999. Kesme frekansı kaç Hz?", "Timer clock 84 MHz, PSC = 83, ARR = 999. Interrupt frequency in Hz?", 1000, 0, "Hz", "84e6 / (83+1) / (999+1) = 1000. İkisinde de +1 var.", "84e6 / (83+1) / (999+1) = 1000. Both have +1."),
Q("SysTick önceliği 15, USART1 önceliği 5. SysTick çalışırken USART1 kesmesi gelirse?", "SysTick has priority 15, USART1 has 5. USART1 fires during SysTick. Then?", [["USART1 araya girer (preempt), sonra SysTick sürer", "USART1 preempts, then SysTick resumes"], ["USART1 bekler", "USART1 waits"], ["SysTick iptal edilir", "SysTick is cancelled"], ["HardFault oluşur", "A HardFault occurs"]], "Cortex-M'de küçük sayı daha acildir ve iç içe kesme varsayılandır. AVR'de tersine ISR içinde kesmeler kapalıdır.", "On Cortex-M a lower number is more urgent and nesting is normal. On AVR interrupts are off inside an ISR.") ]);
L(t, ["DMA", "DMA"],
["CPU'yu yormadan veri taşımak.", "Moving data without the CPU."],
["DMA çalışırken tampona dokunma.", "Do not touch the buffer while DMA runs."], [
I("DMA'ya dört şey söylersin: **kaynak, hedef, adet, tetikleyici**. Dairesel modda bitince başa döner; yarı-dolu ve tam-dolu kesmeleriyle tamponun boştaki yarısını işlersin.", "You tell DMA four things: **source, destination, count, trigger**. In circular mode it wraps; half- and full-transfer interrupts let you process the half it is not writing."),
O("ADC + dairesel DMA kurulumunu sırala.", "Order an ADC + circular DMA setup.", [["ADC, DMA ve GPIO saatlerini aç", "Enable ADC, DMA and GPIO clocks"], ["DMA kanalı kapalıyken adres, adet ve modu yaz", "With the channel disabled, write addresses, count and mode"], ["DMA kanalını etkinleştir", "Enable the DMA channel"], ["ADC'de DMA isteğini aç", "Enable the ADC's DMA request"], ["ADC dönüşümünü başlat", "Start the ADC conversions"]], "Kanal açıkken ayar registerları yazılamaz.", "Configuration registers are locked while the channel is enabled."),
N("8 kanal, her biri 10 kHz, 16 bit. DMA'sız kaç kesme/saniye olurdu?", "8 channels at 10 kHz each, 16-bit. How many interrupts per second without DMA?", 80000, 0, "", "80.000. DMA ile 1024 örneklik tamponda saniyede ~156 yarı/tam kesmesine iner.", "80,000. With DMA and a 1024-sample buffer it drops to about 156 half/full interrupts per second."),
Q("Cortex-M7'de (D-Cache açık) DMA'nın yazdığı tamponu okuyorsun, hep eski veri. Neden?", "On a Cortex-M7 with D-Cache on you read a DMA-written buffer and see stale data. Why?", [["CPU önbellekten okuyor; okumadan önce cache invalidate gerek", "The CPU reads its cache; invalidate it before reading"], ["DMA 8 bit çalışıyor", "DMA runs in 8 bits"], ["volatile unutuldu, tek neden bu", "volatile is missing, that alone is the cause"], ["Tampon flash'ta", "The buffer is in flash"]], "volatile önbelleği atlatmaz. Tampon 32 bayta hizalanır ve `SCB_InvalidateDCache_by_Addr` kullanılır ya da bölge MPU ile önbelleksiz yapılır.", "volatile does not bypass the cache. Align the buffer to 32 bytes and use `SCB_InvalidateDCache_by_Addr`, or make the region non-cacheable with the MPU."),
B("Yarı-tampon işleme. Veriler bazen iki farklı ana ait. Hangi satır?", "Half-buffer processing. Samples sometimes mix two moments. Which line?", c`
uint16_t buf[512];
void dma_yari_isr(void) {   // ilk yarı doldu / first half full
    isle(&buf[256], 256);
}
void dma_tam_isr(void) {    // ikinci yarı doldu / second half full
    isle(&buf[256], 256);
}`, 3, "İlk yarı dolunca `&buf[0]` işlenmeli; o an DMA ikinci yarıya yazıyor.", "When the first half is full process `&buf[0]`; DMA is writing the second half right then."),
V("DMA kullanmak mantıklı mı?", "Does DMA make sense here?", ["DMA", "DMA"], ["Gerek yok", "Not needed"], [[["Saniyede bir okunan sıcaklık baytı", "One temperature byte per second"], false], [["2 Mbaud telemetri akışı", "A 2 Mbaud telemetry stream"], true], [["SPI ekrana tam kare basmak", "Pushing full frames to an SPI display"], true], [["Bir LED'i yakmak", "Turning on one LED"], false]], "Kurulum ve hata ayıklama bedeli vardır; sık ve büyük aktarımda kazandırır.", "It costs setup and debugging effort; it pays off for frequent, large transfers.") ]);
L(t, ["FreeRTOS: görev ve kuyruk", "FreeRTOS: tasks and queues"],
["Süper döngüden görevlere.", "From super-loop to tasks."],
["FreeRTOS'ta büyük sayı = yüksek öncelik. NVIC'te tam tersi!", "In FreeRTOS a bigger number is higher priority. NVIC is the opposite!"], [
I("Her görev kendi stack'i olan sonsuz bir döngüdür. Zamanlayıcı, **hazır** olanlar içinde en yüksek öncelikliyi çalıştırır. Bekleyen (blocked) görev CPU harcamaz.", "Each task is an endless loop with its own stack. The scheduler runs the highest-priority **ready** task. A blocked task uses no CPU.", { c: c`
void vImu(void *p) {
    TickType_t son = xTaskGetTickCount();
    for (;;) {
        imu_t d = imu_oku();
        xQueueSend(q, &d, 0);
        vTaskDelayUntil(&son, pdMS_TO_TICKS(10));
    }
}` }),
Q("`vTaskDelay(10)` ile `vTaskDelayUntil(&son, 10)` farkı?", "`vTaskDelay(10)` versus `vTaskDelayUntil(&last, 10)`?", [["Until sabit periyot tutar; Delay, işin süresini periyoda ekler", "Until keeps a fixed period; Delay adds the work time to it"], ["Delay CPU'yu meşgul bekletir", "Delay busy-waits"], ["Until yalnız ISR'da kullanılır", "Until is for ISRs only"], ["Fark yok", "No difference"]], "Kontrol döngüsünde (PID) dt sabit olmalı: DelayUntil.", "A control loop (PID) needs constant dt: use DelayUntil."),
B("Düşük öncelikli görevler hiç çalışmıyor. Hangi satır?", "Lower-priority tasks never run. Which line?", c`
void vHaber(void *p) {          // öncelik 5 / priority 5
    for (;;) {
        if (uxQueueMessagesWaiting(q) > 0) {
            xQueueReceive(q, &m, 0);
            isle(&m);
        }
    }
}`, 3, "Meşgul bekleme: görev hiç bloklanmıyor, CPU'yu yiyor. `xQueueReceive(q, &m, portMAX_DELAY)` ile uyut.", "Busy-waiting: the task never blocks and eats the CPU. Sleep with `xQueueReceive(q, &m, portMAX_DELAY)`."),
F("ISR'dan görevi uyandır.", "Wake a task from an ISR.", c`
void USART1_IRQHandler(void) {
    BaseType_t w = ‹pdFALSE›;
    uint8_t c = USART1->DR;
    ‹xQueueSendFromISR›(q, &c, ‹&w›);
    ‹portYIELD_FROM_ISR›(w);
}`, ["xQueueSend", "portMAX_DELAY", "taskYIELD"], "ISR'da yalnız `...FromISR` sürümleri kullanılır. Yield olmazsa uyanan görev bir sonraki tick'i bekler.", "Only the `...FromISR` versions are allowed in an ISR. Without the yield the woken task waits for the next tick."),
Q("Görev açılıştan 3 gün sonra HardFault. `uxTaskGetStackHighWaterMark` 4 dönüyor. Yorum?", "A task HardFaults after 3 days. `uxTaskGetStackHighWaterMark` returns 4. Your reading?", [["Stack'te en az kalan yer 4 word: taşmanın eşiği", "Only 4 words were ever left: on the edge of overflow"], ["Görev 4 kez çalıştı", "The task ran 4 times"], ["Stack'in %4'ü dolu", "The stack is 4 % full"], ["4 görev var", "There are 4 tasks"]], "Stack'i büyüt ve `configCHECK_FOR_STACK_OVERFLOW = 2` aç.", "Enlarge the stack and set `configCHECK_FOR_STACK_OVERFLOW = 2`."),
N("3 görev: 2 ms/10 ms, 5 ms/50 ms, 20 ms/100 ms. Toplam CPU yükü yüzde kaç?", "3 tasks: 2 ms/10 ms, 5 ms/50 ms, 20 ms/100 ms. Total CPU load in percent?", 50, 0, "%", "%20 + %10 + %20 = %50. Rate monotonic'te 3 görev için güvenli sınır ~%78.", "20 + 10 + 20 = 50 %. The rate-monotonic bound for 3 tasks is about 78 %.") ]);
L(t, ["Mutex ve öncelik terslenmesi", "Mutexes and priority inversion"],
["Paylaşılan kaynak, kilit ve kilidin tuzakları.", "Shared resources, locks and their traps."],
["Mutex sahiplidir; semafor işaret verir.", "A mutex has an owner; a semaphore is a signal."], [
I("Önce mirassız çizelgeyi incele, sonra öncelik mirasını aç.", "Study the timeline without inheritance, then switch it on.", { sim: "rtos" }),
P("Aracı işe eşle.", "Match the tool to the job.", [["Mutex", ["I2C hattını bir anda tek görev kullansın", "Only one task uses the I2C bus"]], [["İkili semafor", "Binary semaphore"], ["ISR, görevi uyandırsın", "ISR wakes a task"]], [["Kuyruk", "Queue"], ["Örnekler sırayla kopyalansın", "Samples copied in order"]], [["Sayan semafor", "Counting semaphore"], ["3 boş tampon havuzu", "A pool of 3 free buffers"]]], "FreeRTOS'ta mutex'te öncelik mirası vardır, ikili semaforda yoktur.", "In FreeRTOS mutexes have priority inheritance, binary semaphores do not."),
B("İki görev birbirini sonsuza dek bekliyor. B görevinde hangi satır sırayı bozuyor?", "Two tasks wait for each other forever. In task B, which line breaks the order?", c`
void A(void) { al(m_i2c); al(m_log); is(); ver(m_log); ver(m_i2c); }
void B(void) {
    al(m_log);
    al(m_i2c);
    is();
    ver(m_i2c); ver(m_log);
}`, 3, "Deadlock: A i2c→log, B log→i2c alıyor. Herkes kilitleri aynı sırayla almalı.", "Deadlock: A takes i2c→log, B takes log→i2c. Everyone must lock in the same order."),
Q("Mutex'i ISR'da almak neden yasak?", "Why can't an ISR take a mutex?", [["ISR bekleyemez ve sahip olacak bir görev değildir", "An ISR cannot block and is not a task that could own it"], ["Mutex RAM'de olduğu için", "Because the mutex is in RAM"], ["Yalnız yavaş olduğu için", "Only because it is slow"], ["Yasak değil", "It is allowed"]], "ISR ile görev arasındaki paylaşımda kritik bölge ya da kuyruk kullanılır.", "Between an ISR and a task use a critical section or a queue."),
Q("`printf` iki görevden çağrılınca satırlar karışıyor. En temiz çözüm?", "Two tasks call `printf` and lines get mixed. Cleanest fix?", [["Mesajları kuyruğa at, tek log görevi bassın", "Queue messages and let one logger task print"], ["Her printf'te kesmeleri kapat", "Disable interrupts around printf"], ["Öncelikleri eşitle", "Make priorities equal"], ["Baud'u artır", "Raise the baud rate"]], "“Kaynağın tek sahibi” kalıbı kilitten daha sağlamdır.", "The “single owner” pattern is sturdier than locking."),
M("Kritik bölge (`taskENTER_CRITICAL`) içinde ne yapılmaz?", "What must you not do in a critical section?", 3, [["`vTaskDelay`", "`vTaskDelay`"], ["Kuyruktan bekleyerek okumak", "Blocking queue receive"], ["Uzun SPI aktarımı", "A long SPI transfer"], ["İki değişkeni takas etmek", "Swapping two variables"], ["Bir sayaç kopyalamak", "Copying a counter"]], "Bekleme yok, uzun iş yok.", "No blocking, no long work.") ]);

unit(t, "İleri seviye", "Advanced", "UART 3, CAN, HardFault, güvenilir firmware", "UART 3, CAN, HardFault, reliable firmware");
L(t, ["UART 3: gürültüde ayakta kalmak", "UART 3: surviving noise"],
["DMA + IDLE, hata bayrakları ve yeniden senkron.", "DMA + IDLE, error flags and resynchronisation."],
["Test masasında çalışan protokol, motor çalışınca sınanır.", "A protocol that works on the bench is tested when the motors start."], [
I("Değişken uzunlukta paket için en verimli kalıp: dairesel DMA sürekli alır, **IDLE** kesmesi “hat sustu” der, sen de DMA sayacından kaç bayt geldiğini hesaplarsın.", "The most efficient pattern for variable-length packets: circular DMA receives constantly, the **IDLE** interrupt says the line went quiet, and the DMA counter tells how many bytes arrived.", { c: c`
size_t yeni = BOY - DMA1_Stream5->NDTR;  // DMA'nın yazdığı yer
while (oku != yeni) {
    ayristir(buf[oku]);
    oku = (oku + 1) % BOY;
}` }),
N("BOY = 256, NDTR = 200, oku = 40. Kaç yeni bayt var?", "BOY = 256, NDTR = 200, read index = 40. How many new bytes?", 16, 0, "bayt", "Yazma yeri = 256 − 200 = 56; 56 − 40 = 16.", "Write position = 256 − 200 = 56; 56 − 40 = 16."),
Q("STM32F4'te motor çalışınca UART kesmesi sonsuza dek tekrar giriyor ve main duruyor. En olası neden?", "On an STM32F4, once the motor runs the UART interrupt re-enters forever and main stops. Most likely cause?", [["ORE/FE hata bayrağı temizlenmiyor", "The ORE/FE error flag is never cleared"], ["Baud çok düşük", "The baud is too low"], ["Stack çok büyük", "The stack is too big"], ["TX pini boşta", "TX is floating"]], "F4'te ORE, önce SR sonra DR okunarak temizlenir. Yalnız RXNE'ye bakan kod bunu atlar.", "On F4, ORE is cleared by reading SR then DR. Code that checks only RXNE misses it."),
P("Belirtiyi nedene eşle.", "Match symptom to cause.", [["Framing error", ["Baud uyumsuz ya da gürültü", "Baud mismatch or noise"]], ["Overrun", ["Baytı zamanında okumadın", "You did not read in time"]], ["Parity error", ["Tek sayıda bit bozuldu", "An odd number of bits flipped"]], ["Break", ["Hat bir çerçeveden uzun 0'da kaldı", "Line low for longer than a frame"]]], "Bu sayaçları ayrı ayrı tut; sahadaki arızayı uzaktan teşhis ettirir.", "Keep separate counters; they let you diagnose field faults remotely."),
O("Zaman aşımlı komut-cevap akışını sırala.", "Order a command/response exchange with timeout.", [["Sıra numarası ekleyip paketi gönder", "Add a sequence number and send"], ["Zamanlayıcıyı başlat", "Start the timer"], ["Cevabın CRC'sini ve sıra numarasını doğrula", "Verify the reply's CRC and sequence number"], ["Süre dolarsa en çok 3 kez yeniden dene", "On timeout retry at most 3 times"], ["Hâlâ yoksa hata durumuna geç (motoru durdur)", "Still nothing: enter the fail state (stop motors)"]], "Sıra numarası olmazsa, geç kalan eski cevap yeni komutun cevabı sanılır.", "Without a sequence number a late old reply is taken as the answer to the new command."),
Q("Aynı “10 cm ilerle” komutu, ACK kaybolduğu için iki kez geldi. Robotun iki kez ilerlememesi için?", "“Move 10 cm” arrives twice because the ACK was lost. How do you avoid moving twice?", [["Aynı sıra numarasını gören alıcı işlemez, yalnız ACK'i tekrarlar", "On a repeated sequence number the receiver skips the action and re-sends the ACK"], ["CRC'yi güçlendirmek", "A stronger CRC"], ["Baud'u düşürmek", "Lower the baud"], ["Komutu iki kez göndermemek mümkün, ACK'i kaldır", "Remove the ACK"]], "Buna idempotent tasarım denir. “x = 10'a git” gibi mutlak komut da aynı işi görür.", "This is idempotent design. An absolute command such as “go to x = 10” also works.") ]);
L(t, ["CAN", "CAN"],
["Araç ve insansız sistemlerin omurga ağı.", "The backbone network of vehicles and unmanned systems."],
["Küçük ID = yüksek öncelik.", "Lower ID = higher priority."], [
I("İki düğüm aynı anda konuşursa kim kazanır? ID'leri değiştir.", "Who wins when two nodes talk at once? Change the IDs.", { sim: "can" }),
Q("CAN'de “alıcı adresi” nerede?", "Where is the “receiver address” in CAN?", [["Yok: ID mesajın anlamını taşır, isteyen filtreyle alır", "There is none: the ID says what the message means and nodes filter"], ["ID'nin son 4 biti", "The last 4 bits of the ID"], ["Veri alanının ilk baytı", "The first data byte"], ["ACK alanı", "The ACK field"]], "ROS topic'lerine benzer: yayıncı kimin dinlediğini bilmez.", "Like ROS topics: the publisher does not know who listens."),
N("Klasik CAN çerçevesi en çok kaç bayt veri taşır?", "How many data bytes fit in a classic CAN frame?", 8, 0, "bayt", "CAN FD'de 64.", "64 in CAN FD."),
Q("Tek düğümle test ediyorsun, gönderim hep hata veriyor. Neden?", "You test with a single node and every transmission errors. Why?", [["ACK bitini çekecek ikinci düğüm yok", "There is no second node to drive the ACK bit"], ["ID çok büyük", "The ID is too big"], ["Pull-up eksik", "Missing pull-up"], ["CAN tek başına yalnız alır", "CAN alone can only receive"]], "Tek kart için loopback modu kullan.", "Use loopback mode on a single board."),
N("Hat boşta, güç kapalı. CANH ile CANL arasında ölçtüğün direnç kaç Ω olmalı?", "Bus idle and unpowered. What resistance in Ω should you measure between CANH and CANL?", 60, 1, "Ω", "İki uçta 120 Ω paralel. 120 okursan bir sonlandırma eksik, 40 okursan bir fazla.", "Two 120 Ω in parallel. 120 means one terminator is missing, 40 means one too many."),
Q("“Bus-off” durumu nedir?", "What is the “bus-off” state?", [["Hata sayacı 255'i aşan düğüm kendini hattan çeker", "A node whose error counter passes 255 removes itself from the bus"], ["Hattın enerjisi kesilir", "The bus loses power"], ["Bütün düğümler uyur", "All nodes sleep"], ["Yüksek öncelikli mesaj hattı kapatır", "A high-priority message closes the bus"]], "Bozuk düğümün ağı kilitlemesini önler. Yazılımın kontrollü geri dönüş yapması gerekir.", "It stops a faulty node from jamming the network. Software must recover it in a controlled way.") ]);
L(t, ["HardFault avı", "Hunting HardFaults"],
["Çöken çipin son sözünü okumak.", "Reading the last words of a crashed chip."],
["Sonsuz döngülü boş HardFault_Handler, delili yok eder.", "An empty endless HardFault_Handler destroys the evidence."], [
I("Cortex-M hata anında R0-R3, R12, LR, **PC**, xPSR'ı stack'e iter. PC'yi `addr2line -e fw.elf 0x0800xxxx` ile kaynak satırına çevirirsin. **CFSR** ise hatanın türünü söyler.", "On a fault the Cortex-M pushes R0-R3, R12, LR, **PC**, xPSR. Turn the PC into a source line with `addr2line -e fw.elf 0x0800xxxx`. **CFSR** tells the fault type."),
O("HardFault incelemesini sırala.", "Order the investigation.", [["LR'nin 2. bitine bak: MSP mi PSP mi", "Check bit 2 of LR: MSP or PSP"], ["Stack'ten PC ve LR'yi oku", "Read PC and LR from the stack"], ["CFSR ve BFAR'ı oku", "Read CFSR and BFAR"], ["addr2line ile satırı bul", "Find the line with addr2line"], ["O satırdaki pointer'ın nereden geldiğini izle", "Trace where that pointer came from"]], "Çöken satır genelde kurbandır, suçlu daha önce belleği bozandır.", "The crashing line is usually the victim; the culprit corrupted memory earlier."),
P("CFSR bitini anlamına eşle.", "Match the CFSR bit to its meaning.", [["PRECISERR", ["Geçersiz adres, BFAR'da yazılı", "Bad address, held in BFAR"]], ["UNALIGNED", ["Hizasız erişim", "Unaligned access"]], ["DIVBYZERO", ["Sıfıra bölme (tuzak açıksa)", "Divide by zero (if trapped)"]], ["INVSTATE", ["Thumb biti 0: bozuk fonksiyon pointer'ı", "Thumb bit 0: bad function pointer"]]], "INVSTATE sıklıkla NULL ya da ezilmiş callback demektir.", "INVSTATE often means a NULL or overwritten callback."),
B("Hata `uart_isr` içindeki callback'te çıkıyor ama suçlu bu kod. Hangi satır?", "The fault shows up in the callback in `uart_isr`, but the culprit is here. Which line?", c`
struct { char ad[8]; void (*cb)(uint8_t); } dev;
void ad_ver(const char *s) {
    strcpy(dev.ad, s);
}
ad_ver("imu_onsol");`, 3, "\"imu_onsol\" 9 karakter + '\\0' = 10 bayt: `cb`'nin ilk iki baytı ezildi. `snprintf(dev.ad, sizeof dev.ad, \"%s\", s)` kullan.", "\"imu_onsol\" is 9 characters + '\\0' = 10 bytes: the first two bytes of `cb` got overwritten. Use `snprintf(dev.ad, sizeof dev.ad, \"%s\", s)`."),
Q("Hata yalnız debugger bağlı değilken oluyor. İlk şüphen?", "The bug only appears without the debugger. First suspicion?", [["Zamanlama: açılışta beslemenin/sensörün hazır olmaması", "Timing: supply or sensor not ready at power-up"], ["Derleyici hatası", "A compiler bug"], ["Flash ömrü", "Flash wear"], ["Debugger'ın gerilimi", "The debugger's voltage"]], "Debugger açılışı geciktirir ve yarışları gizler. Sensör datasheet'indeki “start-up time”a bak. Semihosting açık kalmış printf de bu belirtiyi verir.", "The debugger delays start-up and hides races. Check the sensor's start-up time. A printf left on semihosting shows the same symptom."),
Q("Bir değişken kendiliğinden bozuluyor ama nerede yazıldığını bulamıyorsun. En hızlı araç?", "A variable gets corrupted and you cannot find who writes it. Fastest tool?", [["Data watchpoint: o adrese yazılınca dur", "Data watchpoint: halt on a write to that address"], ["Her satıra printf", "printf on every line"], ["-O0 ile derlemek", "Building with -O0"], ["Çipi değiştirmek", "Swapping the chip"]], "GDB'de `watch degisken`. Cortex-M'de DWT birimi bunu donanımla, yavaşlatmadan yapar.", "`watch variable` in GDB. The Cortex-M DWT unit does it in hardware with no slowdown.") ]);
L(t, ["Bootloader ve güvenilir firmware", "Bootloaders and reliable firmware"],
["Sahada güncellenen, hatada güvenli duruma geçen yazılım.", "Software that updates in the field and fails safe."],
["Güncelleme sırasında enerji kesilebilir. Tasarım bundan başlar.", "Power can fail mid-update. The design starts there."], [
I("İki bölümlü (A/B) düzende yeni sürüm boş bölüme yazılır, CRC/imza doğrulanır, bayrak değişir. Yeni sürüm kendini “sağlam” işaretlemezse eskisine dönülür.", "In an A/B layout the new image goes into the idle slot, its CRC/signature is verified and a flag flips. If the new image does not mark itself healthy, the old one returns."),
O("Uygulamaya atlayan bootloader adımlarını sırala (Cortex-M).", "Order the bootloader's jump to the app (Cortex-M).", [["Uygulamanın CRC'sini doğrula", "Verify the app's CRC"], ["Kesmeleri ve SysTick'i kapat, çevre birimlerini sıfırla", "Disable interrupts and SysTick, reset peripherals"], ["SCB->VTOR'u uygulamanın vektör tablosuna ayarla", "Point SCB->VTOR at the app's vector table"], ["MSP'yi tablonun ilk kelimesinden yükle", "Load MSP from the table's first word"], ["İkinci kelimedeki reset işleyicisine atla", "Jump to the reset handler in the second word"]], "VTOR'u unutursan uygulamanın ilk kesmesi bootloader'ın tablosuna gider.", "Forget VTOR and the app's first interrupt lands in the bootloader's table."),
Q("Drone'da kumanda bağlantısı koptu. Firmware ne yapmalı?", "A drone loses its radio link. What should firmware do?", [["Zaman aşımıyla önceden tanımlı güvenli davranışa geçmeli", "Time out into a predefined safe behaviour"], ["Son komutu sürdürmeli", "Keep executing the last command"], ["Sonsuza dek bağlantı beklemeli", "Wait forever for the link"], ["Hemen motorları kesmeli, her durumda", "Always cut the motors at once"]], "Yerdeki araçta “dur” güvenlidir, havadakinde değildir. Güvenli durum sisteme göre tanımlanır.", "“Stop” is safe on the ground, not in the air. The safe state depends on the system."),
V("MISRA C ruhuna uygun mu?", "In the spirit of MISRA C?", ["Uygun", "Fine"], ["Uygun değil", "Not fine"], [[["`malloc` ile her pakete bellek ayırmak", "`malloc` for every packet"], false], [["Her `switch`'e `default` koymak", "A `default` in every `switch`"], true], [["Özyinelemeli fonksiyon", "A recursive function"], false], [["`uint16_t` gibi boyutu belli türler", "Fixed-size types such as `uint16_t`"], true]], "Amaç öngörülebilirlik: bellek ve süre önceden hesaplanabilmeli.", "The aim is predictability: memory and time must be computable in advance."),
B("Güncellemeden sonra ayarlar rastgele. Hangi satır eksik denetimin yeri?", "After an update settings are random. Which line lacks a check?", c`
typedef struct { uint16_t surum; float kp, ki; uint16_t crc; } ayar_t;
ayar_t a;
void ayar_yukle(void) {
    eeprom_read_block(&a, 0, sizeof a);
    pid_kur(a.kp, a.ki);
}`, 5, "Okunan veri doğrulanmadan kullanılıyor. Önce `surum` ve `crc` denetlenmeli, tutmazsa varsayılanlar yüklenmeli.", "Data is used unverified. Check `surum` and `crc` first and fall back to defaults."),
Q("Kod gözden geçirmede `while (!(SPI1->SR & SPI_SR_RXNE));` gördün. Ne yazarsın?", "In a review you see `while (!(SPI1->SR & SPI_SR_RXNE));`. What do you comment?", [["Zaman aşımı yok; donanım hatasında sistem kilitlenir", "No timeout; a hardware fault hangs the system"], ["volatile eksik", "volatile is missing"], ["Noktalı virgül hatası, derlenmez", "Stray semicolon, will not compile"], ["Sorun yok", "Looks good"]], "SR zaten volatile tanımlıdır. Sınırsız her döngü soru işaretidir.", "SR is already volatile. Every unbounded loop is a question mark.") ]);

unit(t, "Garip kod okuma", "Reading odd code", "Kısa ama açık seçik olmayan kodlar", "Short code that hides its meaning");
L(t, ["Garip kod 1: tek satırlıklar", "Odd code 1: one-liners"],
["Değişken adları anlamsız. Ne yaptığını sen çözeceksin.", "Variable names mean nothing. You work out what it does."],
["Küçük bir sayıyla elle çalıştır.", "Run it by hand with a small number."], [
Q("Bu fonksiyon ne döndürür?", "What does this return?", [["n'deki 1 bitlerinin sayısını", "The number of 1 bits in n"], ["n'in log2'sini", "log2 of n"], ["n'deki en düşük 1 bitin yerini", "The position of the lowest set bit"], ["n'in basamak sayısını", "The digit count of n"]], "`n & (n-1)` her turda en düşük 1 biti siler.", "`n & (n-1)` clears the lowest set bit each round.", { c: c`
int f(unsigned n) {
    int c = 0;
    for (; n; n &= n - 1) c++;
    return c;
}` }),
Q("Bu makro ne sınar?", "What does this macro test?", [["x, 2'nin kuvveti mi", "Whether x is a power of two"], ["x çift mi", "Whether x is even"], ["x sıfır mı", "Whether x is zero"], ["x negatif mi", "Whether x is negative"]], "Halka tampon boyunu denetlerken gördün.", "You saw this checking ring buffer sizes.", { c: c`
#define M(x) ((x) && !((x) & ((x) - 1)))` }),
W("Ekrana ne basar?", "What does it print?", "7 3", "Klasik XOR takası.", "The classic XOR swap.", { run: 1, c: c`
int a = 3, b = 7;
a ^= b; b ^= a; a ^= b;
printf("%d %d", a, b);` }),
Q("`((x) + 3) & ~3` ne yapar?", "What does `((x) + 3) & ~3` do?", [["x'i 4'ün katına yukarı yuvarlar", "Rounds x up to a multiple of 4"], ["x'e 3 ekler", "Adds 3 to x"], ["x'in son 3 bitini siler", "Clears the last 3 bits"], ["x'i 4'e böler", "Divides x by 4"]], "Bellek ayırıcılarda hizalama için kullanılır.", "Used for alignment in allocators."),
W("Ekrana ne basar?", "What does it print?", "dlrow", "p sona gider, sonra geri gelerek basar.", "p walks to the end, then prints backwards.", { run: 1, c: c`
const char *s = "world", *p = s;
while (*p) p++;
while (p != s) putchar(*--p);` }),
W("Ekrana ne basar?", "What does it print?", "c", "`2[s]`, `s[2]` ile aynıdır: ikisi de *(s + 2).", "`2[s]` equals `s[2]`: both are *(s + 2).", { run: 1, c: c`
const char *s = "abcd";
putchar(2[s]);` }) ]);
L(t, ["Garip kod 2: pointer ve tablo", "Odd code 2: pointers and tables"],
["Fonksiyon tabloları, struct hileleri, X-macro.", "Function tables, struct tricks, X-macros."],
["Önce türleri çöz, sonra akışı.", "Decode the types first, then the flow."], [
W("Ekrana ne basar?", "What does it print?", "15", "Tablodan sırayla topla, çarp, çıkar: ((2+3)·4)−5 = 15.", "Add, multiply, subtract from the table: ((2+3)·4)−5 = 15.", { run: 1, c: c`
int ad(int a, int b) { return a + b; }
int ml(int a, int b) { return a * b; }
int sb(int a, int b) { return a - b; }
int (*t[])(int, int) = { ad, ml, sb };
int r = 2;
for (int i = 0; i < 3; i++) r = t[i](r, i + 3);
printf("%d", r);` }),
Q("`offsetof` benzeri bu ifade ne verir?", "What does this offsetof-like expression give?", [["b üyesinin struct başından bayt uzaklığını", "The byte distance of member b from the start"], ["b'nin değerini", "The value of b"], ["NULL pointer hatası", "A NULL dereference crash"], ["struct boyunu", "The struct's size"]], "Bellek okunmaz, yalnız adres hesaplanır. `container_of` da bunun üstüne kurulur. Kodda standart `offsetof`'u kullan.", "No memory is read, only an address computed. `container_of` builds on this. Use the standard `offsetof` in real code.", { c: c`
((size_t)&((struct s *)0)->b)` }),
W("Ekrana ne basar?", "What does it print?", "2 HATA", "X-macro, aynı listeden hem enum hem metin üretir; ikisi hiç ayrışmaz.", "An X-macro produces both the enum and the strings from one list, so they never drift apart.", { run: 1, c: c`
#define LISTE X(BOS) X(CALIS) X(HATA)
#define X(n) S_##n,
enum { LISTE };
#undef X
#define X(n) #n,
const char *ad[] = { LISTE };
#undef X
printf("%d %s", S_HATA, ad[S_HATA]);` }),
W("Ekrana ne basar?", "What does it print?", "3 40", "`a + 1` ikinci satırın adresidir; `*(a + 1)` ilk elemanın adresi; `[0]` 40. sizeof oranı satır sayısını verir.", "`a + 1` is the second row; `*(a + 1)` its first element's address; `[0]` is 40. The sizeof ratio counts the rows.", { run: 1, c: c`
int a[3][3] = {{10,20,30},{40,50,60},{70,80,90}};
printf("%d %d", (int)(sizeof a / sizeof *a), (*(a + 1))[0]);` }),
Q("Bu bildirim nedir?", "What is this declaration?", [["int alıp void dönen fonksiyona pointer alan ve aynısını dönen fonksiyon", "A function taking an int and a handler pointer, returning a handler pointer"], ["Fonksiyon pointer dizisi", "An array of function pointers"], ["İki parametreli void fonksiyon", "A void function with two parameters"], ["Geçersiz C", "Invalid C"]], "typedef ile: `typedef void (*h_t)(int); h_t signal(int, h_t);`", "With a typedef: `typedef void (*h_t)(int); h_t signal(int, h_t);`", { c: c`
void (*signal(int s, void (*h)(int)))(int);` }),
B("Komut tablosu bazen çöküyor. Hangi satır?", "The command table sometimes crashes. Which line?", c`
static void (*const kom[])(void) = { dur, ileri, geri };
void calistir(uint8_t k) {
    kom[k]();
}`, 3, "`k` denetlenmiyor. `if (k < sizeof kom / sizeof *kom)` ekle; hattan gelen indekse güvenme.", "`k` is unchecked. Add `if (k < sizeof kom / sizeof *kom)`; never trust an index from the wire.") ]);
L(t, ["Garip kod 3: gömülü bulmacalar", "Odd code 3: embedded puzzles"],
["Gerçek firmware'de göreceğin sıkışık kodlar.", "Compact code you will meet in real firmware."],
["“Neden böyle yazılmış?” sorusu, “ne yapıyor?” kadar önemli.", "“Why written this way?” matters as much as “what does it do?”"], [
Q("Bu kod ne yapıyor?", "What does this do?", [["x'in üstel ortalamasını alır: a += (x − a)/8", "An exponential average: a += (x − a)/8"], ["x'i 8 ile çarpar", "Multiplies x by 8"], ["Son 8 örneğin medyanı", "The median of 8 samples"], ["Taşma denetimi", "An overflow check"]], "`acc` değerin 8 katını tutar, böylece kesir kaybolmaz. Bölme ve dizi yok: küçük çip için ideal alçak geçiren filtre.", "`acc` holds 8 times the value so fractions survive. No division, no array: an ideal low-pass for small chips.", { c: c`
static uint16_t acc;
uint16_t f(uint16_t x) {      // x: 10 bit
    acc += x - (acc >> 3);
    return acc >> 3;
}` }),
W("Yukarıdaki filtreye boşken (acc = 0) iki kez 80 verildi. İkinci dönüş değeri kaç?", "Starting from acc = 0, the filter above gets 80 twice. What is the second return value?", "18", "1: acc = 80 → 10. 2: acc = 80 + 80 − 10 = 150 → 18.", "1: acc = 80 → 10. 2: acc = 80 + 80 − 10 = 150 → 18.", { run: 1, c: c`
uint16_t acc = 0;
uint16_t f(uint16_t x) { acc += x - (acc >> 3); return acc >> 3; }
f(80);
printf("%d", f(80));` }),
Q("Bu `do { } while (0)` neden var?", "Why the `do { } while (0)`?", [["Makro, `if (x) LOG(); else` içinde de tek deyim gibi davransın diye", "So the macro acts as one statement even in `if (x) LOG(); else`"], ["Döngüyü bir kez döndürüp zaman kazanmak için", "To gain time by looping once"], ["Derleyici optimizasyonunu kapatmak için", "To disable optimisation"], ["volatile yerine", "Instead of volatile"]], "Süslü parantez tek başına `else`'ten önceki noktalı virgülde kırılır.", "Bare braces break on the semicolon before `else`.", { c: c`
#define LOG(s) do { uart_puts(s); uart_puts("\r\n"); } while (0)` }),
Q("Butonu 1 ms'de bir okuyan bu kod ne zaman 1 döner?", "Called every 1 ms, when does this return 1?", [["7 okuma üst üste basılı olunca, basış başına bir kez", "After 7 consecutive pressed reads, once per press"], ["Her okumada", "On every read"], ["Buton bırakılınca", "On release"], ["Hiçbir zaman", "Never"]], "0x80: önce bir “basılı değil”, sonra yedi “basılı” görüldü (aktif düşük). Yani 1000 0000 desenini tam bir kez yakalar; 7 ms kararlı basış.", "0x80 means one released read followed by seven pressed reads (active low). The pattern occurs exactly once per press.", { c: c`
static uint8_t h = 0xFF;
int bas(void) {
    h = (h << 1) | (PIND >> 2 & 1);
    return h == 0x80;
}` }),
W("Ekrana ne basar?", "What does it print?", "0x3412", "Bayt takası (htons).", "A byte swap (htons).", { run: 1, c: c`
uint16_t x = 0x1234;
x = (uint16_t)((x << 8) | (x >> 8));
printf("0x%04X", x);` }),
Q("Bu döngü neyi bekler?", "What does this loop wait for?", [["Bayrak kalkana dek ya da ~N tur dolana dek; sonra hatayı ayırt eder", "The flag or about N rounds, then it can tell the error apart"], ["Tam N mikrosaniye", "Exactly N microseconds"], ["Sonsuza dek bayrağı", "The flag, forever"], ["Kesmenin bitmesini", "The end of an interrupt"]], "Tur sayısı saate ve optimizasyona bağlıdır; kesin süre gerekiyorsa timer kullan.", "The round count depends on clock and optimisation; use a timer for exact time.", { c: c`
uint16_t n = N;
while (!(TWCR & _BV(TWINT)) && --n) ;
if (!n) return -1;` }) ]);
L(t, ["Bitirme: arızalı robot", "Final: the broken robot"],
["Tek bir robotun altı arızası. Her biri önceki ünitelerden.", "Six faults of one robot, each from an earlier unit."],
["Belirtiden nedene git; tahmin etme, eleyerek daralt.", "Go from symptom to cause; eliminate, do not guess."], [
Q("Robot 65,5 saniyede bir kısa süre duruyor. Zaman hesabı: `uint16_t ms`. Neden?", "The robot pauses every 65.5 s. Time is kept in `uint16_t ms`. Why?", [["65536'da taşıyor ve `ms > son + 100` yanlış oluyor", "It wraps at 65536 and `ms > last + 100` turns false"], ["Watchdog 65 s'ye kurulu", "The watchdog is set to 65 s"], ["Pil koruması", "Battery protection"], ["UART tamponu", "The UART buffer"]], "Periyot 2^16 ms = 65,536 s: sayının kendisi nedeni söylüyor.", "The period 2^16 ms = 65.536 s names the cause."),
B("Motor sağa dönerken bazen aniden ters güç veriyor. Hangi satır?", "While turning, the motor sometimes jerks in reverse. Which line?", c`
int8_t hiz_hesapla(int16_t hedef, int16_t olcum) {
    int16_t u = 3 * (hedef - olcum);
    return u;
}`, 3, "150 gibi bir değer int8_t'ye sığmaz ve −106 olur. Önce ±127'ye sınırla (saturate).", "150 does not fit int8_t and becomes −106. Saturate to ±127 first."),
Q("Yalnız motorlar çalışınca STM32 resetleniyor. RCC->CSR'de BORRSTF set. Sıradaki adım?", "The STM32 resets only when motors run. RCC->CSR shows BORRSTF. Next step?", [["Osiloskopla 3V3 hattındaki çöküşe bak, beslemeyi ayır/kondansatör ekle", "Scope the 3V3 rail for sag, separate the supply or add capacitance"], ["Watchdog süresini uzat", "Extend the watchdog"], ["Kesme önceliklerini değiştir", "Change interrupt priorities"], ["Kodu -O0 derle", "Compile with -O0"]], "Brown-out: besleme eşik altına düştü. Reset nedenini okumak saatlerce yazılım aramayı önler.", "Brown-out: the supply fell below the threshold. Reading the reset cause saves hours of software hunting."),
W("`HAL_I2C_Master_Transmit(&h, 0x68, ...)` hep NACK alıyor. Sensörün 7 bit adresi 0x68. HAL'e hex ne verilmeli?", "You call `HAL_I2C_Master_Transmit(&h, 0x68, ...)` and get a NACK. The 7-bit address is 0x68. What hex should HAL get?", ["0xD0", "D0"], "HAL kaydırılmış adres ister: 0x68 << 1 = 0xD0. 0x68 verince telde 0x34 adresi görünür.", "HAL wants the shifted address: 0x68 << 1 = 0xD0. Passing 0x68 puts address 0x34 on the wire."),
O("Bilinmeyen arızada çalışma sırası.", "Order your approach to an unknown fault.", [["Arızayı tekrar üretilebilir hale getir", "Make the fault reproducible"], ["Reset nedeni, hata sayaçları ve logları oku", "Read reset cause, error counters and logs"], ["Donanım mı yazılım mı ayır (besleme, sinyal ölç)", "Split hardware from software (measure supply, signals)"], ["Tek bir değişkeni değiştirip dene", "Change one thing at a time"], ["Düzelt ve arızayı yakalayan bir test ekle", "Fix it and add a test that catches it"]], "Mülakatta “şu arızayı nasıl bulursun?” sorusunun iskeleti budur.", "This is the skeleton answer to “how would you debug this?” in an interview."),
Q("Robot telemetrisi 1 saat sonra gecikiyor, komutlara geç cevap veriyor, sonra düzeliyor. En olası?", "After an hour telemetry lags, commands respond late, then it recovers. Most likely?", [["Kuyruk doluyor: üretim hızı tüketimi aşıyor", "A queue fills up: production outpaces consumption"], ["Yanlış SPI modu", "Wrong SPI mode"], ["Eksik volatile", "Missing volatile"], ["Endian hatası", "Endianness bug"]], "Yavaş büyüyen gecikme birikme demektir. Kuyruk doluluğunu telemetriye ekle.", "Slowly growing latency means accumulation. Add queue depth to telemetry.") ]);
}
