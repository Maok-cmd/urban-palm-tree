// script.js

// Année dynamique dans le footer
const yearSpan = document.getElementById("year");
if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}

// Menu mobile
const navToggle = document.querySelector(".nav-toggle");
const mainNav = document.querySelector(".main-nav");

if (navToggle && mainNav) {
  navToggle.addEventListener("click", () => {
    mainNav.classList.toggle("open");
  });

  // Fermer le menu quand on clique sur un lien
  mainNav.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      mainNav.classList.remove("open");
    }
  });
}

// Scroll fluide pour les ancres internes
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (e) => {
    const targetId = anchor.getAttribute("href");
    if (!targetId || targetId === "#") return;

    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });
});

// Effet fade-in sur les blocs avec IntersectionObserver
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.16,
  }
);

document.querySelectorAll("[data-fade-in]").forEach((el) => {
  observer.observe(el);
});

// Animation simple de compteurs dans le hero
const metricCounters = document.querySelectorAll(".metric-counter");
metricCounters.forEach((el) => {
  const target = parseFloat(el.dataset.target || "0");
  let current = target > 0 ? 0 : target < 0 ? 0 : 0;
  const duration = 900;
  const startTime = performance.now();

  const step = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const value = target * progress;
    if (el.textContent.includes("%")) {
      el.textContent = `${value.toFixed(target % 1 !== 0 ? 2 : 0)}%`;
    } else {
      el.textContent = value.toFixed(target % 1 !== 0 ? 2 : 0);
    }
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  };

  requestAnimationFrame(step);
});

// Simulation Smart Home
const tempValueEl = document.getElementById("temp-value");
const tempBarEl = document.getElementById("temp-bar");
const tempStatusEl = document.getElementById("temp-status");

const humidityValueEl = document.getElementById("humidity-value");
const humidityBarEl = document.getElementById("humidity-bar");
const humidityStatusEl = document.getElementById("humidity-status");

const soilValueEl = document.getElementById("soil-value");
const soilBarEl = document.getElementById("soil-bar");
const soilStatusEl = document.getElementById("soil-status");
const pumpChip = document.getElementById("pump-chip");
const pumpStateEl = document.getElementById("pump-state");

const gasValueEl = document.getElementById("gas-value");
const gasStatusEl = document.getElementById("gas-status");

const lightButtons = document.querySelectorAll(".toggle-btn");
const lightsStatusEl = document.getElementById("lights-status");

const pirViewport = document.getElementById("pir-viewport");
const pirLed = document.getElementById("pir-led");
const pirLabel = document.getElementById("pir-label");
const pirStatusEl = document.getElementById("pir-status");
const cameraToggleBtn = document.getElementById("camera-toggle");

let cameraActive = false;
let pumpMode = "auto"; // "auto" ou "off" dans cette démo
let soilMoisture = 62;
let temp = 22.4;
let humidity = 48;
let gasLeak = false;

// Met à jour une barre de capteur (0-100)
function updateBar(el, percent) {
  if (!el) return;
  const clamped = Math.max(0, Math.min(100, percent));
  el.style.transform = `scaleX(${clamped / 100})`;
}

// Met à jour la température
function updateTemperature() {
  if (!tempValueEl || !tempBarEl || !tempStatusEl) return;
  const delta = (Math.random() - 0.5) * 0.2;
  temp = Math.max(16, Math.min(28, temp + delta));
  tempValueEl.textContent = temp.toFixed(1);

  const pct = ((temp - 16) / (28 - 16)) * 100;
  updateBar(tempBarEl, pct);

  if (temp < 19) {
    tempStatusEl.textContent = "Température fraîche, idéal pour économiser l’énergie.";
  } else if (temp > 25) {
    tempStatusEl.textContent = "Température élevée, pensez à activer le refroidissement.";
  } else {
    tempStatusEl.textContent = "Confort thermique stable.";
  }
}

// Met à jour l’humidité de l’air
function updateHumidity() {
  if (!humidityValueEl || !humidityBarEl || !humidityStatusEl) return;
  const delta = (Math.random() - 0.5) * 0.6;
  humidity = Math.max(30, Math.min(70, humidity + delta));
  humidityValueEl.textContent = humidity.toFixed(0);
  updateBar(humidityBarEl, humidity);

  if (humidity < 35) {
    humidityStatusEl.textContent = "Air sec, un humidificateur peut améliorer le confort.";
  } else if (humidity > 60) {
    humidityStatusEl.textContent = "Humidité élevée, surveillez risques de condensation.";
  } else {
    humidityStatusEl.textContent = "Niveau d’humidité optimal.";
  }
}

// Met à jour l’humidité du sol + logique de pompe
function updateSoil() {
  if (!soilValueEl || !soilBarEl || !soilStatusEl || !pumpChip || !pumpStateEl) return;

  // Variation naturelle
  const evap = (Math.random() * 0.5) + 0.1;
  soilMoisture = Math.max(5, soilMoisture - evap);

  let pumpOn = false;

  if (pumpMode === "auto") {
    if (soilMoisture < 35) {
      pumpOn = true;
      soilMoisture += 3 + Math.random() * 3;
    }
  }

  soilMoisture = Math.min(100, soilMoisture);
  soilValueEl.textContent = soilMoisture.toFixed(0);
  updateBar(soilBarEl, soilMoisture);

  if (pumpOn) {
    pumpChip.classList.add("active");
    pumpStateEl.textContent = "Pompe ON";
    soilStatusEl.textContent = "Sol sec détecté, arrosage automatique en cours.";
  } else {
    pumpChip.classList.remove("active");
    pumpStateEl.textContent = "Auto";
    if (soilMoisture < 35) {
      soilStatusEl.textContent = "Sol très sec, la pompe va prochainement démarrer.";
    } else if (soilMoisture > 70) {
      soilStatusEl.textContent = "Sol bien humidifié, arrosage en pause.";
    } else {
      soilStatusEl.textContent = "Sol correctement arrosé.";
    }
  }
}

// Simulation fuite de gaz aléatoire
function updateGas() {
  if (!gasValueEl || !gasStatusEl) return;

  // Probabilité faible de fuite
  if (!gasLeak && Math.random() < 0.02) {
    gasLeak = true;
  } else if (gasLeak && Math.random() < 0.1) {
    gasLeak = false;
  }

  if (gasLeak) {
    gasValueEl.textContent = "Fuite détectée";
    gasStatusEl.textContent = "ALERTE : fuite de gaz, coupez l’alimentation et aérez la pièce.";
    gasStatusEl.style.color = "#fb7185";
  } else {
    gasValueEl.textContent = "Normal";
    gasStatusEl.textContent = "Aucune fuite détectée.";
    gasStatusEl.style.color = "";
  }
}

// Lumières à distance
if (lightButtons && lightsStatusEl) {
  lightButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.classList.toggle("active");
      const active = Array.from(lightButtons).filter((b) => b.classList.contains("active"));
      if (active.length === 0) {
        lightsStatusEl.textContent = "Toutes les lumières sont éteintes.";
      } else {
        const names = active.map((b) => b.textContent.trim()).join(", ");
        lightsStatusEl.textContent = `Lumières actives : ${names}.`;
      }
    });
  });
}

// PIR + caméra
if (cameraToggleBtn && pirLed && pirLabel && pirStatusEl && pirViewport) {
  cameraToggleBtn.addEventListener("click", () => {
    cameraActive = !cameraActive;
    if (cameraActive) {
      cameraToggleBtn.textContent = "Désactiver la caméra";
      pirLed.classList.add("active");
      pirLabel.textContent = "Caméra active · en attente de mouvement";
      pirStatusEl.textContent =
        "La caméra est active, le PIR déclenchera une détection en cas de mouvement.";
      pirViewport.classList.add("pir-on");
    } else {
      cameraToggleBtn.textContent = "Activer la caméra";
      pirLed.classList.remove("active");
      pirLabel.textContent = "Caméra en veille";
      pirStatusEl.textContent =
        "Le capteur PIR ne déclenche des détections que lorsque la caméra est activée.";
      pirViewport.classList.remove("pir-on");
    }
  });

  // Simulation d’événements de mouvement
  setInterval(() => {
    if (!cameraActive) return;

    // Probabilité de mouvement
    if (Math.random() < 0.2) {
      pirLabel.textContent = "Mouvement détecté à l’entrée";
      pirStatusEl.textContent =
        "Événement enregistré par la caméra : mouvement détecté sur la zone d’entrée.";
      pirViewport.classList.add("pir-motion");

      setTimeout(() => {
        if (!cameraActive) return;
        pirViewport.classList.remove("pir-motion");
        pirLabel.textContent = "Caméra active · en attente de mouvement";
        pirStatusEl.textContent =
          "La caméra est active, le PIR déclenchera une détection en cas de mouvement.";
      }, 2500);
    }
  }, 2500);
}

// Boucle de simulation globale
setInterval(() => {
  updateTemperature();
  updateHumidity();
  updateSoil();
  updateGas();
}, 2200);

// Validation basique du formulaire (sans back-end)
const form = document.getElementById("demo-form");
const statusEl = document.getElementById("form-status");

if (form && statusEl) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();

    if (!name || !email) {
      statusEl.textContent = "Merci de renseigner au minimum votre nom et votre e‑mail.";
      statusEl.style.color = "#fb7185";
      return;
    }

    statusEl.textContent =
      "Votre demande a bien été enregistrée. Nous vous recontactons sous 24 h.";
    statusEl.style.color = "#3af2c1";
    form.reset();
  });
}
