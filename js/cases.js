// Arıza masası ve araç / fault bench and vehicle.
// Vaka: m = süre bütçesi (dk), tests: [ölçüm, süre, sonuç], best = yeterli en kısa yol (tests sıra no), c = olası nedenler (İLKİ doğru).
// Case: m = time budget (min), tests: [measurement, cost, result], best = shortest sufficient path, c = causes (FIRST is right).
"use strict";
const CASES = [
  { id: "gps-sus", t: "g", img: "g9", m: 18, n: ["GPS iki dakika sonra susuyor", "The GPS goes quiet after two minutes"],
    s: ["STM32'li kartta GPS açılışta düzgün okunuyor. Motor kontrol kesmesini ekledikten sonra veri bir iki dakikada tamamen kesiliyor. Reset atınca geri geliyor.", "On an STM32 board the GPS reads fine at start. Since the motor-control interrupt was added, data stops completely after a minute or two. A reset brings it back."],
    tests: [
      [["GPS'in TX hattına osiloskop bağla", "Scope the GPS TX line"], 5, ["Veri kesildikten sonra da 9600 baud akış sürüyor.", "The 9600-baud stream keeps running after data stops."]],
      [["Debugger'da USART register'larına bak", "Read the USART registers in the debugger"], 4, ["ORE = 1. RXNEIE = 0, yani alma kesmesi kapalı.", "ORE = 1. RXNEIE = 0: the receive interrupt is off."]],
      [["Motor kesmesinin süresini bir pinle ölç", "Time the motor ISR with a pin"], 6, ["En uzun hâli 2,4 ms.", "Worst case is 2.4 ms."]],
      [["GPS'in beslemesini ölç", "Measure the GPS supply"], 3, ["3,31 V, sabit.", "3.31 V, steady."]],
      [["Yedek GPS modülü tak", "Fit a spare GPS module"], 10, ["Aynı şey oluyor.", "Same behaviour."]]],
    best: [1, 2], c: [["Uzun kesme bayt kaçırıyor; taşma (ORE) sonrası alma kapanıyor ve kimse yeniden açmıyor", "The long ISR drops bytes; after the overrun reception is shut off and nobody restarts it"], ["GPS modülü bozuk", "A faulty GPS module"], ["Baud hızı sıcaklıkla kayıyor", "Baud drifts with temperature"], ["GPS'in beslemesi motor açılınca çöküyor", "The GPS supply sags with the motor"], ["Anten uyduları kaybediyor", "The antenna loses satellites"]],
    x: ["9600 baud'da bir bayt 1,04 ms. 2,4 ms süren kesme en az bir bayt kaçırır, donanım ORE bayrağını kaldırır. HAL bu hatada almayı durdurur. Çözüm iki parça: kesmeyi kısalt (ya da DMA kullan) ve hata geri çağrısında almayı yeniden başlat.", "A byte takes 1.04 ms at 9600 baud. A 2.4 ms ISR misses at least one, the hardware sets ORE, and HAL stops receiving. Fix both: shorten the ISR (or use DMA) and restart reception in the error callback."] },
  { id: "precharge", t: "el", img: "el3", m: 15, n: ["Precharge hiç bitmiyor", "Precharge never finishes"],
    s: ["13S pilli araçta yazılım, bara 51 V'a ulaşınca ana kontaktörü kapatacak. Ama bara 31 V'ta takılıyor ve zaman aşımı veriyor. Dün çalışıyordu; bugün baraya 5 V üreten bir DC-DC eklendi.", "On a 13S vehicle the software closes the main contactor once the bus reaches 51 V. It sticks at 31 V and times out. It worked yesterday; today a DC-DC making 5 V was added to the bus."],
    tests: [
      [["100 Ω'luk precharge direncinin uçlarını ölç", "Measure across the 100 Ω precharge resistor"], 3, ["23 V, sabit. Direnç çok sıcak.", "23 V, steady. The resistor is very hot."]],
      [["Bara gerilimini osiloskopla izle", "Watch the bus on a scope"], 4, ["Normal RC eğrisiyle çıkıyor, 31 V'ta düzleşiyor.", "A normal RC curve that flattens at 31 V."]],
      [["Barada takılı yükleri ayırıp dene", "Disconnect the loads and retry"], 5, ["Bara 54 V'a çıkıyor.", "The bus climbs to 54 V."]],
      [["Precharge P-MOSFET'inin Vgs'ini ölç", "Measure Vgs of the precharge P-MOSFET"], 4, ["−11 V, tam açık.", "−11 V, fully on."]],
      [["Bara kapasitörünü söküp ölç", "Remove and measure the bus capacitor"], 12, ["2,2 mF, sağlam.", "2.2 mF, healthy."]]],
    best: [0, 2], c: [["Yeni DC-DC precharge sırasında akım çekiyor ve dirençle bölücü oluşturuyor", "The new DC-DC draws current during precharge and forms a divider with the resistor"], ["Kapasitör büyümüş", "The capacitor has grown"], ["MOSFET yarım açık kalıyor", "The MOSFET is only half on"], ["Precharge direnci bozuk", "The precharge resistor is faulty"], ["Pilin hücreleri zayıf", "Weak cells"]],
    x: ["Dirençte 23 V varsa 0,23 A akıyor demektir. Dolmuş bir kapasitör akım çekmez; akım sürüyorsa barada tüketen biri var. DC-DC'nin enable bacağını, kontaktör kapandıktan sonra aç.", "23 V across it means 0.23 A flows. A charged capacitor draws nothing, so steady current means a consumer on the bus. Enable the DC-DC only after the contactor closes."] },
  { id: "i2c-kilit", t: "g", img: "g6", m: 14, n: ["Reset sonrası kaybolan IMU", "The IMU that vanishes after a reset"],
    s: ["Watchdog çipi resetlediğinde IMU bazen bir daha hiç cevap vermiyor. Kartın enerjisini kesip verince düzeliyor.", "When the watchdog resets the chip, the IMU sometimes never answers again. A full power cycle fixes it."],
    tests: [
      [["SDA ve SCL'yi multimetreyle ölç", "Measure SDA and SCL with a multimeter"], 2, ["SCL 3,3 V. SDA 0,0 V.", "SCL 3.3 V. SDA 0.0 V."]],
      [["I2C adres taraması yap", "Scan I2C addresses"], 3, ["Hiçbir cihaz yok.", "No devices found."]],
      [["IMU'yu hattan sök, SDA'ya bak", "Remove the IMU and check SDA"], 6, ["SDA 3,3 V'a çıkıyor.", "SDA rises to 3.3 V."]],
      [["Pull-up dirençlerini ölç", "Measure the pull-ups"], 3, ["İkisi de 4,7 kΩ.", "Both 4.7 kΩ."]],
      [["Reset anını lojik analizörle yakala", "Catch the reset on a logic analyser"], 8, ["Reset, IMU bayt gönderirken geliyor. Hat o bitte donuyor.", "The reset lands while the IMU is sending a byte. The bus freezes at that bit."]]],
    best: [0, 2], c: [["IMU yarım kalan baytın 0 bitinde SDA'yı tutuyor, saat bekliyor", "The IMU holds SDA low on a 0 bit of a half-sent byte, waiting for clocks"], ["Pull-up dirençleri çok büyük", "The pull-ups are too large"], ["IMU'nun adresi değişti", "The IMU's address changed"], ["MCU'nun I2C birimi yandı", "The MCU's I2C block is dead"], ["IMU'nun beslemesi düşük", "Low IMU supply"]],
    x: ["Yalnız MCU resetlendi, IMU kaldığı yerde. Kurtarma: SCL'yi elle en fazla 9 kez salla, SDA serbest kalınca STOP üret, sonra I2C'yi başlat. Bunu her açılışta yapmak ücretsiz sigortadır.", "Only the MCU was reset; the IMU stayed mid-byte. Recovery: toggle SCL by hand up to 9 times, issue a STOP once SDA is free, then start I2C. Doing it at every boot is free insurance."] },
  { id: "rs485-uzak", t: "g", img: "g8", m: 18, n: ["Yalnız en uzaktaki cihaz", "Only the farthest device"],
    s: ["RS-485 hattında 6 cihaz var. 9600'de hepsi çalışıyor. 115200'e çıkınca 180 metre uzaktaki son cihaz sık sık CRC hatası veriyor.", "Six devices share an RS-485 line. All work at 9600. At 115200 the last one, 180 metres away, often reports CRC errors."],
    tests: [
      [["Enerji kesikken A–B direncini ölç", "Measure A–B resistance, power off"], 3, ["120 Ω.", "120 Ω."]],
      [["Uzak uçta A–B dalga şekline bak", "Look at the A–B waveform at the far end"], 7, ["Her kenardan sonra çınlama ve basamak var.", "Ringing and a step after every edge."]],
      [["Son iki cihazın yerini değiştir", "Swap the last two devices"], 12, ["Hata yerle birlikte kalıyor, cihazla gitmiyor.", "The error stays with the place, not the device."]],
      [["Uçlar arasındaki GND farkını ölç", "Measure the ground difference between ends"], 4, ["0,3 V. Sınırın çok altında.", "0.3 V, far below the limit."]],
      [["CRC hata sayaçlarını oku", "Read the CRC error counters"], 2, ["Son cihaz %18, diğerleri %0.", "Last device 18 %, others 0 %."]]],
    best: [0, 1], c: [["Uzak uçta sonlandırma direnci yok", "The far end has no termination resistor"], ["Son cihazın alıcısı bozuk", "The last device's receiver is faulty"], ["GND farkı alıcıyı zorluyor", "Ground difference overloads the receiver"], ["CRC tablosu yanlış", "A wrong CRC table"], ["Hatta çok fazla cihaz var", "Too many devices"]],
    x: ["İki uçta 120 Ω olsaydı paralelde 60 Ω ölçerdin. 120 okumak tek sonlandırma demektir. Açık uçtan geri yansıyan dalga, 115200'de bir sonraki bitin üstüne biner; 9600'de bit uzun olduğu için sönmeye vakti vardır.", "With 120 Ω at both ends you would read 60 Ω. Reading 120 means a single terminator. The reflection from the open end lands on the next bit at 115200, while at 9600 it has time to die out."] },
  { id: "lidar-kayik", t: "ot", img: "ot5", m: 13, n: ["Duvarlar yana kayıyor", "The walls slide sideways"],
    s: ["Robot koridorda dümdüz ilerliyor, ama RViz'de duvarlar yavaşça yana kayıyor ve harita eğri çıkıyor.", "The robot drives straight down a corridor, but in RViz the walls slowly slide sideways and the map comes out bent."],
    tests: [
      [["5 metre düz sür, odometriyi metreyle karşılaştır", "Drive 5 m straight, compare odometry with a tape"], 6, ["Yalnız 2 cm fark.", "Only 2 cm off."]],
      [["Robotu duvara tam paralel koy, taramadaki duvar açısına bak", "Park parallel to a wall and read its angle in the scan"], 4, ["Duvar 3,1° eğik görünüyor.", "The wall appears tilted by 3.1°."]],
      [["Lidar'ın statik TF'sini yazdır", "Print the lidar's static TF"], 2, ["x 0,12  y 0  z 0,20  yaw 0,0°.", "x 0.12  y 0  z 0.20  yaw 0.0°."]],
      [["`ros2 topic hz /scan`", "`ros2 topic hz /scan`"], 2, ["10,0 Hz, düzenli.", "10.0 Hz, regular."]],
      [["Teker çaplarını kumpasla ölç", "Measure the wheels with a caliper"], 7, ["İkisi de 65,0 mm.", "Both 65.0 mm."]]],
    best: [1, 2], c: [["Lidar 3° dönük monte edilmiş, TF ise 0 diyor", "The lidar is mounted 3° rotated while TF says 0"], ["Teker çapları farklı", "Unequal wheel diameters"], ["Tarama frekansı düşük", "A low scan rate"], ["Teker mesafesi (L) yanlış", "A wrong wheelbase"], ["AMCL parçacığı az", "Too few AMCL particles"]],
    x: ["Yanlış açıyla bakılan duvar, her metre ilerlemede sin 3,1° = 5,4 cm yana kayar. TF'deki yaw değerini düzelt; braketi elle hizalamaya uğraşma.", "A wall seen at a wrong angle slides sin 3.1° = 5.4 cm per metre driven. Correct the yaw in TF rather than trying to align the bracket by hand."] },
  { id: "kapi", t: "ot", img: "ot6", m: 13, n: ["Rota var, robot kapıda donuyor", "A path exists, yet it freezes at the door"],
    s: ["80 cm'lik kapıdan geçecek 62 cm genişliğinde bir araç. Global rota kapının tam ortasından geçiyor, ama kontrolcü kapının önünde duruyor ve “no valid control” yazıyor.", "A 62 cm wide vehicle must pass an 80 cm door. The global path runs right through the middle, but the controller stops in front and logs “no valid control”."],
    tests: [
      [["Local costmap'i RViz'de aç", "Show the local costmap in RViz"], 3, ["Kapının içi tamamen yasak bölge renginde.", "The whole doorway is coloured forbidden."]],
      [["Ham lidar noktalarına bak", "Look at raw lidar points"], 3, ["Kapı aralığı temiz, sahte nokta yok.", "The opening is clean, no ghost points."]],
      [["Parametre dosyasını oku", "Read the parameter file"], 4, ["robot_radius: global costmap'te 0,31, local costmap'te 0,45.", "robot_radius: 0.31 in the global costmap, 0.45 in the local one."]],
      [["Hız sınırlarını yarıya indir", "Halve the speed limits"], 5, ["Değişmedi.", "No change."]],
      [["AMCL hatasını ölç", "Measure the AMCL error"], 6, ["3 cm.", "3 cm."]]],
    best: [0, 2], c: [["Local costmap robotu 90 cm genişliğinde sanıyor", "The local costmap believes the robot is 90 cm wide"], ["Kapı gerçekten çok dar", "The door really is too narrow"], ["Lidar kapıda sahte engel görüyor", "The lidar sees a ghost obstacle"], ["Konumlama hatası büyük", "Large localisation error"], ["Araç çok hızlı", "The vehicle is too fast"]],
    x: ["2 × 0,45 = 0,90 m, kapı 0,80 m. İki costmap'in yarıçapı ayrı yerde yazar ve biri unutulur. En sağlamı ikisine de gerçek dış hattı (footprint) vermek.", "2 × 0.45 = 0.90 m against a 0.80 m door. The two costmaps keep the radius in different places and one gets forgotten. Best give both the true footprint."] },
  { id: "dokuz-gun", t: "el", img: "el4", m: 16, n: ["Altı ay yerine dokuz gün", "Nine days instead of six months"],
    s: ["SD karta ölçüm yazan cihazın 1000 mAh pille yaklaşık altı ay yetmesi bekleniyordu. Sahada dokuz günde bitti. Yazılımcı “çip uyuyor, 3 µA” diyor.", "A logger that writes to an SD card was expected to last about six months on 1000 mAh. It died in nine days. The programmer says “the chip sleeps at 3 µA”."],
    tests: [
      [["Yalnız çipin uyku akımını ölç", "Measure the chip's sleep current alone"], 4, ["3 µA. Yazılımcı haklı.", "3 µA. The programmer is right."]],
      [["Uyurken bütün kartın akımını ölç", "Measure the whole board while asleep"], 4, ["4,4 mA.", "4.4 mA."]],
      [["SD kartı çıkarıp yeniden ölç", "Remove the SD card and measure again"], 3, ["0,02 mA.", "0.02 mA."]],
      [["Pilin kapasitesini yük altında test et", "Test battery capacity under load"], 15, ["985 mAh.", "985 mAh."]],
      [["Uyanık kalma süresini ölç", "Measure the awake time"], 5, ["Saniyede 20 ms, tasarımdaki gibi.", "20 ms every second, as designed."]]],
    best: [1, 2], c: [["SD kart uykuda da beslemede ve bekleme akımı çekiyor", "The SD card stays powered and draws idle current"], ["Çip aslında uyumuyor", "The chip never really sleeps"], ["Pil sahte, kapasitesi düşük", "A fake low-capacity battery"], ["Regülatör ısınıyor", "The regulator heats up"], ["Uyanma çok sık", "It wakes too often"]],
    x: ["1000 mAh / 4,6 mA ≈ 9 gün. Uyku bütçesi çipin değil, kartın bütçesidir. SD kartın beslemesini high-side P-MOSFET ile kes; keserken SPI bacaklarını da 0'a çek, yoksa kart hatlardan beslenir.", "1000 mAh / 4.6 mA ≈ 9 days. The sleep budget belongs to the board, not the chip. Cut the card's supply with a high-side P-MOSFET, and drive the SPI pins low too or it feeds through them."] },
  { id: "stack", t: "g", img: "g10", m: 14, n: ["Masum bir printf", "An innocent printf"],
    s: ["FreeRTOS'lu telemetri görevine `printf(\"%.2f\", hiz)` eklendi. O günden beri sistem saatte bir, her seferinde başka bir yerde HardFault veriyor.", "Someone added `printf(\"%.2f\", speed)` to the FreeRTOS telemetry task. Since then the system hits a HardFault about hourly, each time somewhere else."],
    tests: [
      [["Görevlerin stack'inde kalan en az boşluğu yazdır", "Print each task's stack high-water mark"], 3, ["Telemetri: 3 kelime. Diğerleri 80'in üstünde.", "Telemetry: 3 words. Others above 80."]],
      [["HardFault register'larına bak", "Read the HardFault registers"], 5, ["Adresler her seferinde farklı ve anlamsız.", "Addresses differ each time and make no sense."]],
      [["Toplam RAM kullanımına bak", "Check total RAM usage"], 2, ["%61.", "61 %."]],
      [["Stack taşma denetimini aç", "Enable stack overflow checking"], 4, ["Kanca fonksiyonu tetiklendi: “telemetri”.", "The hook fired: “telemetry”."]],
      [["Beslemeyi bir saat kaydet", "Log the supply for an hour"], 12, ["3,29–3,31 V.", "3.29–3.31 V."]]],
    best: [0], c: [["Telemetri görevinin stack'i taşıp komşu belleği eziyor", "The telemetry task's stack overflows into its neighbours"], ["RAM bitti", "Out of RAM"], ["Besleme gürültülü", "A noisy supply"], ["Flash bozuluyor", "Flash corruption"], ["Kesme öncelikleri çakışıyor", "Clashing interrupt priorities"]],
    x: ["Kayan noktalı printf yüzlerce bayt stack ister. Toplam RAM boş olsa da her görevin kendi stack'i sabittir. Stack'i büyüt ya da sayıyı 100'le çarpıp tam sayı yazdır.", "Floating-point printf needs hundreds of bytes of stack. Total RAM may be free, but each task's stack is fixed. Enlarge it, or print the value times 100 as an integer."] },
  { id: "gnd-yolu", t: "el", img: "el2", m: 15, n: ["Her kalkışta reset", "A reset at every start"],
    s: ["Motor kalkarken MCU kartı resetleniyor. Pil güçlü, kapasitör eklendi, düzelmedi. 3,3 V, güç kartındaki regülatörden iki ince telle (3,3 V ve GND) geliyor. Motorun eksi teli de MCU kartındaki GND'ye bağlı.", "The MCU board resets whenever the motor starts. The battery is strong; adding a capacitor did not help. 3.3 V arrives from the power board on two thin wires (3.3 V and GND). The motor's minus also ends at the MCU board's GND."],
    tests: [
      [["Reset nedenini register'dan oku", "Read the reset cause register"], 2, ["Brown-out.", "Brown-out."]],
      [["Kalkışta pil gerilimini izle", "Watch the battery at start"], 3, ["12,4 V'tan 11,8 V'a iniyor. Normal.", "From 12.4 V to 11.8 V. Normal."]],
      [["MCU GND'si ile pil eksisi arasını osiloskopla ölç", "Scope between MCU GND and battery minus"], 4, ["Kalkışta 1,3 V, 3 ms boyunca.", "1.3 V for 3 ms at start."]],
      [["Güç kartındaki regülatörün çıkışını ölç", "Measure the regulator output on the power board"], 4, ["Kalkışta bile 3,30 V.", "3.30 V even at start."]],
      [["Motoru daha küçüğüyle değiştir", "Swap in a smaller motor"], 12, ["Reset olmuyor.", "No resets."]]],
    best: [2, 3], c: [["Motorun dönüş akımı ince GND telinden geçip MCU'nun GND'sini yükseltiyor", "Motor return current runs through the thin GND wire and lifts the MCU's ground"], ["Pil akımı yetmiyor", "The battery cannot supply enough"], ["Regülatör zayıf", "A weak regulator"], ["Watchdog süresi kısa", "A short watchdog timeout"], ["Flyback diyotu ters", "A reversed flyback diode"]],
    x: ["Regülatör 3,30 V veriyor, ama MCU kendi GND'sine göre 3,3 − 1,3 = 2,0 V görüyor. Motorun eksisini doğrudan pile götür, MCU'nun GND'sini tek noktadan bağla (yıldız GND).", "The regulator gives 3.30 V, but relative to its own ground the MCU sees 3.3 − 1.3 = 2.0 V. Return the motor straight to the battery and join MCU ground at a single point (star ground)."] },
  { id: "gec-goz", t: "ot", img: "ot7", m: 13, n: ["İki saniye geçmişi gören tekne", "A boat that sees two seconds ago"],
    s: ["Şamandıra algılayan tekne, şamandıranın yanından geçtikten sonra dümen kırıyor. Model masada doğru çalışıyor.", "A buoy-detecting boat steers only after it has passed the buoy. On the desk the model is accurate."],
    tests: [
      [["`ros2 topic delay` ile algılama çıkışının yaşını ölç", "Measure the age of detections with `ros2 topic delay`"], 2, ["2,0 saniye.", "2.0 seconds."]],
      [["Modelin bir kareyi işleme süresini ölç", "Time the model on one frame"], 3, ["66 ms, yani saniyede 15 kare.", "66 ms, that is 15 frames per second."]],
      [["Kamera topic'inin ayarlarına bak", "Inspect the camera topic settings"], 3, ["30 kare/s, reliable, kuyruk derinliği 60.", "30 frames/s, reliable, queue depth 60."]],
      [["Model doğruluğunu yeniden test et", "Re-test model accuracy"], 10, ["%94.", "94 %."]],
      [["Dümen motorunun tepki süresini ölç", "Measure the rudder servo's response"], 5, ["0,2 s.", "0.2 s."]]],
    best: [0, 2], c: [["Kareler kuyrukta birikiyor; model hep en eskisini işliyor", "Frames pile up in the queue and the model always handles the oldest"], ["Model şamandırayı geç tanıyor", "The model recognises buoys late"], ["Dümen motoru yavaş", "A slow rudder servo"], ["Kamera bulanık", "A blurry camera"], ["Wi-Fi kopuyor", "Wi-Fi drops"]],
    x: ["Kuyruk hep dolu. Saniyede 30 kare girerken en eski kare 60 / 30 = 2,0 s yaşındadır ve model onu alır. Derinliği 1 yap, best effort kullan, hep en yeni kareyi işle. 3 m/s giden tekne 2 saniyede 6 metre yol alır.", "The queue is always full. With 30 frames/s coming in, the oldest is 60 / 30 = 2.0 s old, and that is the one the model takes. Use depth 1 and best effort, always take the newest frame. At 3 m/s a boat covers 6 metres in 2 seconds."] },
  { id: "irf", t: "el", img: "el5", m: 9, n: ["Aynı kılıf, yanan MOSFET", "Same package, burning MOSFET"],
    s: ["Çalışan devreyi kopyaladın, STM32'nin 3,3 V'luk pini MOSFET'i 220 Ω ile sürüyor. Motor zayıf dönüyor, MOSFET bir dakikada dokunulmaz oluyor. Arkadaşın “aynısını taktım” diyor.", "You copied a working circuit: a 3.3 V STM32 pin drives the MOSFET through 220 Ω. The motor is weak and the MOSFET is too hot to touch in a minute. A friend says “I fitted the same one”."],
    tests: [
      [["MOSFET açıkken Vds'i ölç", "Measure Vds while on"], 3, ["6 A'de 1,4 V.", "1.4 V at 6 A."]],
      [["Gate gerilimini ölç", "Measure the gate voltage"], 3, ["3,2 V. Pin sağlam.", "3.2 V. The pin is fine."]],
      [["Parçanın üstündeki yazıyı oku", "Read the marking on the part"], 1, ["IRF540N.", "IRF540N."]],
      [["PWM frekansına bak", "Check the PWM frequency"], 2, ["1 kHz.", "1 kHz."]],
      [["Motorun sargı direncini ölç", "Measure the motor winding resistance"], 5, ["0,9 Ω, normal.", "0.9 Ω, normal."]]],
    best: [0, 2], c: [["IRF540N lojik seviye değil; 3,3 V'ta tam açılmıyor", "The IRF540N is not logic level; it is not fully on at 3.3 V"], ["PWM çok hızlı", "The PWM is too fast"], ["Motor kısa devre", "A shorted motor"], ["Gate direnci büyük", "The gate resistor is too large"], ["Pin yanmış", "The pin is dead"]],
    x: ["1,4 V × 6 A = 8,4 W ısı. IRF540N'in direnci 10 V gate için verilir. IRL540N'deki L “logic level” demektir. Bir harf, bir soğutucu.", "1.4 V × 6 A = 8.4 W of heat. The IRF540N's resistance is specified at 10 V gate. The L in IRL540N means logic level. One letter, one heatsink."] },
  { id: "tty", t: "g", img: "ot1", m: 13, n: ["Yirmide bir bozulan paket", "One bad packet in twenty"],
    s: ["STM32'den Raspberry Pi'ye 13 baytlık ikili paketler gidiyor. Çoğu doğru, ama yaklaşık 20 pakette bir CRC tutmuyor. Kablo kısa, baud doğru.", "13-byte binary packets go from an STM32 to a Raspberry Pi. Most are fine, but about one in 20 fails its CRC. The cable is short and the baud is right."],
    tests: [
      [["Bozuk paketleri kaydedip doğrusuyla karşılaştır", "Log bad packets and compare with the originals"], 5, ["0x0D olması gereken yerde hep 0x0A var.", "Wherever 0x0D should be, there is 0x0A."]],
      [["STM32'nin TX hattını lojik analizörle oku", "Read the STM32 TX line on a logic analyser"], 6, ["Bütün baytlar doğru çıkıyor.", "Every byte leaves correctly."]],
      [["Pi'de `stty -a` çalıştır", "Run `stty -a` on the Pi"], 2, ["icrnl açık, port ham (raw) kipte değil.", "icrnl is on; the port is not raw."]],
      [["CRC kodunu bilinen örnekle dene", "Try the CRC code on a known vector"], 4, ["0x4B37. Doğru.", "0x4B37. Correct."]],
      [["Baud'u yarıya indir", "Halve the baud"], 4, ["Hata oranı aynı.", "Same error rate."]]],
    best: [0, 2], c: [["Linux'un terminal katmanı 0x0D'yi 0x0A'ya çeviriyor", "Linux's terminal layer turns 0x0D into 0x0A"], ["CRC algoritması yanlış", "A wrong CRC algorithm"], ["Kabloda parazit var", "Noise on the cable"], ["STM32 bayt kaçırıyor", "The STM32 drops bytes"], ["Baud uyuşmuyor", "A baud mismatch"]],
    x: ["Seri port metin terminali gibi açılmış: “enter” tuşunu satır sonuna çeviriyor. 13 rastgele baytta 0x0D bulunma olasılığı yaklaşık %5, yani yirmide bir. Rastgele görünen hatanın deseni hep aynı baytsa bu parazit değildir. pyserial portu ham kipte açar; C'de `cfmakeraw()` kullan.", "The port was opened like a text terminal and converts “enter” to newline. Thirteen random bytes contain 0x0D about 5 % of the time, one in twenty. When a random-looking error always hits the same byte value, it is not noise. pyserial opens ports raw; in C use `cfmakeraw()`."] },
  { id: "iki-yuz", t: "al", img: "al3", m: 9, n: ["200'lük tampon", "The 200-slot buffer"],
    s: ["Halka tamponun doluluk sayacı çoğu zaman doğru, bazen saçma. Kod: `uint8_t n = bas - son; return n % 200;` Tampon 200 bayt.", "A ring buffer's fill count is usually right and sometimes absurd. Code: `uint8_t n = head - tail; return n % 200;` The buffer has 200 bytes."],
    tests: [
      [["Sarmadan önceki durumu dene: bas 50, son 20", "Test before wrap: head 50, tail 20"], 2, ["30. Doğru.", "30. Correct."]],
      [["Sardıktan sonraki durumu dene: bas 10, son 190", "Test after wrap: head 10, tail 190"], 2, ["76. Doğrusu 20.", "76. It should be 20."]],
      [["Kesmeleri kapatıp dene", "Try with interrupts off"], 4, ["Aynı yanlış.", "Same error."]],
      [["Tamponu 128 yap", "Make the buffer 128"], 3, ["Hiç hata yok.", "No errors."]],
      [["Tamponun içeriğini dök", "Dump the buffer"], 4, ["Veriler sağlam.", "The data is intact."]]],
    best: [1, 3], c: [["Çıkarma 256'da sarıyor, 200 ise 256'yı bölmüyor", "The subtraction wraps at 256, and 200 does not divide 256"], ["Kesmeyle yarış var", "A race with the interrupt"], ["Tampon taşıyor", "The buffer overflows"], ["Derleyici hatası", "A compiler bug"], ["volatile unutulmuş", "A missing volatile"]],
    x: ["10 − 190 = −180, uint8_t'de 76 olur. 128, 256'yı böldüğü için hile orada çalışır. Ya boyu ikinin kuvveti yap ya da `(bas + 200 - son) % 200` yazıp int kullan.", "10 − 190 = −180 becomes 76 in uint8_t. The trick works for 128 because it divides 256. Either use a power of two or write `(head + 200 - tail) % 200` with int."] },
  { id: "pusula", t: "ot", img: "ot8", m: 14, n: ["Hedefin çevresinde dönen tekne", "A boat that circles its target"],
    s: ["Otonom moda geçen tekne hedefe gitmek yerine yana doğru gidiyor ve geniş daireler çiziyor. Elle kumandada kusursuz.", "In autonomous mode the boat heads off sideways and draws wide circles instead of reaching the target. Under manual control it is perfect."],
    tests: [
      [["Burnu kuzeye çevir, ROS'taki yaw'a bak", "Point the bow north and read yaw in ROS"], 3, ["0°.", "0°."]],
      [["GNSS doğruluğunu kontrol et", "Check GNSS accuracy"], 4, ["RTK fix, 2 cm.", "RTK fix, 2 cm."]],
      [["Sola dön komutu verip tepkiyi izle", "Command a left turn and watch"], 3, ["Sola dönüyor. İşaret doğru.", "It turns left. The sign is right."]],
      [["Hedef doğudayken yön hatasını kaydet", "Log heading error with the target due east"], 5, ["Burun doğuya bakarken bile 90° hata gösteriyor.", "It shows 90° of error even with the bow facing east."]],
      [["Motorların itkisini karşılaştır", "Compare motor thrust"], 8, ["%2 fark.", "2 % apart."]]],
    best: [0, 3], c: [["Otopilotun yönü (kuzey = 0) ROS'un beklediği düzene (doğu = 0) çevrilmemiş", "The autopilot's heading (north = 0) was not converted to the ROS convention (east = 0)"], ["GNSS sapıyor", "GNSS is drifting"], ["Dümen komutunun işareti ters", "The steering sign is flipped"], ["Bir motor zayıf", "One weak motor"], ["Akıntı çok güçlü", "The current is too strong"]],
    x: ["ROS'ta kuzeye bakan araç 90° göstermeli. Çevirme: yaw_ROS = 90° − yaw_pusula. Yalnız 90 eklemek yetmez, dönüş yönü de terstir.", "In ROS a north-facing vehicle should read 90°. Conversion: yaw_ROS = 90° − yaw_compass. Adding 90 is not enough, because the turn direction is mirrored too."] },
  { id: "adc-bolucu", t: "el", img: "el1", m: 13, n: ["Pil olduğundan boş görünüyor", "The battery looks emptier than it is"],
    s: ["Pil 12,4 V, ama kart 10,5 V okuyor. Boşa akım gitmesin diye bölücü 1 MΩ ve 330 kΩ ile kurulmuş; ortası doğrudan ADC pinine giriyor.", "The battery is at 12.4 V, yet the board reads 10.5 V. To save current the divider uses 1 MΩ and 330 kΩ, and its midpoint goes straight into the ADC pin."],
    tests: [
      [["ADC'nin gördüğü gerilimi yazdır", "Print the voltage the ADC sees"], 2, ["2,60 V. Hesaba göre 3,08 V olmalıydı.", "2.60 V. By calculation it should be 3.08 V."]],
      [["Pine 100 nF ekleyip yeniden oku", "Add 100 nF at the pin and read again"], 4, ["3,07 V.", "3.07 V."]],
      [["ADC referansını (VDDA) ölç", "Measure the ADC reference (VDDA)"], 3, ["3,30 V.", "3.30 V."]],
      [["Dirençleri söküp ölç", "Remove and measure the resistors"], 6, ["1,00 MΩ ve 331 kΩ.", "1.00 MΩ and 331 kΩ."]],
      [["Pili multimetreyle ölç", "Measure the battery"], 2, ["12,4 V.", "12.4 V."]]],
    best: [0, 1], c: [["Bölücünün direnci çok büyük; ADC'nin örnekleme kapasitörü dolmaya yetişemiyor", "The divider is too high-impedance, so the ADC's sampling capacitor cannot fill in time"], ["ADC referansı düşük", "A low ADC reference"], ["Dirençlerin toleransı kötü", "Poor resistor tolerance"], ["ADC girişi yanmış", "A damaged ADC input"], ["Pil yük altında çöküyor", "The battery sags under load"]],
    x: ["İki direnç paralelde 248 kΩ eder; ADC pini ise genelde 10–50 kΩ'dan az kaynak ister. 100 nF örnekleme anında yükü hazır verir, sonra ağır ağır dolar (τ ≈ 25 ms). Saniyede bir okuma için bu yeter; istersen örnekleme süresini de uzat.", "In parallel the two resistors make 248 kΩ, while an ADC pin usually wants less than 10–50 kΩ. The 100 nF supplies the charge at the sampling instant and refills slowly (τ ≈ 25 ms), fine for one reading a second. You can lengthen the sampling time too."] },
  { id: "kopru-alti", t: "ot", img: "ot4", m: 13, n: ["Köprünün altında sıçrayan konum", "The position that jumps under the bridge"],
    s: ["Tekne açık suda çizgi gibi gidiyor. Köprünün altından geçerken konumu birden yana sıçrıyor, dümen de peşinden kırılıyor. EKF; GNSS, IMU ve pervane hızını birleştiriyor.", "In open water the boat tracks like a ruler. Passing under a bridge its position suddenly jumps sideways and the rudder follows. An EKF fuses GNSS, IMU and propeller speed."],
    tests: [
      [["Ham GNSS konumunu kaydet", "Log the raw GNSS position"], 4, ["Köprü altında 4 metrelik sıçramalar var.", "4-metre jumps under the bridge."]],
      [["GNSS mesajındaki kovaryansa bak", "Look at the covariance in the GNSS message"], 2, ["Açık suda da köprü altında da 0,01 m².", "0.01 m² both in open water and under the bridge."]],
      [["IMU'nun dönüş hızını kaydet", "Log the IMU yaw rate"], 4, ["Sıçrama anında dönüş yok.", "No rotation at the moment of the jump."]],
      [["EKF'yi iki kat sık çalıştır", "Run the EKF twice as often"], 5, ["Değişmedi.", "No change."]],
      [["GNSS antenini değiştir", "Replace the GNSS antenna"], 9, ["Aynı yerde yine sıçrıyor.", "It still jumps at the same spot."]]],
    best: [0, 1], c: [["GNSS sürücüsü hatasını hep 10 cm bildiriyor, filtre de sıçramaya inanıyor", "The GNSS driver always claims 10 cm of error, so the filter believes the jump"], ["IMU manyetik alandan etkileniyor", "The IMU is disturbed magnetically"], ["EKF çok yavaş çalışıyor", "The EKF runs too slowly"], ["Anten bozuk", "A faulty antenna"], ["Pervane hızı yanlış ölçülüyor", "Propeller speed is measured wrongly"]],
    x: ["√0,01 = 0,1 m. Köprünün yansıttığı sinyal 4 m hata yaparken sürücü “10 cm'yim” diyor. Kovaryansı alıcının kendi doğruluk tahmininden doldur; ayrıca filtrenin beklediğinden çok uzak ölçümleri reddeden bir eşik koy. Kalman filtresi yalana karşı savunmasızdır.", "√0.01 = 0.1 m. While reflections cause 4 m of error, the driver claims 10 cm. Fill the covariance from the receiver's own accuracy estimate, and add a gate that rejects measurements far from the prediction. A Kalman filter has no defence against a lie."] },
  { id: "can-tek", t: "g", img: "g8", m: 11, n: ["Masada susan CAN", "CAN that fails only on the bench"],
    s: ["Aracın üstünde çalışan CAN kartını masaya aldın, yalnız ona enerji verdin. Şimdi “gönderildi” onayı hiç gelmiyor.", "You took a CAN board that works in the vehicle, put it on the bench and powered it alone. Now “transmit complete” never arrives."],
    tests: [
      [["CAN hattına osiloskop bağla", "Scope the CAN bus"], 5, ["Aynı çerçeve hiç durmadan tekrar ediyor.", "The same frame repeats without pause."]],
      [["Hata register'ını oku", "Read the error register"], 2, ["Son hata: ACK. Gönderme hata sayacı 128'de duruyor.", "Last error: ACK. The transmit error counter sits at 128."]],
      [["CANH–CANL direncini ölç", "Measure CANH–CANL resistance"], 3, ["Masada 60 Ω'luk sonlandırma takılı.", "60 Ω of termination is fitted on the bench."]],
      [["Bit hızını ölç", "Measure the bit rate"], 3, ["500 kbit/s, doğru.", "500 kbit/s, correct."]],
      [["Alıcı-verici çipi değiştir", "Replace the transceiver chip"], 9, ["Aynı.", "Same."]]],
    best: [1], c: [["Hatta çerçeveyi onaylayacak ikinci bir düğüm yok", "There is no second node to acknowledge the frame"], ["Sonlandırma eksik", "Missing termination"], ["Bit hızı yanlış", "A wrong bit rate"], ["Alıcı-verici yanmış", "A dead transceiver"], ["Çerçeve kimliği hatalı", "An invalid frame ID"]],
    x: ["CAN'de alan her düğüm ACK bitini baskın çeker. Tek başına kalan gönderici bunu görmez, çerçeveyi sonsuza dek yineler; sayaç 128'e çıkar ve orada kalır. Çözüm: hatta ikinci bir düğüm (USB–CAN bile olur) ya da test için loopback kipi.", "On CAN every receiver drives the ACK bit dominant. A lone sender never sees it and repeats forever; the counter climbs to 128 and stays. Add a second node (a USB–CAN adapter will do) or use loopback mode for tests."] },
  { id: "sicrayan-arac", t: "al", img: "al6", m: 12, n: ["Acil durdurma kalkınca fırlayan araç", "The vehicle that leaps after an e-stop"],
    s: ["Hız kontrolü PI ile yapılıyor. Acil durdurmada 20 saniye bekleyen araç, düğme açılınca ileri fırlıyor. Beklemeden kalkınca sorun yok.", "Speed is controlled by a PI loop. After 20 seconds in e-stop the vehicle leaps forward once released. Without the wait it starts fine."],
    tests: [
      [["Beklerken hata ve integral terimini kaydet", "Log error and integral while waiting"], 4, ["Hata sabit 0,5 m/s. İntegral sürekli büyüyor.", "Error stays at 0.5 m/s. The integral keeps growing."]],
      [["Kp'yi yarıya indir", "Halve Kp"], 3, ["Yine fırlıyor.", "It still leaps."]],
      [["Encoder'ı kontrol et", "Check the encoder"], 4, ["Dururken 0, giderken doğru.", "0 when still, right when moving."]],
      [["Sürücünün girişindeki PWM'i ölç", "Measure PWM at the driver input"], 4, ["Acil durdurmadayken bile %100.", "100 % even during the e-stop."]],
      [["Motor kablolarını kontrol et", "Check the motor cables"], 6, ["Sağlam.", "Fine."]]],
    best: [0], c: [["Araç tutulurken integral birikiyor", "The integral accumulates while the vehicle is held"], ["Kp çok büyük", "Kp is too large"], ["Encoder dururken yanlış okuyor", "The encoder misreads at standstill"], ["Motor sürücü takılı kalıyor", "The motor driver sticks"], ["Acil durdurma düğmesi zıplıyor", "The e-stop button bounces"]],
    x: ["Hata 0,5 m/s iken 20 saniyede integral 0,5 × 20 = 10 olur ve bırakınca hepsi motora gider. İki kural: çıkış kapalıyken integrali sıfırla, çıkış sınıra dayandığında da biriktirmeyi durdur (anti-windup).", "At 0.5 m/s of error the integral reaches 0.5 × 20 = 10 in 20 seconds and all of it hits the motor on release. Two rules: reset the integral while the output is disabled, and stop accumulating when the output saturates (anti-windup)."] },
  { id: "oncelik", t: "g", img: "g9", m: 13, n: ["En önemli görev neden bekliyor?", "Why does the top task wait?"],
    s: ["FreeRTOS'ta kontrol görevi en yüksek öncelikte ve 10 ms'de bir çalışmalı. Telemetri yoğunken bazen 40 ms gecikiyor. Üçüncü, en düşük öncelikli görev I2C sensörü okuyup SD karta yazıyor. Kontrol görevi de aynı I2C'yi kullanıyor.", "In FreeRTOS the control task has top priority and must run every 10 ms. When telemetry is busy it is sometimes 40 ms late. A third, lowest-priority task reads an I2C sensor and writes to SD. The control task uses the same I2C."],
    tests: [
      [["Görev izini (trace) kaydet", "Record a task trace"], 6, ["Kontrol I2C kilidini bekliyor. Kilit en düşük görevde, ama o sırada telemetri çalışıyor.", "Control waits for the I2C lock. The lowest task holds it, but telemetry is the one running."]],
      [["Kilidin nasıl oluşturulduğuna bak", "See how the lock was created"], 1, ["xSemaphoreCreateBinary().", "xSemaphoreCreateBinary()."]],
      [["İşlemci yükünü ölç", "Measure CPU load"], 3, ["%48.", "48 %."]],
      [["Kontrol görevinin önceliğini artır", "Raise the control task's priority"], 3, ["Değişmedi, zaten en yüksekti.", "No change, it was already the highest."]],
      [["I2C hızını 400 kHz yap", "Set I2C to 400 kHz"], 5, ["Gecikme 38 ms'ye indi, bitmedi.", "The delay fell to 38 ms, not gone."]]],
    best: [0, 1], c: [["Öncelik tersinmesi: kilidi tutan düşük görevi orta görev engelliyor", "Priority inversion: the middle task blocks the low task that holds the lock"], ["İşlemci yetişmiyor", "The CPU cannot keep up"], ["Kontrol önceliği düşük", "Control priority is too low"], ["I2C çok yavaş", "I2C is too slow"], ["SD kart bozuk", "A faulty SD card"]],
    x: ["Düşük görev kilidi bırakamıyor, çünkü telemetri ona sıra vermiyor. `xSemaphoreCreateMutex()` öncelik mirası yapar: kilidi tutan görev, bekleyenin önceliğine çıkar. İkili semaforda bu yoktur. Mars Pathfinder 1997'de aynı yüzden resetleniyordu.", "The low task cannot release the lock because telemetry starves it. `xSemaphoreCreateMutex()` has priority inheritance: the holder is lifted to the waiter's priority. A binary semaphore does not. Mars Pathfinder kept resetting for this reason in 1997."] },
  { id: "sessiz-tarama", t: "ot", img: "ot2", m: 9, n: ["Görünen ama gelmeyen tarama", "A topic you can see but not hear"],
    s: ["`ros2 topic list` /scan'i gösteriyor, `ros2 topic echo /scan` veri akıtıyor. Ama senin düğümünün geri çağrısı bir kez bile çalışmıyor.", "`ros2 topic list` shows /scan and `ros2 topic echo /scan` streams data. Yet your node's callback never runs, not even once."],
    tests: [
      [["`ros2 topic info -v /scan`", "`ros2 topic info -v /scan`"], 2, ["Yayıncı: BEST_EFFORT. Senin aboneliğin: RELIABLE.", "Publisher: BEST_EFFORT. Your subscription: RELIABLE."]],
      [["ROS_DOMAIN_ID'leri karşılaştır", "Compare ROS_DOMAIN_IDs"], 2, ["İki tarafta da 7.", "7 on both sides."]],
      [["Düğümü yeniden başlat", "Restart the node"], 2, ["Değişmedi.", "No change."]],
      [["Lidar sürücüsünün frekansına bak", "Check the lidar driver's rate"], 2, ["10 Hz.", "10 Hz."]],
      [["Çalışma alanını baştan derle", "Rebuild the workspace"], 7, ["Değişmedi.", "No change."]]],
    best: [0], c: [["QoS uyuşmuyor: garanti isteyen abone, garanti vermeyen yayıncıyla eşleşmez", "QoS mismatch: a reliable subscriber never matches a best-effort publisher"], ["Domain ID'ler farklı", "Different domain IDs"], ["Mesaj tipi yanlış", "A wrong message type"], ["Lidar veri göndermiyor", "The lidar sends nothing"], ["Düğüm eski derlenmiş kodla çalışıyor", "The node runs stale code"]],
    x: ["Echo, yayıncıya bakıp kendi ayarını ona uydurduğu için çalışıyor; senin düğümün uydurmuyor. Sensör verisi için `qos_profile_sensor_data` kullan. Düğümün çıktısında “incompatible QoS” uyarısı da vardır.", "Echo works because it adapts its settings to the publisher; your node does not. Use `qos_profile_sensor_data` for sensor data. The node's output also carries an “incompatible QoS” warning."] },
  { id: "kose", t: "al", img: "al4", m: 9, n: ["Rota iki kutunun arasından geçiyor", "The route squeezes between two boxes"],
    s: ["Kendi yazdığın A* çoğu haritada güzel çalışıyor. Ama bazen robot, köşe köşeye değen iki kutunun arasından geçmeye çalışıp takılıyor.", "Your own A* works nicely on most maps. But sometimes the robot tries to pass between two boxes that touch at a corner, and gets stuck."],
    tests: [
      [["Takıldığı yerde rota hücrelerini yazdır", "Print the route cells where it sticks"], 3, ["(4,4) → (5,5). (4,5) ve (5,4) dolu.", "(4,4) → (5,5). (4,5) and (5,4) are occupied."]],
      [["Çapraz adımları kapat", "Turn off diagonal steps"], 2, ["Artık takılmıyor, ama rota uzuyor.", "It no longer sticks, but routes get longer."]],
      [["Sezgisel fonksiyonu kontrol et", "Check the heuristic"], 3, ["Oktil uzaklık, doğru yazılmış.", "Octile distance, written correctly."]],
      [["Haritanın güncelliğine bak", "Check the map is current"], 3, ["Güncel. Kutular doğru yerde.", "Current. The boxes are in the right place."]],
      [["Konum hatasını ölç", "Measure the position error"], 4, ["2 cm.", "2 cm."]]],
    best: [0], c: [["Çapraz adımda iki yan hücrenin boş olduğu kontrol edilmiyor", "A diagonal step does not check that both side cells are free"], ["Sezgisel fonksiyon gerçeği aşıyor", "The heuristic overestimates"], ["Harita eski", "A stale map"], ["Konum hatası büyük", "A large position error"], ["Kapalı liste unutulmuş", "The closed list is missing"]],
    x: ["Izgarada nokta olan robot köşeden sızar, gerçek robot sızamaz. Çapraza ancak iki yan hücre de boşsa izin ver. Üstüne engelleri robot yarıçapı kadar şişir.", "On the grid the robot is a point and slips through a corner; the real one cannot. Allow a diagonal only when both side cells are free, and inflate obstacles by the robot radius on top."] },
  { id: "kutuda-olen", t: "el", img: "el6", m: 13, n: ["Kapak kapanınca ölen kart", "The board that dies with the lid on"],
    s: ["Kart masada saatlerce çalışıyor. Su geçirmez kutuya koyunca beş dakikada bir kapanıp açılıyor. 12 V'tan 3,3 V'u doğrusal regülatör (LDO) yapıyor.", "On the bench the board runs for hours. Inside its waterproof box it cuts out every five minutes. A linear regulator (LDO) makes 3.3 V from 12 V."],
    tests: [
      [["3,3 V hattını on dakika kaydet", "Log the 3.3 V rail for ten minutes"], 6, ["Beşinci dakikada 0'a düşüyor, iki saniye sonra geri geliyor.", "It drops to 0 in minute five and returns two seconds later."]],
      [["Regülatörün sıcaklığını ölç", "Measure the regulator's temperature"], 2, ["Kapanmadan hemen önce 146 °C.", "146 °C just before it cuts out."]],
      [["Kartın akımını ölç", "Measure the board current"], 3, ["0,15 A, sabit.", "0.15 A, steady."]],
      [["12 V girişini izle", "Watch the 12 V input"], 4, ["12,1 V, düşüş yok.", "12.1 V, no dips."]],
      [["Kutuda nem var mı bak", "Check the box for moisture"], 3, ["Kuru.", "Dry."]]],
    best: [0, 1], c: [["LDO aşırı ısınıp kendini kapatıyor", "The LDO overheats and shuts itself down"], ["Kutuda kısa devre oluyor", "Something shorts inside the box"], ["Akım sınırı aşılıyor", "The current limit trips"], ["12 V kaynağı kesiliyor", "The 12 V source drops out"], ["Nem devreyi bozuyor", "Moisture upsets the circuit"]],
    x: ["(12 − 3,3) × 0,15 = 1,3 W. Küçük kılıf watt başına yaklaşık 90 °C ısınır: 1,3 × 90 ≈ 117 °C, kapalı kutunun 35 °C'si de eklenince koruma sınırına dayanır. 12 V'tan 3,3 V'a inerken buck dönüştürücü kullan; ısı onda birine iner.", "(12 − 3.3) × 0.15 = 1.3 W. A small package rises about 90 °C per watt: 1.3 × 90 ≈ 117 °C, plus the box's 35 °C reaches the protection limit. Going from 12 V to 3.3 V calls for a buck converter, with roughly a tenth of the heat."] },
  { id: "yarim-kimlik", t: "g", img: "g3", m: 10, n: ["Kimliği yarıya inen sensör", "The sensor whose ID halved"],
    s: ["SPI sensörünün kimlik register'ı 0x68 olmalı, sen hep 0x34 okuyorsun. Ölçümler de anlamsız.", "The SPI sensor's ID register should read 0x68, but you always get 0x34. The measurements make no sense either."],
    tests: [
      [["0x68 ile 0x34'ü ikilik yaz", "Write 0x68 and 0x34 in binary"], 1, ["01101000 ve 00110100: bir bit sağa kaymış.", "01101000 and 00110100: shifted right by one bit."]],
      [["Veri sayfasındaki SPI kipine bak", "Check the SPI mode in the datasheet"], 3, ["Kip 1 (CPOL 0, CPHA 1). Kodda kip 0 yazıyor.", "Mode 1 (CPOL 0, CPHA 1). The code says mode 0."]],
      [["Saati 100 kHz'e indir", "Drop the clock to 100 kHz"], 2, ["Yine 0x34.", "Still 0x34."]],
      [["Yedek sensör tak", "Fit a spare sensor"], 6, ["O da 0x34.", "Also 0x34."]],
      [["MISO'nun gerilim seviyesini ölç", "Measure MISO voltage levels"], 3, ["0 V ve 3,3 V, temiz.", "0 V and 3.3 V, clean."]]],
    best: [0, 1], c: [["SPI kipi yanlış: veri yanlış kenarda okunuyor", "Wrong SPI mode: data is sampled on the wrong edge"], ["Saat çok hızlı", "The clock is too fast"], ["Sensör bozuk", "A faulty sensor"], ["Bayt sırası ters", "Swapped byte order"], ["MISO seviyesi düşük", "Weak MISO levels"]],
    x: ["Sensör yeni biti yükselen kenarda koyuyor, sen de tam o anda bir önceki biti okuyorsun; her şey bir bit sağa kayıyor. Okunan sayı doğrusunun tam yarısı ya da iki katıysa önce saat kenarını düşün.", "The sensor puts out a new bit on the rising edge, exactly when you sample, so you get the previous one and everything shifts right by a bit. When a value is exactly half or double, suspect the clock edge first."] },
  { id: "altmisbes", t: "al", img: "al5", m: 9, n: ["65. saniyede çıldıran istasyon", "The station that goes wild at 65 seconds"],
    s: ["Kıyı istasyonu saniyede bir paket yollamalı. İlk bir dakika kusursuz, sonra hiç durmadan yollayıp telsizi kilitliyor.", "A shore station should send one packet a second. The first minute is perfect, then it sends nonstop and jams the radio."],
    tests: [
      [["Paketlerin zamanını kaydet", "Log the packet times"], 3, ["65. saniyeye kadar düzenli, sonra her döngüde bir paket.", "Regular until second 65, then one packet per loop."]],
      [["Zamanlama kodunu oku", "Read the timing code"], 2, ["`uint16_t son; if (millis() - son >= 1000) { son = millis(); yolla(); }`", "`uint16_t last; if (millis() - last >= 1000) { last = millis(); send(); }`"]],
      [["Boş RAM'i izle", "Watch free RAM"], 4, ["Sabit.", "Constant."]],
      [["Telsiz modülünü değiştir", "Swap the radio module"], 6, ["Aynı.", "Same."]],
      [["Beslemeyi ölç", "Measure the supply"], 3, ["5,01 V.", "5.01 V."]]],
    best: [0, 1], c: [["Son zaman 16 bitte tutuluyor; 65 535 ms'den sonra fark hep büyük çıkıyor", "The last time is kept in 16 bits; past 65,535 ms the difference is always large"], ["RAM sızıyor", "A memory leak"], ["Telsiz bozuk", "A faulty radio"], ["millis() taşıyor", "millis() overflows"], ["Kesme döngüyü tetikliyor", "An interrupt triggers the loop"]],
    x: ["66. saniyede `son` 66000 yerine 464 tutar; 66000 − 464 her zaman 1000'den büyüktür. Zaman damgasını `uint32_t` yap. millis() 32 bittir ve kendisi ancak 49,7 günde taşar; çıkarma işlemi o taşmayı da doğru geçer.", "At second 66 `last` holds 464 instead of 66000, and 66000 − 464 always exceeds 1000. Store the timestamp in `uint32_t`. millis() is 32-bit, wraps only after 49.7 days, and the subtraction survives that wrap too."] }
];
// Araç sistemleri: u = besleyen bölümler (alan + bölüm sırası). Yarısı bitince sistem çalışır.
// Vehicle systems: u = units that feed it. A system runs once half of its lessons are done.
const SYS = [
  { id: "guc", n: ["Güç", "Power"], u: ["el0", "el1", "el2", "el6"], d: ["Pil, bölücüler, akım bütçesi", "Battery, dividers, current budget"] },
  { id: "kart", n: ["Kontrol kartı", "Control board"], u: ["g0", "g1", "g2"], d: ["Çip uyanır, pinler çalışır", "The chip wakes, the pins work"] },
  { id: "surucu", n: ["Motor sürücü", "Motor driver"], u: ["el3", "el4", "el7"], d: ["MOSFET ve köprü iticiyi döndürür", "MOSFETs and bridge spin the thruster"] },
  { id: "yazilim", n: ["Kontrol yazılımı", "Control software"], u: ["g3", "g4", "g5", "al0", "al1", "al7"], d: ["Zamanında ve hatasız çalışan kod", "Code that runs on time"] },
  { id: "koruma", n: ["Koruma ve acil durdurma", "Protection and e-stop"], u: ["el5", "el8", "g11"], d: ["Bir şey ters giderse güvenle durur", "Stops safely when things go wrong"] },
  { id: "telsiz", n: ["Haberleşme", "Communication"], u: ["g6", "g8"], d: ["Kıyıya durum bildirir", "Reports to shore"] },
  { id: "cekirdek", n: ["RTOS ve kendi kartın", "RTOS and your own PCB"], u: ["g7", "g9", "g10", "g12", "el9", "al3", "al5"], d: ["Görevler birbirini bekletmez", "Tasks never block each other"] },
  { id: "beyin", n: ["Görev bilgisayarı", "Mission computer"], u: ["ot0", "ot1", "ot2", "ot3"], d: ["Raspberry Pi ve ROS 2", "Raspberry Pi and ROS 2"] },
  { id: "konum", n: ["Konumlama", "Localisation"], u: ["ot4", "ot5"], d: ["GNSS, IMU ve EKF", "GNSS, IMU and EKF"] },
  { id: "rota", n: ["Rota", "Route"], u: ["ot7", "ot8", "ot10", "al4", "al2"], d: ["Noktadan noktaya yol bulur", "Finds its way between points"] },
  { id: "lidar", n: ["Lidar", "Lidar"], u: ["ot6"], d: ["Engeli uzaktan görür", "Sees obstacles from afar"] },
  { id: "goz", n: ["Kamera", "Camera"], u: ["ot9", "al6"], d: ["Şamandırayı tanır", "Recognises buoys"] }
];
// Tekne çizimi: lv = sistem -> 0 çizim, 1 montajda, 2 çalışıyor, 3 tam güç / boat drawing by system level
const BOAT = (lv, name) => {
  const g = (id, body) => `<g class="sy l${lv[id] || 0}" data-sy="${id}">${body}</g>`, on = id => (lv[id] || 0) > 1;
  const wave = (y, o, c) => `<path class="wv ${c}" d="M-40 ${y}${"q10 -5 20 0t20 0".repeat(12)}V270H-40Z" fill="#8f7220" opacity="${o}"/>`;
  return `<svg class="boat" viewBox="0 0 400 250" role="img" aria-hidden="true"><defs><pattern id="bp" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#fff" stroke-opacity=".07"/></pattern><linearGradient id="hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf4"/><stop offset="1" stop-color="#cfcab8"/></linearGradient></defs><rect width="400" height="250" fill="url(#bp)"/>
${g("rota", `<rect x="288" y="14" width="98" height="64" rx="6" fill="#1b1a15" stroke="#ffc72e"/><path d="M288 34H386M288 56H386M320 14V78M354 14V78" stroke="#fff" stroke-opacity=".1"/><path id="rt" d="M298 66L318 40L346 52L374 26" fill="none" stroke="#ffc72e" stroke-width="2" stroke-dasharray="4 3"/><circle cx="298" cy="66" r="3" fill="#ffc72e"/><circle cx="318" cy="40" r="3" fill="#ffc72e"/><circle cx="346" cy="52" r="3" fill="#ffc72e"/><circle cx="374" cy="26" r="4" fill="#ffc72e"/>${on("rota") ? `<circle class="mv" r="4" fill="#fff"/>` : ""}`)}
${wave(196, .35, "a")}
<g class="buoy"><path d="M364 196L369 170H377L382 196Z" fill="#ffc72e"/><path d="M367 182H379" stroke="#fff" stroke-width="3"/><path d="M373 170V160" stroke="#ece8da" stroke-width="2"/><circle cx="373" cy="158" r="3" fill="#ffc72e"/></g>
<g class="hullg">
${g("konum", `<path d="M166 119a12 12 0 0 1 24 0Z" fill="#fffdf4" stroke="#6b675a"/><g transform="translate(44 40) rotate(28)"><path d="M-27 -6H-10V6H-27ZM10 -6H27V6H10Z" fill="#26241d" stroke="#ffc72e"/><path d="M-21 -6V6M-16 -6V6M16 -6V6M21 -6V6M0 7V13" stroke="#ffc72e"/><rect x="-7" y="-7" width="14" height="14" rx="2" fill="#ece8da" stroke="#6b675a"/></g>${on("konum") ? `<path class="fl1" d="M54 50L170 108" stroke="#ffd968" stroke-width="2" stroke-dasharray="3 6"/>` : ""}`)}
${g("telsiz", `<path d="M126 158V72M120 158h12M126 96l-7 8M126 96l7 8" stroke="#ece8da" stroke-width="3" fill="none"/><circle cx="126" cy="70" r="4" fill="#ffc72e"/>${on("telsiz") ? `<g class="rd" fill="none" stroke="#ffc72e" stroke-width="2"><path d="M115 81a15 15 0 0 1 0-22M137 81a15 15 0 0 0 0-22"/><path d="M107 88a25 25 0 0 1 0-36M145 88a25 25 0 0 0 0-36"/></g>` : ""}`)}
${g("lidar", `<rect x="200" y="103" width="22" height="16" rx="4" fill="#1b1a15" stroke="#ffc72e"/><path d="M200 111H222" stroke="#ffc72e" stroke-width="2"/>${on("lidar") ? `<g class="ls" stroke="#ffe08a" stroke-width="1.6"><path d="M224 109L356 92"/><path d="M224 111L360 118"/><path d="M224 113L358 146"/></g>` : ""}`)}
${g("beyin", `<path d="M148 158V128q0-8 8-8H226l22 38Z" fill="#e4dfcc" stroke="#6b675a"/><path d="M160 130H196V148H160Z" fill="#1b1a15"/><path d="M206 130H222L232 148H206Z" fill="#1b1a15"/>${on("beyin") ? `<g class="scr" fill="#ffd968"><rect x="164" y="134" width="20" height="2.4"/><rect x="164" y="139" width="27" height="2.4"/><rect x="164" y="144" width="14" height="2.4"/></g>` : ""}`)}
${g("goz", `<rect x="244" y="141" width="16" height="11" rx="3" fill="#1b1a15" stroke="#ffc72e"/><circle cx="260" cy="146.5" r="3.5" fill="#ffc72e"/>${on("goz") ? `<path class="cn" d="M264 146L360 156V200Z" fill="#ffc72e" opacity=".18"/><path class="bx" d="M356 164v-10h10M380 154h10v10M390 190v10h-10M366 200h-10v-10" fill="none" stroke="#ffd968" stroke-width="2.5"/>` : ""}`)}
<path d="M54 158H318L360 147L341 194Q335 210 318 210H82Q64 210 60 192Z" fill="url(#hl)" stroke="#6b675a" stroke-width="1.5"/><path d="M61.500 198H339L336 204Q330 210 318 210H82Q68 210 63 202Z" fill="#ffc72e"/>
<text x="322" y="176" text-anchor="middle" class="bn">${name}</text>
<rect x="82" y="165" width="204" height="30" rx="5" fill="#26241d" stroke="#6b675a"/>
${g("koruma", `<path d="M66 158V151H78V158Z" fill="#ffc72e" stroke="#7a5f14"/><path d="M63 151q0-7 9-7t9 7Z" fill="#14130f" stroke="#ece8da"/><path d="M92 158V150" stroke="#ece8da" stroke-width="3"/><circle cx="92" cy="146" r="4" fill="#ffc72e"/>${on("koruma") ? `<circle class="bk" cx="92" cy="146" r="10" fill="#ffc72e" opacity=".4"/>` : ""}`)}
${g("guc", `<rect x="88" y="170" width="40" height="20" rx="3" fill="#26241d" stroke="#ffd968"/><path d="M128 176h4v8h-4" fill="#ffd968" stroke="#ffd968"/><path d="M96 175v10M104 175v10M112 175v10M120 175v10" stroke="#ffd968" stroke-width="4"/>`)}
${g("surucu", `<rect x="138" y="170" width="26" height="20" rx="2" fill="#26241d" stroke="#ffc72e"/><path d="M143 170v20M148 170v20M153 170v20M158 170v20" stroke="#ffc72e" stroke-width="1.5"/><path d="M70 208V217" stroke="#6b675a" stroke-width="6"/><rect x="54" y="214" width="36" height="13" rx="6" fill="#1b1a15" stroke="#ffc72e"/><path class="${on("surucu") ? "pr" : ""}" d="M51 208q-5 6 0 12q5 6 0 13" fill="none" stroke="#ffd968" stroke-width="3.5"/>${on("surucu") ? `<g class="wk2" stroke="#fff3cf" stroke-width="2"><path d="M42 214H8"/><path d="M42 221H-4"/><path d="M42 228H14"/></g>` : ""}`)}
${g("kart", `<rect x="172" y="170" width="34" height="20" rx="2" fill="#26241d" stroke="#ffd968"/><rect x="182" y="174" width="14" height="12" fill="#14130f" stroke="#ffc72e"/><circle class="${on("kart") ? "bk" : ""}" cx="201" cy="175" r="2.2" fill="#ffc72e"/><path d="M176 173v14" stroke="#ffc72e" stroke-width="2" stroke-dasharray="2 2"/>`)}
${g("cekirdek", `<rect x="214" y="170" width="28" height="20" rx="2" fill="#26241d" stroke="#ffc72e"/><g class="${on("cekirdek") ? "tk" : ""}" stroke="#fff3cf" stroke-width="3"><path d="M218 175h9"/><path d="M225 180h12"/><path d="M219 185h7"/></g>`)}
${g("yazilim", `<rect x="250" y="170" width="30" height="20" rx="2" fill="#14130f" stroke="#ffc72e"/><g class="${on("yazilim") ? "cd" : ""}" stroke="#ffd968" stroke-width="2"><path d="M254 175h12"/><path d="M258 179h16"/><path d="M258 183h9"/><path d="M254 187h5"/></g>`)}
</g>${wave(202, .5, "b")}</svg>`;
};
// Sistemler üniteleri konumla değil nesneyle tutar; araya ünite eklenince kaymaz. Yeni ünite: unitBefore(..., { sy: "guc" })
SYS.forEach(s => { s.us = s.u.map(x => { const [, a, b] = /^([a-z]+)(\d+)$/.exec(x); return TRACKS.find(t => t.id == a).units[b]; }); });
const unitSys = () => TRACKS.forEach(t => t.units.forEach(u => { if (u.sy && !SYS.some(s => s.us.includes(u))) SYS.find(s => s.id == u.sy).us.push(u); }));
