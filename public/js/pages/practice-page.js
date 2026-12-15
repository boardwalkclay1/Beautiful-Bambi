"use strict";

// ==========================================
// BAMBI IN THAILAND
// THAI PRACTICE PAGE
// ==========================================

import {
  loadPhrases,
  getAllPhrases
} from "../language/phrases.js";

import {
  loadDictionary,
  getAllWords
} from "../language/dictionary.js";

import {
  startPractice,
  getCurrentCard,
  nextCard,
  speakCurrentCard,
  practiceCurrentCard,
  learnCurrentCard,
  getPracticeStatus
} from "../language/practice.js";

const $ = id => document.getElementById(id);

let phrases = [];
let dictionary = [];
let ready = false;
let started = false;

// ==========================================
// CATEGORIES
// ==========================================

function updateCategories() {
  const type = $("practiceType").value;

  const data =
    type === "dictionary"
      ? dictionary
      : phrases;

  const categories = [
    ...new Set(
      data
        .map(item => item.category)
        .filter(Boolean)
    )
  ].sort();

  const select = $("practiceCategory");

  select.replaceChildren();

  const all = document.createElement("option");
  all.value = "";
  all.textContent = "All Categories";

  select.append(all);

  categories.forEach(category => {
    const option = document.createElement("option");

    option.value = category;
    option.textContent = category;

    select.append(option);
  });
}

// ==========================================
// DISPLAY CURRENT CARD
// ==========================================

function displayCard() {
  const card = getCurrentCard();

  if (!card) {
    $("practiceContent").hidden = true;

    $("practiceStatus").textContent =
      "No practice cards available.";

    return;
  }

  $("practiceContent").hidden = false;

  $("practiceEnglish").textContent =
    card.english || "";

  $("practiceThai").textContent =
    card.thai || "";

  $("practicePronunciation").textContent =
    card.pronunciation || "";

  $("practiceLearned").textContent =
    "✓ Learned";

  try {
    const progress = getPracticeStatus();

    $("practiceStatus").textContent =
      `Card ${progress.current || 1} of ${progress.total || 20}`;
  } catch {
    $("practiceStatus").textContent =
      "Practice in progress";
  }
}

// ==========================================
// START PRACTICE
// ==========================================

function beginPractice() {
  if (!ready) {
    $("practiceStatus").textContent =
      "Practice data is still loading.";
    return;
  }

  const type = $("practiceType").value;
  const category = $("practiceCategory").value;

  const available =
    type === "dictionary"
      ? dictionary
      : phrases;

  const matching = available.filter(item =>
    !category || item.category === category
  );

  if (!matching.length) {
    $("practiceStatus").textContent =
      "No phrases available in this category.";

    $("practiceContent").hidden = true;
    return;
  }

  try {
    startPractice(type, 20, category);

    started = true;

    displayCard();

  } catch (error) {
    console.error("Practice error:", error);

    $("practiceStatus").textContent =
      "Unable to start practice.";
  }
}

// ==========================================
// NEXT CARD
// ==========================================

function advanceCard() {
  if (!started) return;

  try {
    nextCard();
    displayCard();
  } catch (error) {
    console.error(error);
  }
}

// ==========================================
// SPEAK CARD
// ==========================================

function listenToCard(slow = false) {
  if (!started) return;

  try {
    practiceCurrentCard();
    speakCurrentCard(slow);
  } catch (error) {
    console.error(error);

    $("practiceStatus").textContent =
      "Audio unavailable.";
  }
}

// ==========================================
// MARK LEARNED
// ==========================================

function markLearned() {
  if (!started) return;

  try {
    learnCurrentCard();

    $("practiceLearned").textContent =
      "✓ Saved";

  } catch (error) {
    console.error(error);

    $("practiceStatus").textContent =
      "Unable to save progress.";
  }
}

// ==========================================
// INITIALIZE
// ==========================================

async function initialize() {
  $("practiceStatus").textContent =
    "Loading practice data...";

  const results = await Promise.allSettled([
    loadPhrases(),
    loadDictionary()
  ]);

  if (results[0].status === "fulfilled") {
    phrases = getAllPhrases() || [];
  }

  if (results[1].status === "fulfilled") {
    dictionary = getAllWords() || [];
  }

  ready = phrases.length > 0 || dictionary.length > 0;

  if (!ready) {
    $("practiceStatus").textContent =
      "Unable to load practice data.";
    return;
  }

  updateCategories();

  $("practiceStatus").textContent =
    "Ready to practice! 🌺";
}

// ==========================================
// EVENTS
// ==========================================

$("practiceType").addEventListener(
  "change",
  () => {
    started = false;
    $("practiceContent").hidden = true;
    updateCategories();
  }
);

$("startPractice").addEventListener(
  "click",
  beginPractice
);

$("restartPractice").addEventListener(
  "click",
  beginPractice
);

$("practiceNext").addEventListener(
  "click",
  advanceCard
);

$("practiceListen").addEventListener(
  "click",
  () => listenToCard(false)
);

$("practiceSlow").addEventListener(
  "click",
  () => listenToCard(true)
);

$("practiceLearned").addEventListener(
  "click",
  markLearned
);

initialize();
