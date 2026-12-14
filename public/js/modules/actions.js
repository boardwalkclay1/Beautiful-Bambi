"use strict";

// ==========================================
// BAMBI IN THAILAND
// DASHBOARD QUICK ACTIONS
// ==========================================

import { settings } from "./settings.js";
import { openMap } from "./maps.js";

// ==========================================
// NOTIFICATIONS
// ==========================================

function notify(message) {
  const toast = document.querySelector("#toast");

  if (!toast) {
    alert(message);
    return;
  }

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(notify.timer);

  notify.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 4000);
}

// ==========================================
// OPEN EXTERNAL LINK
// ==========================================

function openExternal(url) {
  window.open(
    url,
    "_blank",
    "noopener,noreferrer"
  );
}

// ==========================================
// GET CURRENT GPS LOCATION
// ==========================================

function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(
        new Error("GPS is unavailable on this device.")
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      position => resolve(position.coords),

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
// SHARE CURRENT LOCATION
// ==========================================

async function shareLocation() {
  try {
    notify("Getting your current location...");

    const coords = await getCurrentLocation();

    const coordinates =
      `${coords.latitude},${coords.longitude}`;

    const locationURL =
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(coordinates);

    const shareData = {
      title: "Bambi's Current Location",
      text: "Here is my current location:",
      url: locationURL
    };

    // Native phone sharing

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error.name === "AbortError") {
          return;
        }
      }
    }

    // Clipboard fallback

    if (
      navigator.clipboard &&
      window.isSecureContext
    ) {
      await navigator.clipboard.writeText(
        locationURL
      );

      notify(
        "Location copied! Share it with someone you trust."
      );

      return;
    }

    // Manual fallback

    window.prompt(
      "Copy your location link:",
      locationURL
    );

  } catch (error) {
    console.error("Location error:", error);

    notify(
      "Unable to access your location. Check GPS permissions."
    );
  }
}

// ==========================================
// GOOGLE MAPS LIVE SHARING
// ==========================================

function openLiveSharing() {
  openExternal("https://www.google.com/maps");

  notify(
    "Open your Google Maps profile and select Location Sharing."
  );
}

// ==========================================
// TAKE ME HOME
// ==========================================

function takeMeHome() {
  const hotel = String(settings.hotel || "").trim();

  if (!hotel) {
    notify("Please save your hotel address first.");

    const section = document.querySelector("#settings");

    section?.scrollIntoView({
      behavior: "smooth"
    });

    document.querySelector("#hotel")?.focus();

    return;
  }

  openMap(
    hotel + ", Thailand",
    "directions"
  );
}

// ==========================================
// FIND HOSPITAL
// ==========================================

function findHospital() {
  openMap(
    "hospital near " +
    (settings.city || "Krabi") +
    ", Thailand"
  );
}

// ==========================================
// FIND POLICE
// ==========================================

function findPolice() {
  openMap(
    "police station near " +
    (settings.city || "Krabi") +
    ", Thailand"
  );
}

// ==========================================
// FIND FOOD
// ==========================================

function findFood() {
  openMap(
    "restaurants near " +
    (settings.city || "Krabi") +
    ", Thailand"
  );
}

// ==========================================
// FIND TRANSPORTATION
// ==========================================

function findTransportation() {
  openMap(
    "transportation near " +
    (settings.city || "Krabi") +
    ", Thailand"
  );
}

// ==========================================
// FIND ATM
// ==========================================

function findATM() {
  openMap(
    "ATM near " +
    (settings.city || "Krabi") +
    ", Thailand"
  );
}

// ==========================================
// CALL TRUSTED CONTACT
// ==========================================

function callTrustedContact() {
  const number = String(
    settings.contact || ""
  ).replace(/[^0-9+]/g, "");

  if (!/^\+?[0-9]{7,15}$/.test(number)) {
    notify("Please save a valid trusted contact number.");

    document.querySelector("#settings")
      ?.scrollIntoView({
        behavior: "smooth"
      });

    return;
  }

  window.location.href = "tel:" + number;
}

// ==========================================
// OPEN THAI LANGUAGE SECTION
// ==========================================

function openLanguage() {
  const section =
    document.querySelector("#language") ||
    document.querySelector("#phrases");

  if (section) {
    section.scrollIntoView({
      behavior: "smooth"
    });

    return;
  }

  notify("Thai language section is unavailable.");
}

// ==========================================
// QUICK ACTION ROUTER
// ==========================================

export function handleAction(action) {
  switch (action) {

    case "home":
      takeMeHome();
      break;

    case "share":
      shareLocation();
      break;

    case "live":
      openLiveSharing();
      break;

    case "hospital":
      findHospital();
      break;

    case "police":
      findPolice();
      break;

    case "food":
      findFood();
      break;

    case "transport":
    case "transportation":
      findTransportation();
      break;

    case "atm":
      findATM();
      break;

    case "contact":
      callTrustedContact();
      break;

    case "translate":
    case "phrases":
    case "language":
      openLanguage();
      break;

    default:
      console.warn(
        "Unknown dashboard action:",
        action
      );
  }
}
