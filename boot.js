"use strict";
const views = Object.freeze({
  central: {path: "./ui/central.html", name: "Central"},
  "patch-7": {path: "./ui/patch-7.html", name: "Patch 7"},
  pills: {path: "./ui/pills.html", name: "Pills"}
});
const preview = document.getElementById("preview");
const status = document.getElementById("status");
const nav = [...document.querySelectorAll("button[data-view]")];
for (const button of nav) button.addEventListener("click", () => {
  const id = button.dataset.view;
  if (!Object.hasOwn(views, id)) return;
  preview.setAttribute("src", views[id].path);
  preview.setAttribute("title", "Prévia visual: " + views[id].name);
  for (const other of nav) other.setAttribute("aria-pressed", String(other === button));
});
document.getElementById("session").addEventListener("click", () => {
  status.textContent = "Esta é uma prévia visual. Login e dados de clientes não estão disponíveis.";
});
