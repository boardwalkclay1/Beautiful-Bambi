"use strict";

import { TRIP } from "./data/trip.js";
import { settings, saveSettings } from "./modules/settings.js";
import { updateClock } from "./modules/clock.js";
import { updateTripProgress } from "./modules/progress.js";
import {
  renderPlaces,
  switchDestination
} from "/js/modules/destinations.js";
import { renderPhrases } from "./modules/phrases.js";
import { initCurrency } from "./modules/currency.js";
import { initJournal } from "./modules/journal.js";
import { initRevealAnimations } from "./modules/reveal.js";
import { handleAction } from "./modules/actions.js";
import { openMap } from "./modules/maps.js";

const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

function initApp() {

  $("#city").value = settings.city;
  $("#maps").value = settings.maps;
  $("#hotel").value = settings.hotel;
  $("#contact").value = settings.contact;

  updateClock();
  setInterval(updateClock, 60000);

  updateTripProgress();
  setInterval(updateTripProgress, 60000);

  $$("[data-action]").forEach(button => {
    button.addEventListener("click", () => {
      handleAction(button.dataset.action);
    });
  });

  $$("[data-city]").forEach(button => {
    button.addEventListener("click", () => {
      switchDestination(button.dataset.city);
    });
  });

  $("#city").addEventListener("change", event => {
    switchDestination(event.target.value);
  });

  $("#maps").addEventListener("change", event => {
    settings.maps = event.target.value;
    localStorage.setItem(
      "bambi-settings",
      JSON.stringify(settings)
    );
  });

  $("#saveSettings").addEventListener(
    "click",
    saveSettings
  );

  $("#transfer").addEventListener(
    "click",
    () => {
      openMap(
        "Koh Lanta, Krabi, Thailand",
        "directions"
      );
    }
  );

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

  renderPlaces();
  renderPhrases();
  initCurrency();
  initJournal();
  initRevealAnimations();
}

document.addEventListener(
  "DOMContentLoaded",
  initApp
);
