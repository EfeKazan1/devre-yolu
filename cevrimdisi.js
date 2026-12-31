// İnternetsiz açılış ve yeni sürüm haberi / offline start and update notice
"use strict";
if ("serviceWorker" in navigator) {
  const vardi = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js").catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!vardi) return;
    const d = document.createElement("button");
    d.className = "toast"; d.textContent = "Yeni sürüm hazır. Yenilemek için dokun.";
    d.onclick = () => location.reload();
    document.body.append(d);
  });
}
navigator.storage?.persist?.().catch(() => {});
