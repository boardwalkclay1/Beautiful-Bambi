"use strict";

// ==========================================
// BAMBI IN THAILAND
// SAFETY PAGE CONTROLLER
// ==========================================

const $ = id => document.getElementById(id);

const STORAGE_KEY = "bambi-safety-settings";

let settings = {
  hotel: "",
  contact: ""
};

// ==========================================
// STATUS MESSAGES
// ==========================================

function showStatus(message, target = "locationStatus") {
  const element = $(target);

  if (element) {
    element.textContent = message;
  }
}

function showToast(message) {
  const toast = $("toast");

  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3500);
}

// ==========================================
// LOAD SAVED SETTINGS
// ==========================================

function loadSettings() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    );

    if (saved && typeof saved === "object") {
      settings.hotel =
        typeof saved.hotel === "string"
          ? saved.hotel
          : "";

      settings.contact =
        typeof saved.contact === "string"
          ? saved.contact
          : "";
    }
  } catch (error) {
    console.warn("Unable to load safety settings:", error);
  }

  $("hotelAddress").value = settings.hotel;
  $("trustedContact").value = settings.contact;
}

// ==========================================
// SAVE SETTINGS
// ==========================================

function saveSettings() {
  settings.hotel = $("hotelAddress").value.trim();
  settings.contact = $("trustedContact").value.trim();

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(settings)
    );

    showStatus(
      "Your travel details have been saved. ♡",
      "safetySettingsStatus"
    );
  } catch (error) {
    console.error(error);

    showStatus(
      "Unable to save details on this device.",
      "safetySettingsStatus"
    );
  }
}

// ==========================================
// GOOGLE MAPS
// ==========================================

function createMapURL(query, mode = "search") {
  const base =
    mode === "directions"
      ? "https://www.google.com/maps/dir/"
      : "https://www.google.com/maps/search/";

  const url = new URL(base);

  url.searchParams.set("api", "1");

  if (mode === "directions") {
    url.searchParams.set("destination", query);
  } else {
    url.searchParams.set("query", query);
  }

  return url.toString();
}

function openMap(query, mode = "search") {
  window.open(
    createMapURL(query, mode),
    "_blank",
    "noopener,noreferrer"
  );
}

// ==========================================
// DIRECTIONS TO HOTEL
// ==========================================

function takeMeHome() {
  const hotel = $("hotelAddress").value.trim();

  if (!hotel) {
    showStatus(
      "Enter your hotel address first.",
      "safetySettingsStatus"
    );

    $("hotelAddress").focus();
    return;
  }

  openMap(hotel, "directions");
}

// ==========================================
// TRUSTED CONTACT
// ==========================================

function callTrustedContact() {
  const phone = $("trustedContact").value.trim();

  if (!phone) {
    showStatus(
      "Enter a trusted contact number first.",
      "safetySettingsStatus"
    );

    $("trustedContact").focus();
    return;
  }

  const cleaned = phone.replace(/[^\d+]/g, "");

  if (!/^\+?\d{7,15}$/.test(cleaned)) {
    showStatus(
      "Enter a valid phone number.",
      "safetySettingsStatus"
    );
    return;
  }

  window.location.href = `tel:${cleaned}`;
}

// ==========================================
// CURRENT GPS LOCATION
// ==========================================

function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation unavailable."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      position => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
      },

      error => reject(error),

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 30000
      }
    );
  });
}

// ==========================================
// SHARE LOCATION
// ==========================================

async function shareLocation() {
  showStatus("Finding your location...");

  try {
    const location = await getCurrentLocation();

    const url = createMapURL(
      `${location.latitude},${location.longitude}`
    );

    if (navigator.share) {
      try {
        await navigator.share({
          title: "My Current Location",
          text: "Here is my current location.",
          url
        });

        showStatus("Location shared.");
        return;
      } catch (error) {
        if (error.name === "AbortError") {
          showStatus("Sharing canceled.");
          return;
        }

        throw error;
      }
    }

    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(url);

      showStatus("Location link copied.");
      return;
    }

    const output = $("locationStatus");
    const link = document.createElement("a");

    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Open your location link";

    output.replaceChildren(link);

  } catch (error) {
    console.error(error);

    showStatus(
      "Unable to get or share your location. Check permissions."
    );
  }
}

// ==========================================
// LIVE LOCATION SHARING
// ==========================================

function openLiveSharing() {
  showToast(
    "Open Google Maps, tap your profile, and choose Location Sharing."
  );

  window.open(
    "https://www.google.com/maps/",
    "_blank",
    "noopener,noreferrer"
  );
}

// ==========================================
// NEARBY HOSPITAL
// ==========================================

async function findHospital() {
  showStatus("Finding nearby hospitals...");

  try {
    const location = await getCurrentLocation();

    const query =
      `hospital near ${location.latitude},${location.longitude}`;

    openMap(query);

    showStatus("Opening nearby hospitals.");
  } catch {
    openMap("hospitals in Krabi Thailand");

    showStatus(
      "GPS unavailable. Showing hospitals in Krabi."
    );
  }
}

// ==========================================
// NEARBY POLICE
// ==========================================

async function findPolice() {
  showStatus("Finding nearby police stations...");

  try {
    const location = await getCurrentLocation();

    const query =
      `police station near ${location.latitude},${location.longitude}`;

    openMap(query);

    showStatus("Opening nearby police stations.");
  } catch {
    openMap("police stations in Krabi Thailand");

    showStatus(
      "GPS unavailable. Showing police stations in Krabi."
    );
  }
}

// ==========================================
// INITIALIZE
// ==========================================

function initializeSafety() {
  loadSettings();

  $("saveSafetySettings").addEventListener(
    "click",
    saveSettings
  );

  $("takeMeHome").addEventListener(
    "click",
    takeMeHome
  );

  $("callTrustedContact").addEventListener(
    "click",
    callTrustedContact
  );

  $("shareLocation").addEventListener(
    "click",
    shareLocation
  );

  $("openLiveSharing").addEventListener(
    "click",
    openLiveSharing
  );

  $("findHospital").addEventListener(
    "click",
    findHospital
  );

  $("findPolice").addEventListener(
    "click",
    findPolice
  );

  console.log("Bambi safety page initialized.");
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeSafety,
    { once: true }
  );
} else {
  initializeSafety();
}
