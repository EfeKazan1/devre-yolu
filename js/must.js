// Kesin öğrenilecekler: ders adı → neden. m: mülakatta sorulur, t: araçta sürekli kullanılır, y: yanlış yapılırsa parça yanar.
// Must-learn lessons: id → why. m: asked in interviews, t: used on every vehicle, y: get it wrong and parts burn.
"use strict";
const MUST = {}, WHY = { m: ["Mülakatta sorulur", "Asked in interviews"], t: ["Araçta sürekli kullanırsın", "You use it on every vehicle"], y: ["Yanlış yapılırsa parça yanar", "Get it wrong and parts burn"] };
{
const add = (w, s) => s.split(" ").forEach(i => (MUST[i] = w));
// Gömülü / embedded
add("m", "g2 g3 g6 g8 g9 g-ptr3 g10 g11 g12 g13 g14 g20 g21 g25 g26 g27 g30 g31 g32 g34 g35");
add("m", "g-zl g-zf g-za g-dizptr g-ok g-regptr g-uartk g-twi g-spir");
add("t", "g-pser g-pi2c g-pspi g-parz g-tip g-dosya g-fark g-modreg g-canfiz g-hangipro");
add("t", "g-analog g-tilde g-pwmbas g-map g-millis g-altinda g5 g7 g15 g16 g17 g18 g19 g29 g-mavlink g-failsafe");
// Elektronik / electronics
add("m", "el2 el4 el-mos1 el5 el-bob1 el6 el11 el-gnd2 el-sig1 el-sig3 el15 el-sema4 el-sema9 el-sema10");
add("t", "el-mult el-btn el-trans el-sem2 el-sem3 el-sema3 el-mos2 el-role el13 el-gnd1 el-gnd3 el-sig2 el-pcb1 el-pcb2 el18 el-sema5");
add("y", "el-mos3 el-mos4 el8 el-bob2 el-bob3 el12 el-ters el-lipo el-sema6");
// Otonomi / autonomy
add("m", "ot5 ot7 ot9 ot10 ot11 ot-exec ot-ekf1 ot12 ot13 ot14 ot-guven ot-son");
add("t", "ot-nod ot-top ot-msj ot-yay ot-abo ot-pak ot-ser ot-par ot-lan ot-ilkrob");
add("t", "ot-term ot-py3 ot-py4 ot-py6 ot1 ot-rpiport ot-rpiguc ot3 ot6 ot8 ot-bag ot-kal ot-senk ot-pid2 ot15 ot-misyon ot-offb ot-saha2 ot-arac ot-koor ot-deniz");
add("y", "ot-rpigpio");
// Algoritma / algorithms
add("m", "al-bigo al2 al-iki al-pencere al5 al-yigin al-liste al-hash al-bfs al-astar1 al10 al-tani al-gomalg");
add("t", "al-iz al3 al4 al7 al9");
}
