"use strict";

import {
  loadPhrases,
  getAllPhrases,
  searchPhrases,
  getPhraseCategories
} from "../language/phrases.js";

const $ = id => document.getElementById(id);

let ready = false;

function speakThai(text, slow = false) {
  if (!("speechSynthesis" in window)) {
    $("phraseStatus").textContent =
      "Speech is unavailable on this device.";
    return;
  }

  const synth = window.speechSynthesis;
  const voices = synth.getVoices();

  const voice = voices.find(v =>
    v.lang.toLowerCase().startsWith("th")
  );

  if (!voice) {
    $("phraseStatus").textContent =
      "Thai voice unavailable. You can show the Thai text instead.";
    return;
  }

  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = "th-TH";
  utterance.voice = voice;
  utterance.rate = slow ? 0.65 : 0.9;

  synth.speak(utterance);
}

function createCard(phrase) {
  const card = document.createElement("article");
  card.className = "phrase-card";

  const english = document.createElement("strong");
  english.textContent = phrase.english || "";

  const thai = document.createElement("div");
  thai.className = "thai";
  thai.lang = "th";
  thai.textContent = phrase.thai || "";

  const pronunciation = document.createElement("small");
  pronunciation.textContent = phrase.pronunciation || "";

  const buttons = document.createElement("div");
  buttons.className = "button-row";

  const listen = document.createElement("button");
  listen.type = "button";
  listen.className = "btn btn-secondary";
  listen.textContent = "🔊 Listen";

  listen.addEventListener("click", () => {
    speakThai(phrase.thai);
  });

  const slow = document.createElement("button");
  slow.type = "button";
  slow.className = "btn btn-secondary";
  slow.textContent = "🐢 Slow";

  slow.addEventListener("click", () => {
    speakThai(phrase.thai, true);
  });

  buttons.append(listen, slow);
  card.append(english, thai, pronunciation, buttons);

  return card;
}

function render() {
  if (!ready) return;

  const query = $("phraseSearch").value.trim();
  const category = $("phraseCategory").value;
  const filter = $("phraseFilter").value;

  let phrases = query
    ? searchPhrases(query)
    : getAllPhrases();

  phrases = phrases.filter(phrase => {
    const categoryMatches =
      !category || phrase.category === category;

    const essentialMatches =
      filter !== "essential" || phrase.essential === true;

    return categoryMatches && essentialMatches;
  });

  const container = $("phraseList");
  container.replaceChildren();

  $("phraseStatus").textContent =
    `${phrases.length} phrases found`;

  phrases.slice(0, 100).forEach(phrase => {
    container.append(createCard(phrase));
  });
}

async function initialize() {
  try {
    $("phraseStatus").textContent =
      "Loading Thai phrases...";

    await loadPhrases();

    ready = true;

    const categorySelect = $("phraseCategory");

    const categories = getPhraseCategories();

    categories.forEach(category => {
      const option = document.createElement("option");

      option.value = category;
      option.textContent = category;

      categorySelect.append(option);
    });

    render();

  } catch (error) {
    console.error("Phrase loading error:", error);

    $("phraseStatus").textContent =
      "Unable to load Thai phrases.";
  }
}

$("phraseSearch").addEventListener("input", render);
$("phraseCategory").addEventListener("change", render);
$("phraseFilter").addEventListener("change", render);

initialize();
