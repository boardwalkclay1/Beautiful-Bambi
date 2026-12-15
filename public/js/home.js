"use strict";

// =====================================================
// BAMBI IN THAILAND
// HOMEPAGE CONTROLLER
// Voice handled by /js/language/voice.js
// No app.js or destinations.js
// =====================================================

import {
  speakThai,
  speakEnglish,
  initializeVoice
} from "./language/voice.js";

const $ = id => document.getElementById(id);

const PHRASE_FILES = Array.from(
  { length: 10 },
  (_, i) => `/data/thai/phrases-${i + 1}.json`
);

const DICTIONARY_FILE = "/data/thai/dictionary.json";

let phrases = [];
let words = [];

// =====================================================
// STATUS MESSAGES
// =====================================================

function status(id, message) {
  const element = $(id);

  if (element) {
    element.textContent = message;
  }
}

function notify(message) {
  const toast = $("toast");

  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(notify.timer);

  notify.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3500);
}

// =====================================================
// THAILAND CLOCK
// =====================================================

function updateClock() {
  const clock = $("clock");

  if (!clock) return;

  clock.textContent = new Intl.DateTimeFormat(
    "en-US",
    {
      timeZone: "Asia/Bangkok",
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    }
  ).format(new Date()) + " ICT";
}

// =====================================================
// VOICE CONTROLS
// =====================================================

function playThai(text, slow = false) {
  if (!text) return;

  const success = speakThai(text, { slow });

  if (!success) {
    notify(
      "Thai voice unavailable on this device."
    );
  }
}

function playEnglish(text, slow = false) {
  if (!text) return;

  const success = speakEnglish(text, { slow });

  if (!success) {
    notify(
      "English voice unavailable on this device."
    );
  }
}

// =====================================================
// SEARCH MATCHING
// =====================================================

function matches(item, query) {
  const fields = [
    item.english,
    item.thai,
    item.pronunciation,
    item.category,
    ...(Array.isArray(item.keywords)
      ? item.keywords
      : [])
  ];

  return fields.some(value =>
    String(value || "")
      .toLowerCase()
      .includes(query)
  );
}

// =====================================================
// CREATE PHRASE CARD
// =====================================================

function createPhraseCard(item) {
  const card = document.createElement("article");
  card.className = "phrase-card";

  const english = document.createElement("strong");
  english.textContent = item.english || "";

  const thai = document.createElement("div");
  thai.className = "thai";
  thai.lang = "th";
  thai.textContent = item.thai || "";

  const pronunciation = document.createElement("small");
  pronunciation.textContent =
    item.pronunciation || "";

  const buttons = document.createElement("div");
  buttons.className = "button-row";

  const listen = document.createElement("button");
  listen.type = "button";
  listen.className = "btn btn-secondary";
  listen.textContent = "🔊 Listen";

  listen.addEventListener("click", () => {
    playThai(item.thai);
  });

  const slow = document.createElement("button");
  slow.type = "button";
  slow.className = "btn btn-secondary";
  slow.textContent = "🐢 Slow";

  slow.addEventListener("click", () => {
    playThai(item.thai, true);
  });

  buttons.append(listen, slow);

  card.append(
    english,
    thai,
    pronunciation,
    buttons
  );

  return card;
}

// =====================================================
// DISPLAY PHRASES
// =====================================================

function displayResults(items) {
  const container = $("phraseResults");

  if (!container) return;

  container.replaceChildren();

  if (!items.length) {
    status(
      "languageStatus",
      "No matching phrases found."
    );
    return;
  }

  items.slice(0, 20).forEach(item => {
    container.append(createPhraseCard(item));
  });

  status(
    "languageStatus",
    `${items.length} matching result${items.length === 1 ? "" : "s"}`
  );
}

// =====================================================
// SEARCH PHRASES AND DICTIONARY
// =====================================================

function searchAll() {
  const query = $("phraseSearch")
    .value
    .trim()
    .toLowerCase();

  $("quickPhrase").value = "";

  if (!query) {
    $("phraseResults").replaceChildren();
    status("languageStatus", "");
    return;
  }

  const matchingPhrases = phrases.filter(item =>
    matches(item, query)
  );

  const matchingWords = words.filter(item =>
    matches(item, query)
  );

  const unique = new Map();

  [...matchingPhrases, ...matchingWords].forEach(item => {
    const key = `${item.thai}|${item.english}`;

    if (!unique.has(key)) {
      unique.set(key, item);
    }
  });

  displayResults([...unique.values()]);
}

// =====================================================
// LOAD JSON DATA
// =====================================================

async function loadLanguageData() {
  status(
    "languageStatus",
    "Loading Thai phrases..."
  );

  const paths = [
    ...PHRASE_FILES,
    DICTIONARY_FILE
  ];

  const results = await Promise.allSettled(
    paths.map(async path => {
      const response = await fetch(path);

      if (!response.ok) {
        throw new Error(
          `Failed to load ${path}: ${response.status}`
        );
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error(`Invalid JSON: ${path}`);
      }

      return data;
    })
  );

  phrases = results
    .slice(0, 10)
    .filter(result =>
      result.status === "fulfilled"
    )
    .flatMap(result => result.value);

  words =
    results[10].status === "fulfilled"
      ? results[10].value
      : [];

  populateEssentialPhrases();

  const failed = results.filter(
    result => result.status === "rejected"
  );

  if (failed.length) {
    console.warn(
      "Some language files failed:",
      failed
    );

    status(
      "languageStatus",
      `${failed.length} language file(s) unavailable.`
    );
  } else {
    status(
      "languageStatus",
      "Ready to search."
    );
  }

  if ($("phraseSearch").value.trim()) {
    searchAll();
  }
}

// =====================================================
// ESSENTIAL PHRASE DROPDOWN
// =====================================================

function populateEssentialPhrases() {
  const select = $("quickPhrase");

  if (!select) return;

  select.replaceChildren();

  const placeholder = document.createElement("option");

  placeholder.value = "";
  placeholder.textContent = "Choose a phrase...";

  select.append(placeholder);

  phrases
    .filter(item => item.essential === true)
    .forEach(item => {
      const option = document.createElement("option");

      option.value = item.id;
      option.textContent = item.english;

      select.append(option);
    });
}

function selectEssentialPhrase() {
  const id = $("quickPhrase").value;

  if (!id) {
    $("phraseResults").replaceChildren();
    status("languageStatus", "");
    return;
  }

  const phrase = phrases.find(item =>
    item.id === id
  );

  displayResults(phrase ? [phrase] : []);
}

// =====================================================
// GOOGLE TRANSLATE
// =====================================================

function translateText() {
  const text = $("translateInput").value.trim();

  if (!text) {
    status(
      "translateStatus",
      "Enter something to translate."
    );
    return;
  }

  const direction = $("translateDirection").value;

  const [source, target] = direction.split("-");

  const url = new URL(
    "https://translate.google.com/"
  );

  url.searchParams.set("sl", source);
  url.searchParams.set("tl", target);
  url.searchParams.set("text", text);
  url.searchParams.set("op", "translate");

  window.open(
    url.toString(),
    "_blank",
    "noopener,noreferrer"
  );

  status(
    "translateStatus",
    "Opening Google Translate..."
  );
}

// =====================================================
// SWAP LANGUAGES
// =====================================================

function swapLanguages() {
  const select = $("translateDirection");

  select.value =
    select.value === "en-th"
      ? "th-en"
      : "en-th";
}

// =====================================================
// LISTEN TO TRANSLATOR INPUT
// =====================================================

function listenToInput() {
  const text = $("translateInput").value.trim();

  if (!text) {
    status(
      "translateStatus",
      "Enter something first."
    );
    return;
  }

  const direction = $("translateDirection").value;

  if (direction === "th-en") {
    playThai(text);
  } else {
    playEnglish(text);
  }
}

// =====================================================
// CURRENCY CONVERTER
// =====================================================

function updateCurrency() {
  const bahtInput = $("baht").value.trim();
  const rateInput = $("rate").value.trim();

  const baht = Number(bahtInput);
  const rate = Number(rateInput);

  const result = $("converted");

  if (
    bahtInput === "" ||
    rateInput === "" ||
    !Number.isFinite(baht) ||
    !Number.isFinite(rate) ||
    baht < 0 ||
    rate <= 0
  ) {
    result.textContent =
      "Enter a valid exchange rate.";
    return;
  }

  const dollars = baht / rate;

  result.textContent = new Intl.NumberFormat(
    "en-US",
    {
      style: "currency",
      currency: "USD"
    }
  ).format(dollars);
}

// =====================================================
// PLACES AND ACTIVITIES
// =====================================================

const categories = [
  {
    icon: "💆",
    name: "Spas",
    query: "spas massage"
  },
  {
    icon: "💅",
    name: "Nail Salons",
    query: "nail salons manicure"
  },
  {
    icon: "🍜",
    name: "Restaurants",
    query: "restaurants"
  },
  {
    icon: "☕",
    name: "Cafés",
    query: "cafes"
  },
  {
    icon: "🏖️",
    name: "Beaches",
    query: "beaches"
  },
  {
    icon: "📸",
    name: "Sightseeing",
    query: "tourist attractions"
  },
  {
    icon: "🛍️",
    name: "Markets",
    query: "markets"
  },
  {
    icon: "🚕",
    name: "Transportation",
    query: "taxi transportation"
  }
];

// =====================================================
// RENDER PLACES
// =====================================================

function renderPlaces() {
  const container = $("placeCategories");

  if (!container) return;

  container.replaceChildren();

  const city = $("destination").value;

  categories.forEach(category => {
    const link = document.createElement("a");

    const url = new URL(
      "https://www.google.com/maps/search/"
    );

    url.searchParams.set("api", "1");

    url.searchParams.set(
      "query",
      `${category.query} in ${city}, Thailand`
    );

    link.href = url.toString();
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    link.className = "home-place-card";

    link.textContent =
      `${category.icon} ${category.name} ↗`;

    container.append(link);
  });
}

// =====================================================
// SHARE CURRENT LOCATION
// =====================================================

function shareLocation() {
  const output = $("locationStatus");

  if (!navigator.geolocation) {
    status(
      "locationStatus",
      "GPS unavailable."
    );
    return;
  }

  status(
    "locationStatus",
    "Getting your location..."
  );

  navigator.geolocation.getCurrentPosition(
    async position => {
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      const url = new URL(
        "https://www.google.com/maps/search/"
      );

      url.searchParams.set("api", "1");

      url.searchParams.set(
        "query",
        `${latitude},${longitude}`
      );

      const link = url.toString();

      try {
        if (navigator.share) {
          await navigator.share({
            title: "My Current Location",
            url: link
          });

          status(
            "locationStatus",
            "Location shared."
          );
        } else if (
          navigator.clipboard &&
          window.isSecureContext
        ) {
          await navigator.clipboard.writeText(link);

          status(
            "locationStatus",
            "Location link copied."
          );
        } else {
          const anchor = document.createElement("a");

          anchor.href = link;
          anchor.target = "_blank";
          anchor.rel = "noopener noreferrer";
          anchor.textContent = "Open location link";

          output.replaceChildren(anchor);
        }
      } catch (error) {
        status(
          "locationStatus",
          error.name === "AbortError"
            ? "Sharing canceled."
            : "Unable to share location."
        );
      }
    },

    () => {
      status(
        "locationStatus",
        "Location unavailable. Check GPS permissions."
      );
    },

    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 30000
    }
  );
}

// =====================================================
// INITIALIZE HOMEPAGE
// =====================================================

function initializeHome() {
  // Initialize voice engine
  initializeVoice();

  // Thailand clock
  updateClock();

  setInterval(updateClock, 60000);

  // Language search
  $("phraseSearch").addEventListener(
    "input",
    searchAll
  );

  $("quickPhrase").addEventListener(
    "change",
    selectEssentialPhrase
  );

  // Translator
  $("translateButton").addEventListener(
    "click",
    translateText
  );

  $("swapLanguages").addEventListener(
    "click",
    swapLanguages
  );

  $("listenInput").addEventListener(
    "click",
    listenToInput
  );

  // Currency
  $("baht").addEventListener(
    "input",
    updateCurrency
  );

  $("rate").addEventListener(
    "input",
    updateCurrency
  );

  updateCurrency();

  // Places
  $("destination").addEventListener(
    "change",
    renderPlaces
  );

  renderPlaces();

  // Location sharing
  $("shareLocation").addEventListener(
    "click",
    shareLocation
  );

  // Load language JSON
  loadLanguageData().catch(error => {
    console.error(
      "Language loading failed:",
      error
    );

    status(
      "languageStatus",
      "Language data unavailable. Try again later."
    );
  });
}

// =====================================================
// START
// =====================================================

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeHome,
    { once: true }
  );
} else {
  initializeHome();
}
