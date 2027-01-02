// Sözlüğe başlangıç kelimeleri ve yeni kesin dersler. / Beginner words for the glossary, and new must-learn lessons.
// Biçim: terim|tr|en|İngilizce terim|1 = Türkçe ek alabilir|1 = metinde yalnız başlangıç bölümlerinde altı çizilir
"use strict";
{
GLOSS.push(...`Pin|Çipin ya da kartın dışarıya açılan bacağı. Kabloyu buraya takarsın.|A leg of the chip or board that reaches the outside. You plug wires here.|Pin|1|1
GND|Devrenin sıfır noktası. Bütün gerilimler ona göre ölçülür, bütün akımlar oraya döner.|The circuit's zero point. Every voltage is measured from it and every current returns to it.|GND||1
Potansiyometre|Çevirdikçe orta bacağındaki gerilim değişen üç bacaklı ayar düğmesi.|A three-legged knob; turning it changes the voltage on its middle leg.|Potentiometer|1|1
Eşik|Programın karar değiştirdiği sınır sayısı. 700'ü geçince alarm gibi.|The limit where a program changes its decision, such as an alarm above 700.|Threshold|1|1
Kalibrasyon|Sensörün gerçek en küçük ve en büyük değerini ölçüp programa yazmak.|Measuring a sensor's real smallest and largest value and writing them into the program.|Calibration|1|1
Volt|İki nokta arasındaki itme gücünün birimi. Suyun yüksekliği gibi.|The unit of the push between two points, like the height of water.|Volt|1|1
Amper|Bir saniyede geçen elektriğin birimi. Borudan akan su gibi.|The unit of how much electricity flows each second, like water in a pipe.|Amp|1|1
Ohm|Direncin birimi. Büyüdükçe akım azalır.|The unit of resistance. The larger it is, the smaller the current.|Ohm|1|1
Direnç|Akımı kısan parça.|A part that limits current.|Resistor|1|1
LED|Akım geçince ışık veren diyot. Yönü vardır ve dirençle kullanılır.|A diode that glows when current passes. It has a direction and needs a resistor.|LED|1|1
Breadboard|Lehim yapmadan devre kurulan delikli tahta.|A board with holes for building circuits without solder.|Breadboard|1|1
Kısa devre|Artı ile eksinin arada direnç olmadan birleşmesi. Çok büyük akım geçer, kablo ısınır.|Plus and minus joined with no resistance between. A huge current flows and wires heat up.|Short circuit|1|1
Kapasitör|Küçük elektrik deposu. Dolar, boşalır, ani ihtiyacı karşılar.|A small store of charge that fills, empties and covers sudden demand.|Capacitor|1|1
Diyot|Akımı tek yöne geçiren parça.|A part that lets current flow one way only.|Diode|1|1
Transistör|Küçük bir akımla büyük bir akımı açıp kapatan parça.|A part that switches a large current with a small one.|Transistor|1|1
MOSFET|Gate ucuna verilen gerilimle açılıp kapanan güçlü anahtar.|A strong switch opened and closed by the voltage on its gate.|MOSFET|1|1
Röle|Bobinin çektiği mekanik anahtar. “Tık” sesi ondan gelir.|A mechanical switch pulled by a coil. That is the click you hear.|Relay|1|1
Sigorta|Çok akım geçince kendini feda edip yolu kesen parça.|A part that sacrifices itself and cuts the path when too much current flows.|Fuse|1|1
Regülatör|Değişken girişten sabit gerilim yapan parça.|A part that makes a steady voltage from a changing input.|Regulator|1|1
Sensör|Dünyayı sayıya çeviren parça: uzaklık, sıcaklık, ışık.|A part that turns the world into numbers: distance, temperature, light.|Sensor|1|1
Kütüphane|Başkasının yazdığı, senin hazır kullandığın kod.|Ready-made code that someone else wrote.|Library|1|1
Derleyici|Yazdığın kodu çipin anladığı 0 ve 1'lere çeviren program.|The program that turns your code into the 0s and 1s a chip understands.|Compiler|1|1
Sketch|Arduino programının adı.|The name for an Arduino program.|Sketch|1|1
Seri monitör|Kartın bilgisayarına yazı gönderdiği pencere.|The window where the board writes text to your computer.|Serial monitor|1|1
Analog|0 ile 5 V arasında her değeri alabilen sinyal.|A signal that can take any value between 0 and 5 V.|Analog||1
Dijital|Yalnız iki hâli olan sinyal: var ya da yok.|A signal with only two states: on or off.|Digital||1
Bayt|Yan yana 8 bit. 0 ile 255 arası bir sayı tutar.|Eight bits side by side. Holds a number from 0 to 255.|Byte|1|1
Bit|0 ya da 1. En küçük bilgi.|0 or 1. The smallest piece of information.|Bit||1
Değişken|Adı olan kutu. İçinde bir değer tutar.|A box with a name that holds a value.|Variable|1|1
Döngü|Aynı adımları tekrar eden kod.|Code that repeats the same steps.|Loop|1|1
Fonksiyon|Adı olan küçük bir tarif. Bir kez yazılır, istenen yerde çağrılır.|A small recipe with a name. Written once, called anywhere.|Function|1|1
Dizi|Yan yana duran, numarasıyla çağrılan kutular. İlk numara 0'dır.|Boxes side by side, called by number. The first number is 0.|Array|1|1
delay()|Programı verilen milisaniye kadar durdurur. O sırada kart başka hiçbir şey yapamaz.|Stops the program for that many milliseconds. The board can do nothing else meanwhile.|delay()||1
millis()|Kart açıldığından beri geçen milisaniye. Beklemeden zaman tutmaya yarar.|Milliseconds since the board started. Lets you keep time without waiting.|millis()||1
Kesme|Bir olay olunca işlemciyi çağıran donanım zili.|A hardware bell that calls the processor when something happens.|Interrupt|1|1
Register|Çipin içinde, her biti bir donanım anahtarı olan küçük bellek.|A small memory in the chip where every bit is a hardware switch.|Register|1|1
Flash|Programın yazıldığı bellek. Elektrik kesilse de silinmez.|The memory that stores the program. It survives without power.|Flash||1
RAM|Değişkenlerin durduğu bellek. Elektrik kesilince silinir.|The memory where variables live. It is wiped when the power goes.|RAM||1
Pointer|İçinde bir adres tutan değişken.|A variable that holds an address.|Pointer|1|1
Struct|Birbirine ait değişkenleri tek ad altında toplayan paket.|A package that groups variables that belong together.|Struct|1|1
Datasheet|Parçanın üreticisinin yazdığı kimlik kartı: sınırlar, değerler, grafikler.|The part's identity card written by its maker: limits, values, graphs.|Datasheet|1|1
Durum makinesi|Her an yalnız bir durumda olan, olaylarla başka duruma geçen program.|A program that is in exactly one state at a time and moves on events.|State machine|1
Task|RTOS'ta kendi sonsuz döngüsü olan küçük program. Sistem onları önem sırasına göre koşturur.|A small program with its own endless loop under an RTOS, run in order of importance.|Task
RTOS|Birden çok işi önem sırasına göre koşturan küçük işletim sistemi.|A tiny operating system that runs several jobs in order of importance.|RTOS
LiPo|Hafif ve güçlü lityum pil. Delinirse ya da fazla doldurulursa yanabilir.|A light, powerful lithium battery. It can burn if pierced or overcharged.|LiPo
BMS|Pilin hücrelerini izleyen, dengeleyen ve tehlikede paketi kesen kart.|The board that watches and balances battery cells and cuts the pack in danger.|BMS
mAh|Pilin kapasitesi. 2000 mAh, bir saat boyunca 2 amper verebilir demektir.|Battery capacity. 2000 mAh means 2 amps for one hour.|mAh
Lidar|Işık darbeleriyle çevresindeki uzaklıkları ölçen sensör.|A sensor that measures distances around it with pulses of light.|Lidar|1
IMU|İvmeyi ve dönüş hızını ölçen sensör.|A sensor that measures acceleration and turning speed.|IMU
Enkoder|Tekerlek ya da mil dönüşünü sayan sensör.|A sensor that counts the turns of a wheel or shaft.|Encoder|1
Topic|ROS'ta mesajların asıldığı pano. Adı eğik çizgiyle başlar.|The board where ROS messages are pinned. Its name starts with a slash.|Topic
Nav2|ROS 2'de robotu haritada hedefe götüren yazılım.|The ROS 2 software that drives a robot to a goal on a map.|Nav2
CAN|Araçlarda kullanılan iki telli, önceliği yüksek mesajın önce geçtiği hat.|A two-wire vehicle bus where the higher-priority message goes first.|CAN bus
I2C|İki tel üstünde çipleri adıyla çağırarak konuşma yöntemi.|A way to talk to many chips over two wires, calling each by address.|I2C
SPI|Dört telli, her çipe ayrı seçme hattı olan hızlı haberleşme.|Fast four-wire communication with a separate select line for each chip.|SPI
UART|İki cihazın ortak saat olmadan, anlaşılan hızda konuşması.|Two devices talking without a shared clock at an agreed speed.|UART`.split("\n").map(l => l.split("|")));
const seen = new Set(); for (let i = 0; i < GLOSS.length; i++) if (seen.has(GLOSS[i][0])) GLOSS.splice(i--, 1); else seen.add(GLOSS[i][0]);
GLOSS.sort((a, b) => a[0].localeCompare(b[0], "tr"));

const add = (w, s) => s.split(" ").forEach(i => (MUST[i] = w));
add("m", "g-ikiis g-ptr g-ptrf g-struct el-kapgor ot-secim ot-slam0 ot-dongu2 ot-nav0 al-dm1 al-dm3 al-rt1 al-rt3 al-rt5");
add("t", "g-gun3 g-eger g-for el-watt el-sure el-dcdc el-rolesec el-drc ot-ros0 ot-govde ot-urdf ot-harkal ot-kapi2 ot-takil al-dm2 al-rt4");
add("m", "g-bayt g-yak g-sondur g-sorbit g-ddrb g-portb g-pinb g-say1 g-say3 g-uart1");
add("t", "g-kaydir g-kapilar g-regled g-pullup g-ds1 g-ds2 g-zil1 g-adc1");
add("y", "g-gun2 g-gun4 el-ledr el-sigorta el-sarj el-bmsic");
}
// Register yolunun kelimeleri. / Words of the register path.
GLOSS.push(...`DDRB|Port B'nin yön register'ı. Her bit bir pin: 1 çıkış, 0 giriş.|The direction register of port B. One bit per pin: 1 output, 0 input.|DDRB
PORTB|Port B'nin çıkış register'ı. Pin çıkışsa 1 ya da 0 verir, girişse 1 yazmak içerideki pull-up'ı açar.|The output register of port B. For an output pin it drives 1 or 0; for an input, writing 1 turns on the internal pull-up.|PORTB
PINB|Port B'nin okuma register'ı. Pinlerde o an 1 mi 0 mı olduğunu gösterir.|The reading register of port B. It shows whether each pin is 1 or 0 right now.|PINB
Maske|Bir baytın yalnız ilgilendiğin bitlerini seçen sayı. (1 << 3) yalnız 3. bite dokunur.|A number that picks only the bits you care about. (1 << 3) touches only bit 3.|Mask|1
TCNT0|Timer 0'ın sayacı. Donanım sayar, sen okursun.|Timer 0's counter. The hardware counts, you read it.|TCNT0
OCR0A|Timer 0'ın karşılaştırma değeri. Sayaç buraya gelince bir olay olur.|Timer 0's compare value. When the counter gets here something happens.|OCR0A
CTC|Sayacın hedef değere gelince kendini sıfırladığı timer modu. Eşit aralıklı iş için.|A timer mode where the counter resets itself at the target value. For evenly spaced jobs.|CTC
UBRR0|Seri portun hızını belirleyen register.|The register that sets the serial port's speed.|UBRR0
UDR0|Seri portun veri kutusu. Yazarsan gönderir, okursan gelen baytı verir.|The serial port's data box. Write to send, read to get the received byte.|UDR0
ADMUX|ADC'nin hangi pini, hangi referansla okuyacağını seçen register.|The register that picks which pin the ADC reads and against which reference.|ADMUX
Bayrak biti|Donanımın “oldu” demek için 1 yaptığı bit. Program ona bakar.|A bit the hardware sets to 1 to say “it happened”. The program watches it.|Flag bit|1`.split("\n").map(l => l.split("|")));
