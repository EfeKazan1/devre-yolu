// Otonomi: Raspberry Pi, ROS 2, SLAM, Nav2
"use strict";
{
const t = track("ot", "Otonomi", "Autonomy", "t-ot");
unit(t, "Raspberry Pi ve Linux", "Raspberry Pi and Linux", "Robotun beyni ile kasları arasındaki iş bölümü", "Splitting work between brain and muscles");
L(t, ["Pi mi, mikrodenetleyici mi?", "Pi or microcontroller?"],
["Hangi işi kim yapmalı ve neden.", "Who does which job, and why."],
["Linux hızlıdır ama söz vermez: görevin 1 ms gecikebilir.", "Linux is fast but makes no promises: your task may slip by milliseconds."], [
I("Raspberry Pi 5 bir bilgisayardır: Linux, kamera, ROS 2, yapay zekâ. STM32 ise bir refleks merkezidir: motor PWM'i, enkoder, acil durdurma. İyi robotta ikisi birlikte çalışır ve aralarında **UART / USB / CAN** ile konuşur.", "The Raspberry Pi 5 is a computer: Linux, camera, ROS 2, AI. The STM32 is the reflex centre: motor PWM, encoders, emergency stop. Good robots use both, talking over **UART / USB / CAN**."),
V("Bu iş kimin?", "Whose job is it?", ["Pi", "Pi"], ["MCU", "MCU"], [[["Kamerada nesne tanıma", "Object detection on camera"], true], [["20 kHz motor PWM'i", "20 kHz motor PWM"], false], [["Harita çıkarma (SLAM)", "Building a map (SLAM)"], true], [["Bağlantı kopunca motoru durdurma", "Stopping motors on link loss"], false]], "Güvenlik işi, Linux çökse bile çalışması gereken yerde durur.", "Safety lives where it still works if Linux crashes."),
Q("Pi'de Python ile 1 kHz motor kontrol döngüsü yazdın. Ortalama iyi, bazen 15 ms gecikiyor. Neden?", "A 1 kHz motor loop in Python on the Pi is fine on average but sometimes 15 ms late. Why?", [["Linux zamanlayıcısı ve Python'un bellek yönetimi araya giriyor", "The Linux scheduler and Python's runtime get in the way"], ["Pi'nin saati yavaş", "The Pi's clock is slow"], ["GPIO 1 kHz'i desteklemez", "GPIO cannot do 1 kHz"], ["USB kapalı", "USB is off"]], "PREEMPT_RT çekirdek gecikmeyi azaltır, ama en temizi döngüyü MCU'ya taşımaktır.", "A PREEMPT_RT kernel helps, but the clean answer is to move the loop to the MCU."),
Q("Raspberry Pi 5 GPIO'suna 5 V'luk sensör çıkışını doğrudan bağladın. Risk?", "You wire a 5 V sensor output straight to a Raspberry Pi 5 GPIO. Risk?", [["Pinler 3,3 V'luktur, 5 V zarar verir", "Pins are 3.3 V; 5 V damages them"], ["Sorun yok, 5 V toleranslı", "None, they tolerate 5 V"], ["Yalnız okuma ters olur", "The reading is just inverted"], ["Pi kendini kapatır ve korur", "The Pi shuts down to protect itself"]], "Elektronik bölümündeki bölücü ya da seviye çevirici kullanılır.", "Use the divider or level shifter from the electronics track."),
O("Robotun veri yolunu sırala: engelden duruşa.", "Order the data path from obstacle to stop.", [["Lidar taraması Pi'ye gelir", "Lidar scan reaches the Pi"], ["Nav2 yeni hız hesaplar", "Nav2 computes a new velocity"], ["/cmd_vel sürücü node'una gider", "/cmd_vel goes to the driver node"], ["UART paketi STM32'ye ulaşır", "A UART packet reaches the STM32"], ["PID tekerlek hızını düşürür", "The PID slows the wheels"]], "Her okun bir gecikmesi vardır; toplamı robotun fren mesafesine yazılır.", "Every arrow has latency, and the sum adds to the stopping distance.") ]);
L(t, ["Robotta Linux", "Linux on the robot"],
["Terminal, izinler, servisler.", "Terminal, permissions, services."],
["`sudo` ile çözmek, sorunu genelde yalnız erteler.", "Solving it with `sudo` usually only postpones the problem."], [
P("Komutu işine eşle.", "Match the command to its job.", [["dmesg -w", ["Takılan USB'nin adını gör", "See the name of a plugged USB device"]], ["htop", ["CPU'yu kim yiyor", "Who is eating the CPU"]], ["ssh pi@robot.local", ["Robota uzaktan gir", "Log in remotely"]], ["journalctl -u robot -f", ["Servisin loglarını izle", "Follow a service's log"]]], "Bu dördü sahada en çok kullanacakların.", "These four are your field kit."),
Q("`Permission denied: '/dev/ttyUSB0'`. Kalıcı ve doğru çözüm?", "`Permission denied: '/dev/ttyUSB0'`. The lasting, correct fix?", [["Kullanıcıyı dialout grubuna ekle, yeniden giriş yap", "Add the user to dialout, log in again"], ["Her seferinde sudo", "sudo every time"], ["chmod 777 /dev", "chmod 777 /dev"], ["Baud'u düşür", "Lower the baud"]], "`sudo usermod -aG dialout $USER`. `-a` olmazsa diğer gruplardan çıkarsın!", "`sudo usermod -aG dialout $USER`. Without `-a` you are removed from your other groups!"),
Q("Lidar bazen ttyUSB0, bazen ttyUSB1 oluyor. Kalıcı isim?", "The lidar is sometimes ttyUSB0, sometimes ttyUSB1. A stable name?", [["udev kuralıyla seri numarasından /dev/lidar bağı", "A udev rule linking its serial number to /dev/lidar"], ["Önce lidarı takmak", "Plug the lidar first"], ["İki portu da denemek", "Try both ports"], ["USB hub kullanmak", "Use a USB hub"]], "`/dev/serial/by-id/` altındaki hazır bağlar da iş görür.", "The ready-made links under `/dev/serial/by-id/` work too."),
F("Robot açılınca çalışan systemd servisi.", "A systemd service that starts with the robot.", c`
[Unit]
After=‹network-online.target›
[Service]
User=pi
ExecStart=/home/pi/baslat.sh
‹Restart›=on-failure
[Install]
‹WantedBy›=multi-user.target`, ["Repeat", "Before", "sleep.target"], "Çöken program kendi kendine kalkar; Linux tarafının watchdog'u gibi düşün.", "A crashed program comes back by itself; think of it as Linux's watchdog."),
Q("`source /opt/ros/jazzy/setup.bash` neden her terminalde gerekir?", "Why is `source /opt/ros/jazzy/setup.bash` needed in every terminal?", [["Ortam değişkenleri yalnız o kabukta yaşar", "Environment variables live only in that shell"], ["ROS her seferinde kurulur", "ROS installs each time"], ["Sürücüleri yükler", "It loads drivers"], ["Ağı açar", "It opens the network"]], "`~/.bashrc`'ye ekleyebilirsin. systemd servisi .bashrc okumaz; betiğin içinde ayrıca source et.", "Put it in `~/.bashrc`. A systemd service does not read .bashrc, so source it in your script too.") ]);
L(t, ["Pi ile MCU köprüsü", "The Pi–MCU bridge"],
["Python'dan kendi binary protokolüne.", "From Python to your own binary protocol."],
["Seri port bayt akışıdır; `read(13)` tam paketin başını vermez.", "Serial is a byte stream; `read(13)` does not promise the start of a packet."], [
I("Python'daki `struct`, C'deki yapının bayt karşılığını üretir. `<` little-endian ve **padding yok** demektir.", "Python's `struct` produces the bytes of a C structure. `<` means little-endian with **no padding**.", { c: c`
import serial, struct
ser = serial.Serial("/dev/ttyUSB0", 115200, timeout=0.05)

def hiz_gonder(v, w):                     # m/s, rad/s
    veri = struct.pack("<hh", int(v*1000), int(w*1000))
    govde = bytes([len(veri), 0x01]) + veri
    ser.write(b"\xAA" + govde + struct.pack("<H", crc16(govde)))` }),
P("struct harfini C türüne eşle.", "Match struct letters to C types.", [["B", "uint8_t"], ["h", "int16_t"], ["I", "uint32_t"], ["f", "float"]], "Büyük harf işaretsizdir.", "Upper case is unsigned."),
N("`struct.calcsize(\"<BhIf\")` kaç?", "What is `struct.calcsize(\"<BhIf\")`?", 11, 0, "bayt", "1 + 2 + 4 + 4 = 11. `<` olmadan hizalama yüzünden 12 çıkar.", "1 + 2 + 4 + 4 = 11. Without `<`, alignment makes it 12."),
B("Uzun çalışınca paketler kayıyor ve hiç düzelmiyor. Hangi satır?", "After a while packets slip and never recover. Which line?", c`
while True:
    paket = ser.read(9)
    if paket[0] != 0xAA:
        continue
    isle(paket)`, 2, "Bir bayt kaybolursa hep 9'arlı yanlış pencereler okunur. Bayt bayt SOF ara ya da MCU'daki durum makinesinin aynısını kur.", "Lose one byte and you read misaligned windows of 9 forever. Hunt for the SOF byte by byte, or mirror the MCU state machine."),
Q("Pi donarsa araç son hızla gitmeye devam etmesin. Nereye ne koyarsın?", "If the Pi freezes the car must not keep driving. What goes where?", [["MCU'ya: 200 ms geçerli komut yoksa hızı sıfırla", "On the MCU: no valid command for 200 ms means zero speed"], ["Pi'ye: try/except", "On the Pi: try/except"], ["Pi'ye: watchdog yazılımı, yalnız o", "On the Pi: only a software watchdog"], ["Kabloya sigorta", "A fuse on the cable"]], "“Komut zaman aşımı” her robotun ilk güvenlik özelliğidir.", "A command timeout is the first safety feature of any robot."),
Q("Arduino Uno'yu Pi'ye USB ile takıp portu açınca Arduino resetleniyor. Neden?", "Opening the serial port resets the Arduino Uno. Why?", [["Port açılınca DTR düşer ve kapasitör üzerinden RESET'i çeker", "DTR drops on open and pulls RESET through a capacitor"], ["USB gerilimi düşer", "USB voltage sags"], ["Baud yanlış", "Wrong baud"], ["Pi komut gönderir", "The Pi sends a command"]], "Bootloader için konmuş özelliktir. Portu açtıktan sonra ~2 s bekle ya da portu hep açık tut.", "It is there for the bootloader. Wait about 2 s after opening, or keep the port open.") ]);
L(t, ["Kamera ve sensör verisi", "Camera and sensor data"],
["Veri miktarı, zaman damgası, gecikme.", "Data volume, timestamps, latency."],
["Damgasız ölçüm robotta neredeyse işe yaramaz.", "On a robot a measurement without a timestamp is nearly useless."], [
N("640×480 RGB (3 bayt), 30 kare/s. Ham akış kaç MB/s? (bir ondalık, 1 MB = 10⁶)", "640×480 RGB (3 bytes) at 30 fps. Raw stream in MB/s? (one decimal, 1 MB = 10⁶)", 27.6, .1, "MB/s", "640·480·3·30 = 27,6 MB/s. Wi-Fi'dan ham görüntü bu yüzden akmaz, sıkıştırılmış topic kullanılır.", "640·480·3·30 = 27.6 MB/s. That is why raw images choke Wi-Fi; use compressed topics."),
N("Robot 1,5 m/s gidiyor. Algılamadan frene toplam gecikme 200 ms. Fren başlamadan kaç cm gider?", "The robot moves at 1.5 m/s with 200 ms from sensing to braking. How many cm before braking starts?", 30, .1, "cm", "1,5 · 0,2 = 0,30 m.", "1.5 · 0.2 = 0.30 m."),
Q("Zaman damgası nerede vurulmalı?", "Where should the timestamp be taken?", [["Ölçüme en yakın yerde: sürücüde ya da MCU'da", "Closest to the measurement: driver or MCU"], ["Veriyi işledikten sonra", "After processing"], ["Ekrana basarken", "When displaying"], ["Fark etmez", "Anywhere"]], "Geç damga, dönüşte haritayı kaydırır: robot o arada dönmüştür.", "A late stamp smears the map during turns: the robot has moved meanwhile."),
P("Sensörü ölçtüğüne eşle.", "Match the sensor to what it measures.", [["2D lidar", ["Tek düzlemde mesafeler", "Distances in one plane"]], ["IMU", ["İvme ve açısal hız", "Acceleration and angular rate"]], [["Enkoder", "Encoder"], ["Tekerlek dönüşü", "Wheel rotation"]], [["Derinlik kamerası", "Depth camera"], ["Piksel başına uzaklık", "Distance per pixel"]]], "2D lidar masanın yalnız ayaklarını görür; tablasını görmez.", "A 2D lidar sees a table's legs, not its top."),
Q("Enkoder: 11 darbe/tur, x4 sayım, 1:30 redüktör. Tekerlek turu başına kaç sayım?", "Encoder: 11 pulses/rev, x4 decoding, 1:30 gearbox. Counts per wheel turn?", ["1320", "330", "44", "3960"], "11 · 4 · 30 = 1320.", "11 · 4 · 30 = 1320.") ]);

unit(t, "ROS 2'ye giriş", "Getting into ROS 2", "Node, topic, servis, launch", "Nodes, topics, services, launch");
L(t, ["Node ve topic", "Nodes and topics"],
["ROS 2 nedir, neden bu kadar yaygın.", "What ROS 2 is and why it is everywhere."],
["ROS bir işletim sistemi değildir; Linux üstünde haberleşme ve araç takımıdır.", "ROS is not an OS; it is messaging plus tools on top of Linux."], [
I("Her program bir **node**'dur. Node'lar adı olan kanallara (**topic**) belirli türde mesaj yayınlar ya da dinler. Birbirlerini tanımazlar. Lidar hızını değiştir, slam'i kapat, QoS'u boz.", "Every program is a **node**. Nodes publish or listen on named channels (**topics**) with a fixed message type. They do not know each other. Change the lidar rate, kill slam, break QoS.", { sim: "ros" }),
P("ROS kavramını bildiğin şeye eşle.", "Match ROS ideas to what you know.", [["Topic", ["CAN mesajı: ID'yi isteyen dinler", "A CAN message: anyone may listen"]], ["Service", ["Modbus: sor, cevap al", "Modbus: ask, get a reply"]], ["Action", ["Uzun iş: ilerleme ve iptal var", "Long job with progress and cancel"]], ["Parameter", ["EEPROM'daki ayar", "A setting in EEPROM"]]], "“B noktasına git” bir action'dır: dakikalar sürer, ilerleme bildirir, iptal edilir.", "“Go to point B” is an action: it takes minutes, reports progress and can be cancelled."),
Q("Lidar node'u çöktü. Nav2 node'una ne olur?", "The lidar node crashed. What happens to the Nav2 node?", [["Çalışır ama /scan gelmez; veri eskidiği için durması gerekir", "It keeps running but gets no /scan; it should stop on stale data"], ["O da çöker", "It crashes too"], ["Lidarı yeniden başlatır", "It restarts the lidar"], ["Bilgisayar kapanır", "The computer shuts down"]], "Ayrı süreçler olması ROS'un gücüdür. Ama “veri gelmiyor”u senin izlemen gerekir.", "Separate processes are ROS's strength, but watching for missing data is on you."),
P("Komutu soruya eşle.", "Match the command to the question.", [["ros2 topic list", ["Hangi kanallar var?", "Which channels exist?"]], ["ros2 topic echo /scan", ["İçinden ne geçiyor?", "What flows through it?"]], ["ros2 topic hz /scan", ["Saniyede kaç kez?", "How often?"]], ["ros2 topic info -v /scan", ["Kim yayınlıyor, QoS ne?", "Who publishes, with what QoS?"]]], "Lojik analizörün ROS karşılığı bu dört komuttur.", "These four are the logic analyser of ROS."),
Q("Raspberry Pi 5'e Ubuntu 24.04 kurdun. Doğal ROS 2 LTS sürümü?", "You installed Ubuntu 24.04 on a Raspberry Pi 5. The matching ROS 2 LTS?", ["Jazzy Jalisco", "Humble Hawksbill", "Noetic Ninjemys", "Foxy Fitzroy"], "Her ROS 2 sürümü belirli bir Ubuntu'ya bağlıdır: Humble 22.04, Jazzy 24.04, Lyrical 26.04. Noetic, ROS 1'dir.", "Each ROS 2 release is tied to an Ubuntu: Humble 22.04, Jazzy 24.04, Lyrical 26.04. Noetic is ROS 1."),
Q("Laptop ve Pi aynı ağda ama topic'leri göremiyorsun. İlk bakılacak?", "Laptop and Pi share a network but cannot see each other's topics. First check?", [["ROS_DOMAIN_ID aynı mı, ağ multicast'e izin veriyor mu", "Same ROS_DOMAIN_ID, and does the network allow multicast"], ["Aynı kullanıcı adı mı", "Same user name"], ["Pil dolu mu", "Is the battery full"], ["Python sürümü", "The Python version"]], "Okul/yurt Wi-Fi'ı multicast'i çoğu zaman engeller. Kendi yönlendiricini kullan.", "Campus Wi-Fi often blocks multicast. Use your own router.") ]);
L(t, ["İlk yayıncın", "Your first publisher"],
["Seri porttan gelen hızı ROS'a taşıyan node.", "A node that carries serial speed data into ROS."],
["`spin` çağırmazsan callback'ler hiç çalışmaz.", "Callbacks never run unless you `spin`."], [
I("Kod aslında bu kadar. Kurup deneyebilirsin: dosyayı `hiz_node.py` diye kaydet, `source /opt/ros/jazzy/setup.bash`, `python3 hiz_node.py`, başka terminalde `ros2 topic echo /hiz`.", "This is all the code. Try it: save as `hiz_node.py`, `source /opt/ros/jazzy/setup.bash`, `python3 hiz_node.py`, and in another terminal `ros2 topic echo /hiz`.", { c: c`
import rclpy
from rclpy.node import Node
from std_msgs.msg import Float32

class HizNode(Node):
    def __init__(self):
        super().__init__("hiz_node")
        self.pub = self.create_publisher(Float32, "hiz", 10)
        self.create_timer(0.1, self.tik)      # 10 Hz
        self.v = 0.0

    def tik(self):
        self.v += 0.1
        self.pub.publish(Float32(data=self.v))

rclpy.init()
rclpy.spin(HizNode())` }),
O("Yayıncı node'u parçalardan kur.", "Build the publisher from pieces.", ["import rclpy", "from rclpy.node import Node", "from std_msgs.msg import Float32", "class HizNode(Node):", "    def __init__(self):", "        super().__init__(\"hiz_node\")", "        self.pub = self.create_publisher(Float32, \"hiz\", 10)"], "Önce import, sonra sınıf, kurucuda önce super().", "Imports, the class, then super() first in the constructor."),
F("Boşlukları doldur.", "Fill in the blanks.", c`
self.pub = self.‹create_publisher›(Float32, "hiz", ‹10›)
self.‹create_timer›(0.05, self.tik)
...
self.pub.‹publish›(Float32(‹data›=1.5))`, ["subscribe", "value", "create_subscription", "send"], "10, kuyruk derinliğidir (hız değil). 0,05 s ise 20 Hz verir.", "10 is the queue depth, not a rate. 0.05 s means 20 Hz."),
B("Node açılıyor ama hiç yayın yok. Hangi satır eksiği gizliyor? (yanlış satıra dokun)", "The node starts but never publishes. Tap the wrong line.", c`
rclpy.init()
node = HizNode()
while rclpy.ok():
    pass
rclpy.shutdown()`, 4, "Meşgul döngü callback'lere sıra vermez. `rclpy.spin(node)` gerekir.", "The busy loop never lets callbacks run. Use `rclpy.spin(node)`."),
B("Timer 10 Hz ama gerçek yayın 2 Hz. Hangi satır?", "The timer is 10 Hz but you see 2 Hz. Which line?", c`
def tik(self):
    satir = self.ser.readline()
    time.sleep(0.4)
    self.pub.publish(Float32(data=float(satir)))`, 3, "Callback içinde uyumak bütün node'u durdurur. ISR'da `_delay_ms` ile aynı hata.", "Sleeping in a callback stalls the whole node. Same mistake as `_delay_ms` in an ISR."),
Q("Hız için `Float32` yerine neden `geometry_msgs/Twist` ailesi seçilir?", "Why use the `geometry_msgs/Twist` family instead of `Float32` for speed?", [["Standart tür: Nav2, RViz, joystick doğrudan anlar", "Standard type: Nav2, RViz and joysticks understand it"], ["Daha küçük", "It is smaller"], ["Float32 yasak", "Float32 is forbidden"], ["Daha hızlı gider", "It travels faster"]], "Nav2 yeni sürümlerde zaman damgalı `TwistStamped` yayınlar (Kilted'den itibaren varsayılan). Sürücün hangisini beklediğini kontrol et.", "Newer Nav2 releases publish the time-stamped `TwistStamped` (default since Kilted). Check which one your driver expects.") ]);
L(t, ["Abone ve QoS", "Subscribers and QoS"],
["/cmd_vel dinleyip MCU'ya paket yollamak.", "Listening to /cmd_vel and sending packets to the MCU."],
["QoS uyuşmazlığı hata vermez, yalnız sessizlik olur.", "A QoS mismatch gives silence, not an error."], [
F("Sürücü node'unun abonesini yaz.", "Write the driver node's subscriber.", c`
self.‹create_subscription›(Twist, "cmd_vel", self.‹komut›, 10)

def komut(self, ‹msg›):
    v = msg.‹linear.x›
    w = msg.‹angular.z›
    hiz_gonder(v, w)`, ["linear.z", "angular.x", "create_publisher", "komut()"], "x ileri, z yukarı eksen. Yerdeki robot z etrafında döner. Callback'i parantezsiz ver, yoksa hemen çağırırsın.", "x is forward, z is up; a ground robot turns about z. Pass the callback without parentheses."),
V("Abone bu yayıncıdan mesaj alabilir mi?", "Can this subscriber hear this publisher?", ["Alır", "Yes"], ["Almaz", "No"], [["pub: reliable → sub: best_effort", true], ["pub: best_effort → sub: reliable", false], ["pub: volatile → sub: transient_local", false], ["pub: transient_local → sub: volatile", true]], "Abone, yayıncının verdiğinden fazlasını isteyemez.", "A subscriber cannot demand more than the publisher offers."),
P("Topic'e uygun QoS seç.", "Pick a QoS for the topic.", [["/scan 10 Hz", ["Best effort: kaybolan geçti gitti", "Best effort: a lost one is history"]], ["/map", ["Transient local: geç gelen de alsın", "Transient local: latecomers get it"]], ["/acil_dur", ["Reliable: mutlaka ulaşsın", "Reliable: must arrive"]]], "Yine de acil durdurma yalnız ROS'a bırakılmaz; donanım hattı da olur.", "Even so, never leave emergency stop to ROS alone; wire it in hardware too."),
N("Robot L = 0,4 m. v = 0,5 m/s, ω = 1 rad/s. Sağ teker hızı kaç m/s?", "Track width L = 0.4 m, v = 0.5 m/s, ω = 1 rad/s. Right wheel speed in m/s?", .7, .001, "m/s", "vR = v + ω·L/2 = 0,7; vL = 0,3.", "vR = v + ω·L/2 = 0.7; vL = 0.3."),
Q("RViz /map'i göstermiyor ama `ros2 topic echo /map` ilk başta bir şey bastı. Olası neden?", "RViz shows no /map though the topic exists. Likely cause?", [["RViz'de Durability “Volatile”: bir kez yayınlanan haritayı kaçırdı", "RViz Durability is “Volatile” and missed the one-time map"], ["Harita çok küçük", "The map is too small"], ["RViz 3D ister", "RViz needs 3D"], ["Ekran kartı", "The graphics card"]], "RViz'de Map → Topic → Durability Policy = Transient Local yap.", "Set Map → Topic → Durability Policy = Transient Local.") ]);
L(t, ["Paket, launch, parametre", "Packages, launch, parameters"],
["Tek komutla bütün robotu ayağa kaldırmak.", "Bringing the whole robot up with one command."],
["`colcon build` sonrası `install/setup.bash`'i yeniden source et.", "Re-source `install/setup.bash` after `colcon build`."], [
O("Yeni Python paketinden çalışan node'a.", "From a new Python package to a running node.", ["mkdir -p ~/ws/src && cd ~/ws/src", "ros2 pkg create --build-type ament_python surucu", ["Node'u yaz, setup.py'de entry_points'e ekle", "Write the node, add it to entry_points in setup.py"], "cd ~/ws && colcon build --symlink-install", "source install/setup.bash", "ros2 run surucu hiz_node"], "“No executable found” hatasının nedeni çoğu zaman entry_points ya da unutulan source'tur.", "“No executable found” usually means entry_points or a forgotten source."),
I("Launch dosyası birçok node'u ayarlarıyla başlatır.", "A launch file starts many nodes with their settings.", { c: c`
from launch import LaunchDescription
from launch_ros.actions import Node

def generate_launch_description():
    return LaunchDescription([
        Node(package="surucu", executable="hiz_node",
             parameters=[{"port": "/dev/ttyUSB0", "baud": 115200}],
             remappings=[("cmd_vel", "/robot1/cmd_vel")]),
    ])` }),
F("Parametreyi node içinde oku.", "Read the parameter inside the node.", c`
self.‹declare_parameter›("port", "/dev/ttyUSB0")
port = self.‹get_parameter›("port").‹value›`, ["set_parameter", "publish", "data"], "Bildirilmeyen parametre okunamaz. Port adını koda gömme.", "Undeclared parameters cannot be read. Do not hard-code the port."),
Q("Kütüphane `/base/cmd_vel` dinliyor, Nav2 `/cmd_vel` yayınlıyor. Koda dokunmadan?", "A driver listens on `/base/cmd_vel`, Nav2 publishes `/cmd_vel`. Without touching code?", ["Launch'ta remapping", ["İki node'u birleştirmek", "Merge the nodes"], ["Nav2'yi yeniden derlemek", "Recompile Nav2"], ["QoS değiştirmek", "Change QoS"]], "`remappings=[(\"cmd_vel\", \"/base/cmd_vel\")]`", "`remappings=[(\"cmd_vel\", \"/base/cmd_vel\")]`"),
Q("Sahada bir kez olan hatayı evde incelemek istiyorsun. Hangi araç?", "A fault happened once in the field; you want to study it at home. Which tool?", ["ros2 bag record / play", "ros2 node list", "rqt_graph", "colcon test"], "Kayıt, aynı sensör verisini istediğin kadar yeniden oynatır. Her saha testinde bag al.", "A bag replays the same sensor data as often as you like. Record one in every field test.") ]);

unit(t, "Robotun bedeni", "The robot's body", "TF, odometri, sensör füzyonu, kontrol", "TF, odometry, sensor fusion, control");
L(t, ["TF ve URDF", "TF and URDF"],
["“Lidar nerede?” sorusunun cevabı.", "Answering “where is the lidar?”."],
["Her çerçevenin yalnız **bir** ebeveyni olur.", "Every frame has exactly **one** parent."], [
I("TF ağacı: `map → odom → base_link → laser`. map→odom'u SLAM/AMCL, odom→base_link'i odometri, base_link→laser'ı sabit ölçü (URDF) verir.", "The TF tree: `map → odom → base_link → laser`. SLAM/AMCL gives map→odom, odometry gives odom→base_link, fixed measurements (URDF) give base_link→laser."),
P("Dönüşümü sahibine eşle.", "Match the transform to its owner.", [["map → odom", "slam_toolbox / AMCL"], ["odom → base_link", ["Teker odometrisi / EKF", "Wheel odometry / EKF"]], ["base_link → laser", "URDF, robot_state_publisher"]], "Aynı dönüşümü iki node yayınlarsa robot RViz'de titrer.", "If two nodes publish the same transform the robot jitters in RViz."),
N("Lidar, base_link'in 0,20 m önünde ve aynı yöne bakıyor. Lidar önünde 1,5 m'de engel var. base_link'e göre x kaç m?", "The lidar is 0.20 m ahead of base_link, facing the same way. It sees an obstacle 1.5 m ahead. x in base_link, in m?", 1.7, .001, "m", "1,5 + 0,2.", "1.5 + 0.2."),
Q("Haritada duvarlar robotla birlikte dönüyor ve ters tarafta çıkıyor. Neden?", "Walls rotate with the robot and appear on the wrong side. Why?", [["Lidar ters monte, URDF'teki yaw 180° farklı", "The lidar is mounted backwards; the URDF yaw is off by 180°"], ["Lidar bozuk", "The lidar is broken"], ["QoS", "QoS"], ["Pil zayıf", "Weak battery"]], "RViz'de Fixed Frame'i base_link yap, bir tarafa kutu koy ve nerede göründüğüne bak.", "Set RViz's Fixed Frame to base_link, place a box on one side and see where it shows."),
Q("“Lookup would require extrapolation into the future” hatası?", "The error “Lookup would require extrapolation into the future”?", [["İstenen zaman için TF henüz gelmedi: saat farkı ya da gecikme", "No TF yet for that time: clock offset or delay"], ["Disk doldu", "Disk is full"], ["URDF eksik", "URDF missing"], ["Robot çok hızlı", "The robot is too fast"]], "İki bilgisayarda chrony ile saatleri eşitle; `ros2 run tf2_ros tf2_echo map base_link` ile gecikmeyi gör.", "Sync clocks with chrony on both machines and check with `ros2 run tf2_ros tf2_echo map base_link`.") ]);
L(t, ["Diferansiyel sürüş ve odometri", "Differential drive and odometry"],
["İki tekerden konum çıkarmak.", "Getting position out of two wheels."],
["Odometri hatası birikir; hiçbir zaman kendiliğinden düzelmez.", "Odometry error accumulates and never heals by itself."], [
I("Tekerleri ayrı ayrı sür. Eşit, zıt ve tek teker denemelerini yap.", "Drive the wheels separately. Try equal, opposite and single-wheel.", { sim: "diff" }),
N("vL = 0,2, vR = 0,6 m/s, L = 0,4 m. ω kaç rad/s?", "vL = 0.2, vR = 0.6 m/s, L = 0.4 m. ω in rad/s?", 1, .001, "rad/s", "(0,6 − 0,2)/0,4 = 1.", "(0.6 − 0.2)/0.4 = 1."),
N("Teker çapı 65 mm, 1320 sayım/tur. Bir sayım kaç mm? (üç ondalık)", "Wheel diameter 65 mm, 1320 counts/turn. mm per count? (three decimals)", .155, .001, "mm", "π · 65 / 1320 = 0,155 mm.", "π · 65 / 1320 = 0.155 mm."),
O("Odometri güncellemesini sırala.", "Order the odometry update.", ["dl = sol_sayim * mm; dr = sag_sayim * mm", "ds = (dr + dl) / 2; dth = (dr - dl) / L", "x += ds * cos(th + dth/2)", "y += ds * sin(th + dth/2)", "th += dth"], "Açıyı orta noktadan almak dönüşlerde hatayı küçültür. th'yi önce güncelleseydin bu formül bozulurdu.", "Using the midpoint heading reduces error in turns. Updating th first would break the formula."),
Q("Robot 10 tur yerinde döndü, odometri 9,5 tur diyor. Neyi ayarlarsın?", "The robot spun 10 turns in place, odometry says 9.5. What do you adjust?", [["Teker aralığı L'yi %5 küçült", "Reduce the track width L by 5 %"], ["Teker çapını büyüt", "Increase wheel diameter"], ["Baud'u", "The baud"], ["PID'i", "The PID"]], "dth = fark / L. Fazla büyük L, açıyı küçük gösterir: 0,95·L. Çap hatası ise düz gidişte ölçülür.", "dth = difference / L. An oversized L under-reports angle: use 0.95·L. Diameter errors show on straight runs.") ]);
L(t, ["IMU, enkoder, EKF", "IMU, encoders, EKF"],
["Zayıf sensörleri birleştirip güçlü tahmin almak.", "Combining weak sensors into a strong estimate."],
["Jiroskop kısa vadede, enkoder düz yolda, lidar uzun vadede iyidir.", "Gyros win short term, encoders on straights, lidar long term."], [
P("Sensörün zayıf yanı?", "What is each sensor's weakness?", [[["Jiroskop", "Gyroscope"], ["Yavaş kayma (drift)", "Slow drift"]], [["İvmeölçer", "Accelerometer"], ["Titreşim ve gürültü", "Vibration and noise"]], [["Enkoder", "Encoder"], ["Teker patinajı", "Wheel slip"]], [["Manyetometre", "Magnetometer"], ["Motor ve demir etkisi", "Motors and iron"]]], "Füzyonun fikri: hataları birbirine benzemeyen kaynakları birleştirmek.", "Fusion works by combining sources whose errors differ."),
W("Tamamlayıcı filtre: aci = 0.98*(aci + jiro*dt) + 0.02*ivme_aci. aci = 10, jiro = 50 °/s, dt = 0.01, ivme_aci = 12. Sonuç? (iki ondalık)", "Complementary filter: ang = 0.98*(ang + gyro*dt) + 0.02*acc. ang = 10, gyro = 50 °/s, dt = 0.01, acc = 12. Result? (two decimals)", ["10.53", "10,53"], "0,98 · 10,5 + 0,02 · 12 = 10,53.", "0.98 · 10.5 + 0.02 · 12 = 10.53."),
Q("Robot halıda dönerken teker kayıyor. EKF'de ne yaparsın?", "Wheels slip while turning on carpet. What do you do in the EKF?", [["Dönüş hızını IMU'dan al, enkoderinkini kapat ya da kovaryansını büyüt", "Take yaw rate from the IMU and drop or inflate the encoder's"], ["IMU'yu kapat", "Disable the IMU"], ["İkisini de kapat", "Disable both"], ["Lidarı çıkar", "Remove the lidar"]], "`robot_localization` paketinde her sensörün hangi bileşenine güveneceğini tablo ile seçersin.", "In `robot_localization` a table selects which component of each sensor to trust."),
Q("Kovaryans 0 yazılmış odometri mesajı ne söyler?", "An odometry message with zero covariance says", [["“Ben kusursuzum”: filtre diğer sensörleri dinlemez olur", "“I am perfect”: the filter ignores the others"], ["“Bilmiyorum”", "“I do not know”"], ["Mesaj geçersiz", "The message is invalid"], ["Robot duruyor", "The robot is stopped"]], "Büyük kovaryans = az güven. Sıfır bırakmak yaygın bir hatadır.", "Large covariance = low trust. Leaving it at zero is a common mistake."),
N("Jiroskop kayması 0,5 °/dakika. 20 dakika sonra açı hatası kaç derece?", "Gyro drift is 0.5 °/minute. Heading error after 20 minutes, in degrees?", 10, 0, "°", "10°: 5 m ileride 87 cm sapma demektir. Lidar ya da harita ile düzeltmek bu yüzden gerekir.", "10° means 87 cm off after 5 m. That is why you need lidar or map corrections.") ]);
L(t, ["PID ve hız kontrolü", "PID and speed control"],
["İstenen hızı gerçek tekerleğe geçirmek.", "Turning a requested speed into a real one."],
["dt değişiyorsa Ki ve Kd'nin anlamı da değişir.", "If dt varies, Ki and Kd change meaning."], [
I("Önce yalnız Kp ile oyna, sonra Ki ekle. 2. saniyede yük biniyor.", "Play with Kp alone, then add Ki. A load arrives at 2 s.", { sim: "pid" }),
P("Belirtiyi ayara eşle.", "Match symptom to adjustment.", [[["Hedefin hep biraz altında kalıyor", "Always settles a bit low"], ["Ki ekle", "Add Ki"]], [["Hedef etrafında sallanıyor", "Oscillates around target"], ["Kp'yi azalt", "Reduce Kp"]], [["Çıkış cızırtılı", "The output is noisy"], ["Kd'yi azalt ya da filtrele", "Reduce or filter Kd"]], [["Uzun duruştan sonra aşırı aşıyor", "Huge overshoot after being stuck"], ["Anti-windup ekle", "Add anti-windup"]]], "Bu tablo mülakatlarda sık sorulur.", "Interviewers love this table."),
B("Tekerlek sıkışıp kurtulunca motor saniyelerce tam güç dönüyor. Hangi satır?", "After the wheel is freed the motor runs at full power for seconds. Which line?", c`
float pid(float hedef, float olcum) {
    float e = hedef - olcum;
    i_top += e * DT;
    float u = KP * e + KI * i_top;
    if (u > 255) u = 255;
    return u;
}`, 3, "Integral windup: çıkış doymuşken toplam büyümeye devam ediyor. Doyumdayken toplamayı durdur ya da `i_top`'u sınırla.", "Integral windup: the sum keeps growing while the output is saturated. Stop integrating or clamp `i_top`."),
N("Kp = 20, Ki = 5, dt = 0,01. Hata sabit 2. İlk adımda (i = 0'dan) u kaç? (bir ondalık)", "Kp = 20, Ki = 5, dt = 0.01, constant error 2. u after the first step (i from 0)? (one decimal)", 40.1, .01, "", "20·2 + 5·(2·0,01) = 40,1.", "20·2 + 5·(2·0.01) = 40.1."),
Q("D terimini hatanın değil ölçümün türevinden almak ne sağlar?", "Why take the D term from the measurement, not the error?", [["Hedef aniden değişince çıkışta darbe olmaz", "No kick in the output when the target jumps"], ["Daha az RAM", "Less RAM"], ["Ki gerekmez", "No Ki needed"], ["Kararlılığı bozar", "It destabilises"]], "“Derivative kick” önlenir. İşareti eksidir: −Kd · d(ölçüm)/dt.", "It avoids derivative kick. The sign flips: −Kd · d(measurement)/dt.") ]);

unit(t, "SLAM ve Nav2", "SLAM and Nav2", "Harita çıkarma, planlama, sahada hata bulma", "Mapping, planning, field debugging");
L(t, ["SLAM", "SLAM"],
["Haritayı çıkarırken haritada nerede olduğunu bulmak.", "Building a map while finding yourself in it."],
["Kötü odometri + iyi SLAM = yine kötü harita.", "Bad odometry + good SLAM = still a bad map."], [
I("Odometriyi kaydır, scan eşlemeyi kapat ve izle.", "Add odometry drift, disable scan matching and watch.", { sim: "slam" }),
P("Occupancy grid değerini eşle.", "Match the occupancy grid value.", [["-1", ["Bilinmiyor", "Unknown"]], ["0", ["Boş", "Free"]], ["100", ["Dolu", "Occupied"]]], "/map mesajı (nav_msgs/OccupancyGrid) böyle kodlanır.", "That is how /map (nav_msgs/OccupancyGrid) is encoded."),
N("20 m × 15 m alan, çözünürlük 0,05 m. Harita kaç hücre?", "A 20 m × 15 m area at 0.05 m resolution. How many cells?", 120000, 0, "", "400 · 300 = 120.000 hücre, hücre başına bir bayt.", "400 · 300 = 120,000 cells, one byte each."),
Q("Uzun koridoru dolaşıp başa döndün, koridorun başı ile sonu kaymış. Hangi mekanizma düzeltir?", "After a long corridor loop the start and end do not line up. Which mechanism fixes it?", [["Döngü kapama (loop closure)", "Loop closure"], ["Inflation", "Inflation"], ["QoS", "QoS"], ["Parity", "Parity"]], "Robot tanıdığı yeri görünce, birikmiş hata poz grafiğine dağıtılır.", "On recognising a place the accumulated error is spread over the pose graph."),
Q("Uzun, düz, çıplak koridorda SLAM robotun ilerlemediğini sanıyor. Neden?", "In a long bare corridor SLAM thinks the robot is not moving. Why?", [["Tarama her yerde aynı görünüyor; ileri yönde ipucu yok", "Every scan looks the same; there is no cue along the corridor"], ["Lidar kapalı", "The lidar is off"], ["Harita dolu", "The map is full"], ["Hız çok düşük", "Too slow"]], "Bu yönde odometriye güvenmek gerekir. Kapı, kolon gibi özellikler yardımcı olur.", "In that direction you must trust odometry. Doors and columns help."),
O("Gerçek robotta haritalama akışı.", "Mapping on the real robot, in order.", [["Lidar, TF ve odometriyi RViz'de doğrula", "Verify lidar, TF and odometry in RViz"], "ros2 launch slam_toolbox online_async_launch.py", ["Robotu yavaşça gezdir, başlangıca dön", "Drive slowly and return to the start"], "ros2 run nav2_map_server map_saver_cli -f ev", ["Haritayı açıp duvarları kontrol et", "Open the map and check the walls"]], "Hızlı dönüş taramayı bulanıklaştırır.", "Fast turns blur the scan.") ]);
L(t, ["Nav2'nin parçaları", "The parts of Nav2"],
["“Oraya git” dediğinde arkada ne çalışır.", "What runs behind “go there”."],
["Nav2 motor sürmez; yalnız hız ister. Motoru senin sürücün döndürür.", "Nav2 does not drive motors; it requests velocity. Your driver does the rest."], [
P("Sunucuyu görevine eşle.", "Match the server to its job.", [["planner_server", ["Haritada yol bul", "Find a path on the map"]], ["controller_server", ["Yolu izleyen hızı üret", "Produce velocities along it"]], ["behavior_server", ["Takılınca geri git, dön", "Back up or spin when stuck"]], ["bt_navigator", ["Sırayı davranış ağacıyla yönet", "Coordinate with a behaviour tree"]]], "AMCL ise bilinen haritada konumu bulur.", "AMCL finds the pose on a known map."),
I("Hedefi koddan vermek bu kadar kısa. (Nav2 çalışıyor olmalı.)", "Sending a goal from code is this short. (Nav2 must be running.)", { c: c`
import rclpy
from geometry_msgs.msg import PoseStamped
from nav2_simple_commander.robot_navigator import BasicNavigator

rclpy.init()
nav = BasicNavigator()
nav.waitUntilNav2Active()
p = PoseStamped()
p.header.frame_id = "map"
p.header.stamp = nav.get_clock().now().to_msg()
p.pose.position.x = 2.0
p.pose.orientation.w = 1.0
nav.goToPose(p)
while not nav.isTaskComplete():
    fb = nav.getFeedback()
print(nav.getResult())` }),
B("Hedef reddediliyor. Hangi satır?", "The goal misbehaves. Which line?", c`
p = PoseStamped()
p.header.frame_id = "base_link"
p.pose.position.x = 2.0
p.pose.orientation.w = 1.0
nav.goToPose(p)   # haritadaki (2,0) noktasına / to map point (2,0)`, 2, "Hedef harita koordinatında verilecekti: `\"map\"`. base_link ile “şu an önümdeki 2 m” demiş olursun.", "The goal was meant in map coordinates: `\"map\"`. With base_link you say “2 m ahead of me now”."),
Q("`orientation.w = 1.0` neden yazıldı?", "Why set `orientation.w = 1.0`?", [["Birim quaternion: dönüş yok. Hepsi 0 kalırsa geçersizdir", "The identity quaternion: no rotation. All zeros is invalid"], ["Hızı belirler", "It sets speed"], ["Ağırlığı 1 kg yapar", "It sets the weight to 1 kg"], ["Gereksiz", "It is pointless"]], "yaw θ için: z = sin(θ/2), w = cos(θ/2).", "For yaw θ: z = sin(θ/2), w = cos(θ/2)."),
N("90° sola bakan hedefin quaternion z değeri? (üç ondalık)", "Quaternion z for a goal facing 90° left? (three decimals)", .707, .001, "", "sin(45°) = 0,707.", "sin(45°) = 0.707."),
O("Hedeften harekete zinciri sırala.", "Order the chain from goal to motion.", [["Hedef action olarak gelir", "The goal arrives as an action"], ["Planner global costmap'te yol çizer", "The planner draws a path on the global costmap"], ["Controller yerel costmap'e bakıp hız üretir", "The controller uses the local costmap to make velocities"], ["/cmd_vel sürücüye gider", "/cmd_vel reaches the driver"], ["Odometri ve TF geri beslenir", "Odometry and TF feed back"]], "Döngü saniyede ~20 kez döner.", "The loop runs around 20 times a second.") ]);
L(t, ["Costmap ve ayar", "Costmaps and tuning"],
["Robotun duvara ne kadar yaklaşacağını belirlemek.", "Deciding how close the robot gets to walls."],
["Robotun yarıçapını yanlış yazarsan geri kalan ayarların anlamı kalmaz.", "If robot_radius is wrong, no other setting matters."], [
I("Engel koy, hedef ver, inflation'ı değiştir. Dar geçitte ne oluyor?", "Place obstacles, set goals, change inflation. What happens in narrow gaps?", { sim: "nav" }),
P("Belirtiyi ayara eşle.", "Match symptom to setting.", [[["Köşelere sürtüyor", "Clips corners"], ["inflation_radius büyüt", "Raise inflation_radius"]], [["Kapıdan geçmiyor", "Refuses doorways"], ["inflation_radius küçült", "Lower inflation_radius"]], [["Hedefte sonsuza dek kıpırdanıyor", "Fidgets forever at the goal"], ["xy/yaw_goal_tolerance büyüt", "Raise goal tolerance"]], [["Geçen insanın izi haritada kalıyor", "People leave ghosts"], ["Raytrace temizleme ve menzili kontrol et", "Check raytrace clearing and range"]]], "Aynı anda tek ayar değiştir ve not al.", "Change one setting at a time and take notes."),
P("Costmap katmanını kaynağına eşle.", "Match the costmap layer to its source.", [["static_layer", ["Kayıtlı harita", "The saved map"]], ["obstacle_layer", ["Canlı lidar", "Live lidar"]], ["inflation_layer", ["Engellerin çevresine maliyet", "Cost around obstacles"]]], "Masa tablasını lidar göremez: derinlik kamerasıyla voxel_layer ekle.", "The lidar misses table tops: add a voxel_layer with a depth camera."),
N("Robot yarıçapı 0,22 m, kapı 0,70 m. Ortadan geçerken her yanda kaç cm kalır?", "Robot radius 0.22 m, doorway 0.70 m. Clearance per side in cm when centred?", 13, .1, "cm", "0,35 − 0,22 = 0,13 m. Konum hatan 5 cm ise pay hâlâ var.", "0.35 − 0.22 = 0.13 m. With 5 cm of pose error you still fit."),
Q("Robot planladığı yolda sağa sola yalpalıyor. Tekerlek PID'i iyi. İlk bakılacak?", "The robot weaves along its path though wheel PID is fine. First check?", [["Kontrolcünün ileri bakış mesafesi ve /odom gecikmesi", "The controller's lookahead and /odom latency"], ["Harita rengi", "Map colour"], ["Lidar markası", "Lidar brand"], ["Launch dosyası adı", "The launch file name"]], "Kısa lookahead yalpalatır, uzun lookahead köşeyi keser.", "A short lookahead weaves, a long one cuts corners.") ]);
L(t, ["Sahada otonomi", "Autonomy in the field"],
["Çalışmayan robotta sorunu katman katman bulmak.", "Finding faults layer by layer on a robot that will not go."],
["Alttan üste doğru doğrula: kablo, veri, TF, harita, plan.", "Verify bottom-up: wire, data, TF, map, plan."], [
O("Robot hedefe gitmiyor. Kontrol sırası.", "The robot ignores goals. Check in order.", [["Joystick ile /cmd_vel motorları döndürüyor mu", "Does a joystick /cmd_vel turn the motors"], ["/odom ve /scan doğru hızda geliyor mu", "Do /odom and /scan arrive at the right rate"], ["map → base_link TF zinciri tam mı", "Is the map → base_link TF chain complete"], ["Robot haritada doğru yerde mi", "Is it localised correctly"], ["Planner yol çiziyor mu, controller ne diyor", "Does the planner draw a path, what does the controller log"]], "Alt katman çalışmadan üst katmanı ayarlamak zaman kaybıdır.", "Tuning upper layers before lower ones work wastes time."),
Q("`/cmd_vel` 0.3 m/s yayınlıyor ama robot kıpırdamıyor. Joystick'le çalışıyordu. Nav2 yeni sürüme geçti. Şüphen?", "`/cmd_vel` shows 0.3 m/s but the robot stays still. It worked before a Nav2 upgrade. Suspicion?", [["Mesaj türü TwistStamped oldu, sürücü Twist dinliyor", "The type became TwistStamped while the driver listens for Twist"], ["Harita bozuk", "A bad map"], ["Lidar kirli", "A dirty lidar"], ["Pil az", "Low battery"]], "`ros2 topic info -v /cmd_vel` iki tarafın türünü gösterir. Türler farklıysa bağlantı kurulmaz.", "`ros2 topic info -v /cmd_vel` shows both types. Different types never connect."),
Q("Robot yarışmada kalabalıkta donup kalıyor, “no valid path”. En makul strateji?", "In a crowd the robot freezes with “no valid path”. Most sensible strategy?", [["Bekle, costmap'i temizle, yeniden planla; sonra geri çekil", "Wait, clear the costmap, replan, then back up"], ["Hızı artır", "Speed up"], ["Lidarı kapat", "Turn the lidar off"], ["Costmap'i tamamen kaldır", "Remove the costmap"]], "Nav2'nin varsayılan davranış ağacı da buna benzer toparlama adımları içerir.", "Nav2's default behaviour tree has similar recovery steps."),
M("Araç, GPS'siz ortamda (bina içi) konumunu hangileriyle bulabilir?", "Which can localise a vehicle without GPS, indoors?", 3, [["Lidar + harita (AMCL)", "Lidar + map (AMCL)"], ["Görsel-ataletsel odometri", "Visual-inertial odometry"], ["Duvardaki AprilTag'ler", "AprilTags on the walls"], ["Yalnız barometre", "A barometer alone"], ["Yalnız manyetometre", "A magnetometer alone"]], "GNSS karıştırması insansız sistemlerde günlük bir konudur; yedek konumlama bu yüzden önemlidir.", "GNSS jamming is an everyday topic in unmanned systems, so backup localisation matters."),
Q("Simülasyonda kusursuz, gerçekte kötü. En sık atlanan fark?", "Perfect in simulation, poor in reality. The most often missed difference?", [["Gecikme, gürültü ve teker kayması", "Latency, noise and wheel slip"], ["Ekran çözünürlüğü", "Screen resolution"], ["Python sürümü", "Python version"], ["Robotun rengi", "The robot's colour"]], "Gazebo'da bunları bilerek ekle; sonra gerçek veriyi bag ile karşılaştır.", "Add them on purpose in Gazebo, then compare with real bags.") ]);
}
