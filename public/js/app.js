"use strict";

/* =====================================================
   BAMBI IN THAILAND
   MAIN APPLICATION
===================================================== */

const $ = selector =>
  document.querySelector(selector);

const $$ = selector =>
  document.querySelectorAll(selector);

/* =====================================================
   TRIP CONFIGURATION
===================================================== */

const TRIP = {
  name: "Bambi",
  title: "Bambi in Thailand",

  start: new Date("2026-12-13T00:00:00+07:00"),
  end: new Date("2027-01-01T00:00:00+07:00"),

  days: 19,

  timezone: "Asia/Bangkok",

  destinations: [
    "Krabi",
    "Koh Lanta"
  ]
};

/* =====================================================
   LOCAL STORAGE
===================================================== */

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);

    return value
      ? JSON.parse(value)
      : fallback;

  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify(value)
    );

    return true;

  } catch {
    toast("Unable to save on this device.");
    return false;
  }
}

/* =====================================================
   SETTINGS
===================================================== */

const defaultSettings = {
  city: "Krabi",
  maps: "google",
  hotel: "",
  contact: ""
};

let settings = {
  ...defaultSettings,
  ...readStorage("bambi-settings", {})
};

let journal = readStorage(
  "bambi-journal",
  {}
);

/* =====================================================
   DESTINATIONS
===================================================== */

const destinations = {

  Krabi: [

    {
      icon: "🏝️",
      name: "Railay Beach",
      category: "Beaches & Scenery"
    },

    {
      icon: "🌊",
      name: "Ao Nang",
      category: "Coast & Boat Trips"
    },

    {
      icon: "🛶",
      name: "Hong Island",
      category: "Island Adventure"
    },

    {
      icon: "🌿",
      name: "Emerald Pool Krabi",
      category: "Nature & Swimming"
    },

    {
      icon: "🛍️",
      name: "Krabi Town Night Market",
      category: "Food & Shopping"
    },

    {
      icon: "♨️",
      name: "Klong Thom Hot Springs",
      category: "Relaxation"
    },

    {
      icon: "⛰️",
      name: "Tiger Cave Temple Krabi",
      category: "Culture & Adventure"
    },

    {
      icon: "🌅",
      name: "Noppharat Thara Beach",
      category: "Beach & Sunset"
    }

  ],

  "Koh Lanta": [

    {
      icon: "🌅",
      name: "Long Beach Koh Lanta",
      category: "Beach & Sunset"
    },

    {
      icon: "🐚",
      name: "Klong Nin Beach",
      category: "Relaxation"
    },

    {
      icon: "🌴",
      name: "Kantiang Bay",
      category: "Scenic Coastline"
    },

    {
      icon: "🏘️",
      name: "Lanta Old Town",
      category: "Culture & Food"
    },

    {
      icon: "🦎",
      name: "Mu Ko Lanta National Park",
      category: "Nature & Trails"
    },

    {
      icon: "🛶",
      name: "Thung Yee Pheng Mangrove Forest",
      category: "Mangroves & Kayaking"
    },

    {
      icon: "🐠",
      name: "Koh Rok",
      category: "Snorkeling & Islands"
    },

    {
      icon: "🌺",
      name: "Klong Khong Beach",
      category: "Beach & Sunset"
    }

  ]

};

/* =====================================================
   THAI PHRASES
===================================================== */

const phrases = [

  {
    english: "Hello",
    thai: "สวัสดี",
    pronunciation: "sawatdee"
  },

  {
    english: "Thank you",
    thai: "ขอบคุณ",
    pronunciation: "khop khun"
  },

  {
    english: "How much is it?",
    thai: "ราคาเท่าไหร่",
    pronunciation: "raa-khaa thao-rai"
  },

  {
    english: "Please take me here",
    thai: "ช่วยพาฉันไปที่นี่",
    pronunciation: "chuai phaa chan pai thii nii"
  },

  {
    english: "I need help",
    thai: "ฉันต้องการความช่วยเหลือ",
    pronunciation: "chan tong-gaan khwaam chuai-luea"
  },

  {
    english: "Where is the hospital?",
    thai: "โรงพยาบาลอยู่ที่ไหน",
    pronunciation: "rong-pha-yaa-baan yuu thii nai"
  },

  {
    english: "Where is the bathroom?",
    thai: "ห้องน้ำอยู่ที่ไหน",
    pronunciation: "hong naam yuu thii nai"
  },

  {
    english: "I don't understand",
    thai: "ฉันไม่เข้าใจ",
    pronunciation: "chan mai khao jai"
  }

];

/* =====================================================
   TOAST NOTIFICATIONS
===================================================== */

let toastTimer;

function toast(message) {

  const element = $("#toast");

  if (!element) return;

  element.textContent = message;

  element.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    element.classList.remove("show");
  }, 4000);

}

/* =====================================================
   THAILAND CLOCK
===================================================== */

function updateClock() {

  const clock = $("#clock");

  if (!clock) return;

  const formatter = new Intl.DateTimeFormat(
    "en-US",
    {
      timeZone: TRIP.timezone,
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    }
  );

  clock.textContent =
    formatter.format(new Date()) +
    " · Thailand";

}

/* =====================================================
   TRIP PROGRESS
===================================================== */

function updateTripProgress() {

  const now = new Date();

  const start = TRIP.start.getTime();
  const end = TRIP.end.getTime();

  const current = now.getTime();

  const status = $("#tripStatus");
  const dayLabel = $("#tripDay");
  const fill = $("#progressFill");

  if (!status || !dayLabel || !fill) return;

  if (current < start) {

    const remaining = Math.ceil(
      (start - current) / 86400000
    );

    status.textContent =
      `${remaining} days until your adventure 🌺`;

    dayLabel.textContent = "19 Days";

    fill.style.width = "0%";

    return;
  }

  if (current >= end) {

    status.textContent =
      "19 beautiful days to remember ♡";

    dayLabel.textContent = "Adventure Complete";

    fill.style.width = "100%";

    return;
  }

  const day = Math.min(
    19,
    Math.floor(
      (current - start) / 86400000
    ) + 1
  );

  const percentage =
    (day / TRIP.days) * 100;

  status.textContent =
    `Day ${day} of 19 · Enjoy every moment`;

  dayLabel.textContent =
    `${Math.round(percentage)}%`;

  fill.style.width =
    `${percentage}%`;

}

/* =====================================================
   GOOGLE MAPS / APPLE MAPS
===================================================== */

function mapURL(query, mode = "search") {

  const encoded = encodeURIComponent(query);

  if (settings.maps === "apple") {

    if (mode === "directions") {
      return (
        "https://maps.apple.com/?daddr=" +
        encoded
      );
    }

    return (
      "https://maps.apple.com/?q=" +
      encoded
    );

  }

  if (mode === "directions") {

    return (
      "https://www.google.com/maps/dir/" +
      "?api=1&destination=" +
      encoded
    );

  }

  return (
    "https://www.google.com/maps/search/" +
    "?api=1&query=" +
    encoded
  );

}

function openMap(query, mode = "search") {

  const url = mapURL(query, mode);

  window.open(
    url,
    "_blank",
    "noopener,noreferrer"
  );

}

/* =====================================================
   GPS LOCATION
===================================================== */

function getLocation() {

  return new Promise((resolve, reject) => {

    if (!navigator.geolocation) {

      reject(
        new Error(
          "Location is unavailable on this device."
        )
      );

      return;
    }

    navigator.geolocation.getCurrentPosition(

      position => {
        resolve(position.coords);
      },

      error => {
        reject(
          new Error(
            error.message ||
            "Location permission was denied."
          )
        );
      },

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 30000
      }

    );

  });

}

/* =====================================================
   SHARE CURRENT LOCATION
===================================================== */

async function shareCurrentLocation() {

  try {

    toast("Requesting location permission...");

    const coords = await getLocation();

    const latitude = coords.latitude;
    const longitude = coords.longitude;

    const locationURL =
      "https://www.google.com/maps/search/" +
      "?api=1&query=" +
      encodeURIComponent(
        `${latitude},${longitude}`
      );

    const shareData = {
      title: "My Current Location",
      text: "Here is my current location:",
      url: locationURL
    };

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

    if (
      navigator.clipboard &&
      window.isSecureContext
    ) {

      await navigator.clipboard.writeText(
        locationURL
      );

      toast(
        "Location link copied! Send it to someone you trust."
      );

    } else {

      window.prompt(
        "Copy your location link:",
        locationURL
      );

    }

  } catch (error) {

    toast(
      "Could not share location: " +
      error.message
    );

  }

}

/* =====================================================
   LIVE LOCATION SHARING
===================================================== */

function openLiveSharing() {

  window.open(
    "https://www.google.com/maps",
    "_blank",
    "noopener,noreferrer"
  );

  toast(
    "In Google Maps, open your profile and select Location Sharing."
  );

}

/* =====================================================
   QUICK ACTIONS
===================================================== */

function handleAction(action) {

  switch (action) {

    case "home":

      if (!settings.hotel.trim()) {

        $("#settings").scrollIntoView();

        $("#hotel").focus();

        toast(
          "Save your hotel address first."
        );

        return;
      }

      openMap(
        settings.hotel + ", Thailand",
        "directions"
      );

      break;

    case "share":

      shareCurrentLocation();

      break;

    case "live":

      openLiveSharing();

      break;

    case "hospital":

      openMap(
        "hospitals near " +
        settings.city +
        ", Thailand"
      );

      break;

    case "food":

      openMap(
        "restaurants near " +
        settings.city +
        ", Thailand"
      );

      break;

    case "translate":

      $("#phrases").scrollIntoView();

      break;

    case "transport":

      openMap(
        "transportation near " +
        settings.city +
        ", Thailand"
      );

      break;

    case "atm":

      openMap(
        "ATM near " +
        settings.city +
        ", Thailand"
      );

      break;

    case "police":

      openMap(
        "police station near " +
        settings.city +
        ", Thailand"
      );

      break;

    case "contact":

      callTrustedContact();

      break;

  }

}

/* =====================================================
   TRUSTED CONTACT
===================================================== */

function callTrustedContact() {

  if (!settings.contact.trim()) {

    $("#settings").scrollIntoView();

    $("#contact").focus();

    toast(
      "Add a trusted contact number first."
    );

    return;
  }

  const number = settings.contact.replace(
    /[^+0-9]/g,
    ""
  );

  window.location.href =
    "tel:" + number;

}

/* =====================================================
   SAVE SETTINGS
===================================================== */

function saveSettings() {

  const contact = $("#contact").value.trim();

  const validPhone =
    /^\+?[0-9 ()-]{7,22}$/;

  if (
    contact &&
    !validPhone.test(contact)
  ) {

    toast(
      "Enter a valid phone number."
    );

    return;
  }

  settings = {

    city: $("#city").value,

    maps: $("#maps").value,

    hotel: $("#hotel")
      .value
      .trim()
      .slice(0, 250),

    contact: contact

  };

  const saved = writeStorage(
    "bambi-settings",
    settings
  );

  if (!saved) return;

  renderPlaces();

  $("#saveStatus").textContent =
    "Your details are saved on this device ♡";

  toast("Your travel details are saved!");

}

/* =====================================================
   DESTINATION RENDERING
===================================================== */

function renderPlaces() {

  const city = settings.city;

  $("#cityName").textContent = city;

  $("#city").value = city;

  $$("[data-city]").forEach(button => {

    button.classList.toggle(
      "selected",
      button.dataset.city === city
    );

  });

  const container = $("#places");

  container.replaceChildren();

  const places = destinations[city] || [];

  places.forEach(place => {

    const button = document.createElement(
      "button"
    );

    button.type = "button";
    button.className = "place-card";

    const info = document.createElement("div");

    const title = document.createElement(
      "strong"
    );

    title.textContent =
      place.icon + " " + place.name;

    const category = document.createElement(
      "small"
    );

    category.textContent =
      place.category;

    info.append(title, category);

    const arrow = document.createElement(
      "span"
    );

    arrow.className = "place-arrow";
    arrow.textContent = "↗";

    button.append(info, arrow);

    button.addEventListener(
      "click",
      () => {

        openMap(
          place.name + ", Thailand"
        );

      }
    );

    container.append(button);

  });

}

/* =====================================================
   DESTINATION SWITCHING
===================================================== */

function switchDestination(city) {

  if (!destinations[city]) return;

  settings.city = city;

  writeStorage(
    "bambi-settings",
    settings
  );

  renderPlaces();

  toast(
    "Now exploring " + city + " 🌺"
  );

}

/* =====================================================
   THAI PHRASEBOOK
===================================================== */

function renderPhrases() {

  const container = $("#phraseList");

  container.replaceChildren();

  phrases.forEach(phrase => {

    const card = document.createElement(
      "div"
    );

    card.className = "phrase-card";

    const english = document.createElement(
      "strong"
    );

    english.textContent =
      phrase.english;

    const thai = document.createElement(
      "span"
    );

    thai.lang = "th";

    thai.textContent =
      phrase.thai;

    const pronunciation =
      document.createElement("small");

    pronunciation.textContent =
      phrase.pronunciation;

    card.append(
      english,
      thai,
      pronunciation
    );

    container.append(card);

  });

}

/* =====================================================
   CURRENCY CONVERTER
===================================================== */

function initCurrency() {

  const baht = $("#baht");
  const rate = $("#rate");
  const result = $("#converted");

  const savedRate = readStorage(
    "bambi-rate",
    ""
  );

  if (savedRate) {
    rate.value = savedRate;
  }

  function calculate() {

    const amount = Number(baht.value);
    const exchangeRate = Number(rate.value);

    if (
      !rate.value ||
      !Number.isFinite(exchangeRate) ||
      exchangeRate <= 0
    ) {

      result.textContent =
        "Enter a valid exchange rate.";

      return;
    }

    if (
      !baht.value ||
      !Number.isFinite(amount) ||
      amount < 0
    ) {

      result.textContent =
        "Enter a valid baht amount.";

      return;
    }

    const dollars =
      amount / exchangeRate;

    const formatted =
      new Intl.NumberFormat(
        "en-US",
        {
          style: "currency",
          currency: "USD"
        }
      ).format(dollars);

    result.textContent =
      formatted + " USD (estimated)";

    writeStorage(
      "bambi-rate",
      rate.value
    );

  }

  baht.addEventListener(
    "input",
    calculate
  );

  rate.addEventListener(
    "input",
    calculate
  );

  calculate();

}

/* =====================================================
   ADVENTURE JOURNAL
===================================================== */

function initJournal() {

  const daySelect = $("#day");
  const entry = $("#entry");

  for (let day = 1; day <= 19; day++) {

    const option = document.createElement(
      "option"
    );

    option.value = day;

    option.textContent =
      "Day " + day;

    daySelect.append(option);

  }

  function loadEntry() {

    const selectedDay = daySelect.value;

    entry.value =
      journal[selectedDay] || "";

  }

  daySelect.addEventListener(
    "change",
    loadEntry
  );

  $("#saveEntry").addEventListener(
    "click",
    () => {

      const selectedDay = daySelect.value;

      journal[selectedDay] =
        entry.value.slice(0, 10000);

      const saved = writeStorage(
        "bambi-journal",
        journal
      );

      if (!saved) return;

      $("#journalStatus").textContent =
        "Your memory is saved ♡";

      toast("Another beautiful memory saved!");

    }
  );

  $("#exportJournal").addEventListener(
    "click",
    exportJournal
  );

  loadEntry();

}

/* =====================================================
   EXPORT JOURNAL
===================================================== */

function exportJournal() {

  const lines = [];

  lines.push("BAMBI IN THAILAND");
  lines.push("19 Days of Beautiful Memories");
  lines.push("");
  lines.push("============================");
  lines.push("");

  for (let day = 1; day <= 19; day++) {

    lines.push("DAY " + day);

    lines.push(
      journal[day] || "No entry yet."
    );

    lines.push("");
    lines.push("----------------------------");
    lines.push("");

  }

  const content = lines.join("\n");

  const blob = new Blob(
    [content],
    {
      type: "text/plain;charset=utf-8"
    }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download =
    "bambi-thailand-journal.txt";

  document.body.append(link);

  link.click();

  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);

}

/* =====================================================
   SCROLL REVEAL ANIMATIONS
===================================================== */

function initRevealAnimations() {

  const elements = $$(".reveal");

  if (
    !("IntersectionObserver" in window) ||
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  ) {

    elements.forEach(element => {
      element.classList.add("visible");
    });

    return;
  }

  document.documentElement.classList.add(
    "js-ready"
  );

  const observer = new IntersectionObserver(

    entries => {

      entries.forEach(entry => {

        if (entry.isIntersecting) {

          entry.target.classList.add(
            "visible"
          );

          observer.unobserve(
            entry.target
          );

        }

      });

    },

    {
      threshold: 0.08,
      rootMargin: "0px 0px 40px 0px"
    }

  );

  elements.forEach(element => {
    observer.observe(element);
  });

}

/* =====================================================
   INITIALIZE APPLICATION
===================================================== */

function initApp() {

  // Load saved settings

  $("#city").value =
    settings.city;

  $("#maps").value =
    settings.maps;

  $("#hotel").value =
    settings.hotel;

  $("#contact").value =
    settings.contact;

  // Thailand clock

  updateClock();

  setInterval(
    updateClock,
    60000
  );

  // Trip progress

  updateTripProgress();

  setInterval(
    updateTripProgress,
    60000
  );

  // Quick actions

  $$("[data-action]").forEach(button => {

    button.addEventListener(
      "click",
      () => {

        handleAction(
          button.dataset.action
        );

      }
    );

  });

  // Destination buttons

  $$("[data-city]").forEach(button => {

    button.addEventListener(
      "click",
      () => {

        switchDestination(
          button.dataset.city
        );

      }
    );

  });

  // City selector

  $("#city").addEventListener(
    "change",
    event => {

      switchDestination(
        event.target.value
      );

    }
  );

  // Maps preference

  $("#maps").addEventListener(
    "change",
    event => {

      settings.maps = event.target.value;

      writeStorage(
        "bambi-settings",
        settings
      );

    }
  );

  // Save travel details

  $("#saveSettings").addEventListener(
    "click",
    saveSettings
  );

  // Krabi to Koh Lanta navigation

  $("#transfer").addEventListener(
    "click",
    () => {

      openMap(
        "Koh Lanta, Krabi, Thailand",
        "directions"
      );

    }
  );

  // Translation shortcut

  $("#openTranslate").addEventListener(
    "click",
    () => {

      window.open(
        "https://translate.google.com/?sl=en&tl=th&op=translate",
        "_blank",
        "noopener,noreferrer"
      );

    }
  );

  // Render content

  renderPlaces();

  renderPhrases();

  initCurrency();

  initJournal();

  initRevealAnimations();

  console.log(
    "🌺 Bambi in Thailand initialized."
  );

}

/* =====================================================
   START
===================================================== */

document.addEventListener(
  "DOMContentLoaded",
  initApp
);
