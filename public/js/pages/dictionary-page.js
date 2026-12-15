"use strict";

import {
  loadDictionary,
  getAllWords,
  searchDictionary
} from "../language/dictionary.js";

const $ = id => document.getElementById(id);

let ready = false;

function speakThai(text) {
  if (!("speechSynthesis" in window)) {
    $("dictionaryStatus").textContent =
      "Speech is unavailable on this device.";
    return;
  }

  const synth = window.speechSynthesis;

  const voice = synth.getVoices().find(v =>
    v.lang.toLowerCase().startsWith("th")
  );

  if (!voice) {
    $("dictionaryStatus").textContent =
      "Thai voice unavailable on this device.";
    return;
  }

  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = "th-TH";
  utterance.voice = voice;
  utterance.rate = 0.85;

  synth.speak(utterance);
}

function createWordCard(word) {
  const card = document.createElement("article");
  card.className = "phrase-card";

  const english = document.createElement("strong");
  english.textContent = word.english || "";

  const thai = document.createElement("div");
  thai.className = "thai";
  thai.lang = "th";
  thai.textContent = word.thai || "";

  const pronunciation = document.createElement("small");
  pronunciation.textContent = word.pronunciation || "";

  const category = document.createElement("small");
  category.textContent = word.category || "";

  const listen = document.createElement("button");
  listen.type = "button";
  listen.className = "btn btn-secondary";
  listen.textContent = "🔊 Listen";

  listen.addEventListener("click", () => {
    speakThai(word.thai);
  });

  card.append(
    english,
    thai,
    pronunciation,
    category,
    listen
  );

  return card;
}

function render() {
  if (!ready) return;

  const query = $("dictionarySearch").value.trim();
  const category = $("dictionaryCategory").value;

  let words = query
    ? searchDictionary(query)
    : getAllWords();

  if (category) {
    words = words.filter(word =>
      word.category === category
    );
  }

  const container = $("dictionaryContent");
  container.replaceChildren();

  $("dictionaryStatus").textContent =
    `${words.length} words found`;

  words.slice(0, 100).forEach(word => {
    container.append(createWordCard(word));
  });
}

async function initialize() {
  try {
    $("dictionaryStatus").textContent =
      "Loading Thai dictionary...";

    await loadDictionary();

    ready = true;

    const categories = [
      ...new Set(
        getAllWords()
          .map(word => word.category)
          .filter(Boolean)
      )
    ].sort();

    const select = $("dictionaryCategory");

    categories.forEach(category => {
      const option = document.createElement("option");

      option.value = category;
      option.textContent = category;

      select.append(option);
    });

    render();

  } catch (error) {
    console.error("Dictionary loading error:", error);

    $("dictionaryStatus").textContent =
      "Unable to load Thai dictionary.";
  }
}

$("dictionarySearch").addEventListener("input", render);

$("dictionaryCategory").addEventListener(
  "change",
  render
);

initialize();
