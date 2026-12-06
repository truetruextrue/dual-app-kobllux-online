"use strict";
const opener = document.getElementById("kblxPeopleBtn");
const overlay = document.getElementById("kblxIframeOverlay");
const closer = document.getElementById("kblxIframeClose");
const frame = document.getElementById("kblxIframe");
const routes = Object.freeze({patch: ["./ui/patch-7.html","Patch 7"], pills: ["./ui/pills.html","Pills"]});
const tabs = [...overlay.querySelectorAll("button[data-view]")];
let current = "patch";
function showView(name) {
  if (!Object.hasOwn(routes,name)) return;
  current = name;
  const [src, label] = routes[name];
  frame.setAttribute("src", src);
  frame.setAttribute("title", "Visor · " + label);
  for (const tab of tabs) tab.setAttribute("aria-pressed", String(tab.dataset.view === name));
}
function openVisor() {
  overlay.hidden = false;
  opener.setAttribute("aria-expanded","true");
  showView(current);
  closer.focus();
}
function closeVisor() {
  overlay.hidden = true;
  opener.setAttribute("aria-expanded","false");
  frame.removeAttribute("src");
  opener.focus();
}
opener.addEventListener("click", openVisor);
closer.addEventListener("click", closeVisor);
overlay.addEventListener("click", e => {if (e.target === overlay) closeVisor();});
document.addEventListener("keydown", e => {if (e.key === "Escape" && !overlay.hidden) closeVisor();});
for (const tab of tabs) tab.addEventListener("click", () => showView(tab.dataset.view));
