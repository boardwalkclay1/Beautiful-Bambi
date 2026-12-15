"use strict";

// ==========================================
// BAMBI IN THAILAND
// MAIN APPLICATION
// ==========================================

// TRIP
import { TRIP } from "./data/trip.js";

// SETTINGS
import {
  settings,
  saveSettings
} from "./modules/settings.js";

// CLOCK
import {
  updateClock
} from "./modules/clock.js";

// TRIP PROGRESS
import {
  updateTripProgress
} from "./modules/progress.js";

// DESTINATIONS
import {
  renderPlaces,
  switchDestination
} from "./modules/destinations.js";

// TRAVEL PHRASES
import {
  renderPhrases
} from "./modules/phrases.js";

// CURRENCY
import {
  initCurrency
} from "./modules/currency.js";

// JOURNAL
import {
  initJournal
} from "./modules/journal.js";

// ANIMATIONS
import {
  initRevealAnimations
} from "./modules/reveal.js";

// QUICK ACTIONS
import {
  handleAction
} from "./modules/actions.js";

// MAPS
import {
  openMap
} from "./modules/maps.js";

// ==========================================
// THAI LANGUAGE ACADEMY
// ==========================================

import {
  initializeLanguageAcademy,
  getEssentialPhrases,
  getAllPhrases,
  searchPhrases,
  getAllWords,
  searchDictionary,
  getConsonants,
  getVowels,
  getLessons,
  getLessonPhrases,
  startPractice,
  getCurrentCard,
  nextCard,
  speakThai,
  englishToThai
} from "./language/index.js";

// ==========================================
// HELPERS
// ==========================================

const $ = selector =>
  document.querySelector(selector);

const $$ = selector =>
  document.querySelectorAll(selector);

function exists(selector) {
  return Boolean($(selector));
}

// ==========================================
// SETTINGS
// ==========================================

function initializeSettings() {

  if ($("#city")) {
    $("#city").value = settings.city;
  }

  if ($("#maps")) {
    $("#maps").value = settings.maps;
  }

  if ($("#hotel")) {
    $("#hotel").value = settings.hotel;
  }

  if ($("#contact")) {
    $("#contact").value = settings.contact;
  }

  if ($("#saveSettings")) {
    $("#saveSettings").addEventListener(
      "click",
      saveSettings
    );
  }

  if ($("#city")) {
    $("#city").addEventListener(
      "change",
      event => {
        switchDestination(event.target.value);
      }
    );
  }

  if ($("#maps")) {
    $("#maps").addEventListener(
      "change",
      event => {

        settings.maps = event.target.value;

        localStorage.setItem(
          "bambi-settings",
          JSON.stringify(settings)
        );

      }
    );
  }

}

// ==========================================
// QUICK ACTION BUTTONS
// ==========================================

function initializeActions() {

  $$("[data-action]").forEach(button => {

    button.addEventListener(
      "click",
      () => {
        handleAction(button.dataset.action);
      }
    );

  });

}

// ==========================================
// DESTINATION BUTTONS
// ==========================================

function initializeDestinations() {

  $$("[data-city]").forEach(button => {

    button.addEventListener(
      "click",
      () => {
        switchDestination(button.dataset.city);
      }
    );

  });

  if ($("#places")) {
    renderPlaces();
  }

  if ($("#transfer")) {

    $("#transfer").addEventListener(
      "click",
      () => {

        openMap(
          "Koh Lanta, Krabi, Thailand",
          "directions"
        );

      }
    );

  }

}

// ==========================================
// TRANSLATOR
// ==========================================

function initializeTranslator() {

  if (!$("#openTranslate")) return;

  $("#openTranslate").addEventListener(
    "click",
    () => {
      englishToThai("");
    }
  );

}

// ==========================================
// PHRASE ACADEMY
// ==========================================

function renderLanguagePhrases() {

  const container = $("#phraseList");

  if (!container) return;

  const phrases = getEssentialPhrases();

  container.replaceChildren();

  phrases.slice(0, 20).forEach(phrase => {

    const card = document.createElement("div");

    card.className = "phrase-card";

    const english = document.createElement("strong");
    english.textContent = phrase.english;

    const thai = document.createElement("div");
    thai.className = "thai";
    thai.lang = "th";
    thai.textContent = phrase.thai;

    const pronunciation = document.createElement("small");
    pronunciation.textContent = phrase.pronunciation;

    const listen = document.createElement("button");
    listen.type = "button";
    listen.textContent = "🔊 Listen";
    listen.className = "btn btn-secondary";

    listen.addEventListener("click", () => {
      speakThai(phrase.thai);
    });

    card.append(
      english,
      thai,
      pronunciation,
      listen
    );

    container.append(card);

  });

}

// ==========================================
// DICTIONARY
// ==
