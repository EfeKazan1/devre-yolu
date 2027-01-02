# Devre Yolu

Gömülü sistemler, elektronik, otonomi ve algoritmayı yaparak öğreten uygulama: devre bağla, arıza bul, bulmaca çöz, kod yaz.

<a href="https://efekazan1.github.io/devre-yolu/"><img src="simge/ac.png" width="300" alt="Uygulamayı aç"></a>

Kurulum yok, ücretsiz, hesap açmadan da denenir. Düğmeye basınca tarayıcıda açılır: **https://efekazan1.github.io/devre-yolu/**

**English:** Learn embedded systems by doing, from your first Arduino LED to ATmega328P registers: 427 lessons, in Turkish and English. [Open the app](https://efekazan1.github.io/devre-yolu/) and press **EN** on the first screen. Free, works offline, and an account is optional.

[![Devre Yolu](simge/paylas.png)](https://efekazan1.github.io/devre-yolu/)

## Nasıl oynanır?

1. Uygulamayı aç ve **Başla**'ya bas. Hiç bilmiyorsan sorun değil: ilk ders kartı tanıtıyor.
2. Temelin varsa ana ekrandan doğrudan ileri bir bölüme geç.
3. Her konu iki turda biter: önce öğrenirsin, sonra karışık sırayla tekrar edersin.
4. Sıkılınca **Bulmaca**'ya, **Arıza masası**'na ya da **Sınav**'a geç.

E-posta ve şifreyle hesap açarsan ilerlemen telefonda ve bilgisayarda aynı kalır: nereden girersen gir, kaldığın yerden devam edersin. Hesapsız oynarsan ilerleme yalnız o cihazda durur.

## Telefona kur

- **iPhone:** Linki Safari'de aç. Adresin solundaki üç çizgi, Paylaş, aşağı ok, Ana Ekrana Ekle. iOS 26'da Paylaş sağdaki ••• içinde.
- **Android:** Linki Chrome'da aç, "Kur" düğmesine ya da menüde Ana ekrana ekle'ye bas.
- **Mac / Windows:** Chrome'da adres çubuğundaki yükle simgesi; Safari'de Dosya, Dock'a Ekle.

İlk açılıştan sonra internetsiz de çalışır.

## İçinde ne var?

- 427 ders, 54 ünite: gömülü yazılım, elektronik, otonomi (Python, Raspberry Pi, ROS 2, SLAM, Nav2), algoritma
- Sıfırdan başlar: her ünitenin başında uzun bir tanıtım var, ilk ünite kartı tanıtır
- Her konu iki turda biter: önce öğren, sonra karışık sırayla tekrar et
- 19 bulmaca türü: PWM atölyesi, map tezgâhı, satır satır kod izleme, robotun kararı, ROS 2 masası, labirentte lidar, devre sudokusu, pin yerleştirme, görev zamanlama, durum makinesi...
- 55 deneylik laboratuvar: her simülasyon önce anlatılır, sonra adım adım denenir ve ne olduğu söylenir. En sonda "Sıra sende": 176 üreteç her turda yeni sorular kurar, turlar geçtikçe zorlaşır
- Dört yol paralel ilerler (32 durak). Elektronik durakları zorunludur: gömülüde bir bölüm bitince ona bağlı elektronik bölümü bitmeden sonraki açılmaz, bilen kısa bir sınavla geçer. Otonomi ve algoritma durakları öneridir
- Her bölümün sonunda 10 soruluk sınav (7 doğru yeter, kalmak bir şeyi kilitlemez), gömülü yolun sonunda elektronikle karışık 20 soruluk genel sınav
- Kod yapbozu: hazır C, Python ve algoritma parçalarını doğru sıraya koy, çalıştır, sonucu gör (41 yapboz)
- ROS 2 sıfırdan: node, topic, servis, action, parametre ve launch, hepsi tek bir kaplumbağa üstünde
- Ekranda okunan 16 datasheet özeti (ATmega328P, IRLZ44N, MPU-6050, BMS...) ve ATmega328P'den 39 register sayfası ve tablo
- Gömülü yol sıfırdan başlar: önce Arduino ve küçük projeler, sonra bitler, sonra DDRB ve PORTB, derleyici ve linker, datasheet okumak ve timer. UART, I2C ve SPI önce Arduino ile, sonra register'larla anlatılır, Modbus ve CAN STM32'den sonra gelir
- 23 canlı anlatım: potansiyometre, map, PWM, kesme, I2C, pointer, H köprüsü, PID, SLAM gibi zor konular bir dakikadan kısa, adım adım çizilen sahnelerle. Video değil, internetsiz de çalışır
- Maskot Cıvata: takılınca ipucu verir, cevabı söylemez. Sesler ayarlardan kapanır
- Profil: isteğe bağlı takma ad ve 13 hazır figür. Soyadı ya da fotoğraf istemez
- Hesap makinesi istemez: sorular mantık ister, telefonda dokunarak cevaplanır
- Şema okuma, devreyi kendin bağlama, arıza masası, günlük sınav, yanlışların tekrarı
- VS Code'da yazılan 18 C ve Python görevi: Lab > Kod görevleri

## Kendi bilgisayarında çalıştırmak

Düz HTML, CSS ve JavaScript. Derleme adımı ve bağımlılık yok.

```sh
git clone https://github.com/EfeKazan1/devre-yolu.git
cd devre-yolu
python3 -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000` adresini aç.

Giriş için Google Firebase kullanılır. Kendi kopyanı yayınlarsan `js/hesap-ayar.js` dosyasına kendi Firebase ayarını yaz; boş bırakırsan giriş görünmez, her şey hesapsız çalışır. Kayıt kuralları `firestore.rules` dosyasında.

## Yapan

**Süleyman Efe Kazan** · [GitHub](https://github.com/EfeKazan1) · [LinkedIn](https://www.linkedin.com/in/s%C3%BCleyman-efe-kazan-0a21632b8/)

Bilgisayar mühendisliği öğrencisi. Gömülü yazılım ve otonom araçlar üzerine çalışıyor, TEKNOFEST İnsansız Kara Aracı takımı [Tulgar](https://tulgar-ika.vercel.app)'ın kaptanı.

- [avr-uart](https://github.com/EfeKazan1/avr-uart): ATmega328P'de kütüphanesiz, kesmeli UART'tan RS-485 üzerinde Modbus sıcaklık düğümüne altı adım
- [ros2-car-project](https://github.com/EfeKazan1/ros2-car-project): ROS 2 ve Gazebo'da lidarla engelden kaçan otonom araç

Fotoğrafların kaynakları ve lisansları uygulamada: Ayarlar > Fotoğrafların kaynakları.
