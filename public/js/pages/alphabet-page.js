"use strict";

import {
  loadAlphabet,
  getAlphabet
} from "../language/alphabet.js";

const $ = id => document.getElementById(id);

let ready = false;

function speakThai(text) {
  if (!("speechSynthesis" in window)) {
    $("alphabetStatus").textContent =
      "Speech is unavailable on this device.";
    return;
  }

  const synth = window.speechSynthesis;

  const voice = synth.getVoices().find(v =>
    v.lang.toLowerCase().startsWith("th")
  );

  if (!voice) {
    $("alphabetStatus").textContent =
      "Thai voice unavailable on this device.";
    return;
  }

  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = "th-TH";
  utterance.voice = voice;
  utterance.rate = 0.7;

  synth.speak(utterance);
}

function createCharacterCard(character) {
  const card = document.createElement("article");
  card.className = "alphabet-card";

  const symbol = document.createElement("strong");
  symbol.lang = "th";
  symbol.textContent = character.thai || "";

  const name = document.createElement("small");
  name.textContent =
    character.name || character.english || "";

  const pronunciation = document.createElement("small");
  pronunciation.textContent =
    character.pronunciation || "";

  const listen = document.createElement("button");
  listen.type = "button";
  listen.className = "btn btn-secondary";
  listen.textContent = "🔊 Listen";

  listen.addEventListener("click", () => {
    speakThai(character.thai);
  });

  card.append(
    symbol,
    name,
    pronunciation,
    listen
  );

  return card;
}

function render() {
  if (!ready) return;

  const group = $("alphabetGroup").value;

  const query = $("alphabetSearch")
    .value
    .trim()
    .toLowerCase();

  const alphabet = getAlphabet();

  let characters = alphabet?.[group] || [];

  if (query) {
    characters = characters.filter(character => {
      const searchable = [
        character.thai,
        character.name,
        character.english,
        character.pronunciation
      ].join(" ").toLowerCase();

      return searchable.includes(query);
    });
  }

  const container = $("alphabetContent");
  container.replaceChildren();

  $("alphabetStatus").textContent =
    `${characters.length} characters found`;

  characters.forEach(character => {
    container.append(
      createCharacterCard(character)
    );
  });
}

async function initialize() {
  try {
    $("alphabetStatus").textContent =
      "Loading Thai alphabet...";

    await loadAlphabet();

    ready = true;

    render();

  } catch (error) {
    console.error("Alphabet loading error:", error);

    $("alphabetStatus").textContent =
      "Unable to load Thai alphabet.";
  }
}

$("alphabetGroup").addEventListener(
  "change",
  render
);

$("alphabetSearch").addEventListener(
  "input",
  render
);

initialize();
