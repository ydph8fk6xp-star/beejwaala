const seasonalSeeds = {
  spring: [
    { name: "Tomato", note: "Warm beds + regular compost feeding" },
    { name: "Cucumber", note: "Use trellis and maintain moisture" },
    { name: "Okra", note: "Best in well-drained sunny plots" }
  ],
  summer: [
    { name: "Bottle Gourd", note: "Supports heat and fast vine growth" },
    { name: "Amaranth", note: "Quick leafy harvest in high temperatures" },
    { name: "Chili", note: "Frequent light irrigation recommended" }
  ],
  monsoon: [
    { name: "Ridge Gourd", note: "Thrives with periodic rains" },
    { name: "Cluster Beans", note: "Resilient with intermittent sun" },
    { name: "Spinach", note: "Sow in raised beds to avoid waterlogging" }
  ],
  winter: [
    { name: "Carrot", note: "Loose soil improves root shape" },
    { name: "Peas", note: "Needs support netting after sprouting" },
    { name: "Cauliflower", note: "Stable cool temperature gives best heads" }
  ]
};

const seasonEl = document.querySelector("#season");
const seedListEl = document.querySelector("#seedList");
const templateEl = document.querySelector("#seedTemplate");
const statusBadgeEl = document.querySelector("#statusBadge");
const installBtn = document.querySelector("#installBtn");
let deferredInstallPrompt;

const getSaved = () => JSON.parse(localStorage.getItem("beejwala:saved") ?? "[]");
const setSaved = (saved) => localStorage.setItem("beejwala:saved", JSON.stringify(saved));

function renderSeeds(season) {
  const saved = getSaved();
  seedListEl.innerHTML = "";

  for (const seed of seasonalSeeds[season]) {
    const node = templateEl.content.firstElementChild.cloneNode(true);
    const name = node.querySelector(".seed-name");
    const note = node.querySelector(".seed-note");
    const saveBtn = node.querySelector(".save-btn");

    name.textContent = seed.name;
    note.textContent = seed.note;
    saveBtn.textContent = saved.includes(seed.name) ? "Saved" : "Save";

    saveBtn.addEventListener("click", () => {
      const latest = getSaved();
      const isSaved = latest.includes(seed.name);
      const updated = isSaved
        ? latest.filter((item) => item !== seed.name)
        : [...latest, seed.name];

      setSaved(updated);
      renderSeeds(seasonEl.value);
    });

    seedListEl.appendChild(node);
  }
}

function updateNetworkStatus() {
  statusBadgeEl.textContent = navigator.onLine ? "Online" : "Offline-ready";
}

window.addEventListener("online", updateNetworkStatus);
window.addEventListener("offline", updateNetworkStatus);
seasonEl.addEventListener("change", (event) => renderSeeds(event.target.value));

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installBtn.hidden = false;
});

installBtn.addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installBtn.hidden = true;
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js");
}

updateNetworkStatus();
renderSeeds("spring");
