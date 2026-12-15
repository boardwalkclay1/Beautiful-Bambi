"use strict";

// =====================================================
// BAMBI IN THAILAND
// ADVANCED THAI PHRASE SEARCH ENGINE
// public/js/pages/phrases-page.js
// =====================================================

import {
  loadPhrases,
  getAllPhrases,
  getPhraseCategories,
  togglePhraseFavorite,
  isPhraseFavorite
} from "../language/phrases.js";

const $ = id => document.getElementById(id);

const PAGE_SIZE = 12;
const RECENT_KEY = "bambi-recent-phrases";

let phrases = [];
let filtered = [];
let visibleCount = PAGE_SIZE;
let ready = false;
let sortMode = "relevance";
let recentPhrases = [];

// =====================================================
// STORAGE
// =====================================================

function loadRecent() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(RECENT_KEY)
    );

    recentPhrases = Array.isArray(saved)
      ? saved
      : [];
  } catch {
    recentPhrases = [];
  }
}

function saveRecent() {
  try {
    localStorage.setItem(
      RECENT_KEY,
      JSON.stringify(recentPhrases)
    );
  } catch {
    // Storage unavailable.
  }
}

function addRecent(id) {
  recentPhrases = [
    id,
    ...recentPhrases.filter(item => item !== id)
  ].slice(0, 20);

  saveRecent();
}

// =====================================================
// STATUS
// =====================================================

function setStatus(message) {
  $("phraseStatus").textContent = message;
}

// =====================================================
// NORMALIZE SEARCH
// =====================================================

function normalize(value) {
  return String(value || "")
    .normalize("NFKC")
    .toLocaleLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

// =====================================================
// SEARCH RANKING
// =====================================================

function calculateScore(phrase, query) {
  if (!query) {
    return phrase.essential ? 100 : 10;
  }

  const english = normalize(phrase.english);
  const thai = normalize(phrase.thai);
  const pronunciation = normalize(phrase.pronunciation);
  const category = normalize(phrase.category);

  const keywords = Array.isArray(phrase.keywords)
    ? phrase.keywords.map(normalize)
    : [];

  let score = 0;

  if (english === query) score += 1000;
  else if (english.startsWith(query)) score += 700;
  else if (english.includes(query)) score += 450;

  if (thai === query) score += 1000;
  else if (thai.startsWith(query)) score += 700;
  else if (thai.includes(query)) score += 450;

  if (pronunciation === query) score += 650;
  else if (pronunciation.includes(query)) score += 300;

  if (keywords.includes(query)) score += 550;

  if (
    keywords.some(keyword =>
      keyword.startsWith(query)
    )
  ) {
    score += 350;
  }

  if (
    keywords.some(keyword =>
      keyword.includes(query)
    )
  ) {
    score += 200;
  }

  if (category.includes(query)) score += 100;

  if (score > 0 && phrase.essential) {
    score += 50;
  }

  if (score > 0 && isPhraseFavorite(phrase.id)) {
    score += 25;
  }

  return score;
}

// =====================================================
// SEARCH PHRASES
// =====================================================

function searchPhrasesAdvanced(query) {
  const normalized = normalize(query);

  return phrases
    .map(phrase => ({
      phrase,
      score: calculateScore(phrase, normalized)
    }))
    .filter(result =>
      !normalized || result.score > 0
    )
    .sort((a, b) => b.score - a.score)
    .map(result => result.phrase);
}

// =====================================================
// SORTING
// =====================================================

function sortResults(items) {
  const result = [...items];

  switch (sortMode) {
    case "alphabetical":
      return result.sort((a, b) =>
        String(a.english || "").localeCompare(
          String(b.english || "")
        )
      );

    case "difficulty":
      return result.sort(
        (a, b) =>
          Number(a.difficulty || 1) -
          Number(b.difficulty || 1)
      );

    case "essential":
      return result.sort(
        (a, b) =>
          Number(b.essential) -
          Number(a.essential)
      );

    case "recent":
      return result.sort((a, b) => {
        const aIndex = recentPhrases.indexOf(a.id);
        const bIndex = recentPhrases.indexOf(b.id);

        return (
          (aIndex === -1 ? 9999 : aIndex) -
          (bIndex === -1 ? 9999 : bIndex)
        );
      });

    default:
      return result;
  }
}

// =====================================================
// SPEECH
// =====================================================

function speakThai(text, slow = false) {
  if (!("speechSynthesis" in window)) {
    setStatus("Speech is unavailable.");
    return;
  }

  const synth = window.speechSynthesis;

  const voices = synth.getVoices();

  const voice = voices.find(v =>
    v.lang.toLowerCase().startsWith("th")
  );

  if (!voice) {
    setStatus(
      "Thai voice unavailable. Show the Thai text instead."
    );
    return;
  }

  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = "th-TH";
  utterance.voice = voice;
  utterance.rate = slow ? 0.65 : 0.9;
  utterance.pitch = 1;

  synth.speak(utterance);
}

// =====================================================
// COPY THAI
// =====================================================

async function copyThai(text) {
  try {
    await navigator.clipboard.writeText(text);

    setStatus("Thai phrase copied.");
  } catch {
    setStatus("Unable to copy phrase.");
  }
}

// =====================================================
// HIGHLIGHT SEARCH
// =====================================================

function highlightText(text, query) {
  const fragment = document.createDocumentFragment();

  const original = String(text || "");
  const normalizedQuery = normalize(query);

  if (!normalizedQuery) {
    fragment.append(
      document.createTextNode(original)
    );

    return fragment;
  }

  const lower = original.toLocaleLowerCase();

  let position = 0;
  let index = lower.indexOf(normalizedQuery);

  while (index !== -1) {
    fragment.append(
      document.createTextNode(
        original.slice(position, index)
      )
    );

    const mark = document.createElement("mark");

    mark.textContent = original.slice(
      index,
      index + normalizedQuery.length
    );

    fragment.append(mark);

    position = index + normalizedQuery.length;

    index = lower.indexOf(
      normalizedQuery,
      position
    );
  }

  fragment.append(
    document.createTextNode(
      original.slice(position)
    )
  );

  return fragment;
}

// =====================================================
// CREATE BUTTON
// =====================================================

function createButton(label, action, className = "btn btn-secondary") {
  const button = document.createElement("button");

  button.type = "button";
  button.className = className;
  button.textContent = label;

  button.addEventListener("click", action);

  return button;
}

// =====================================================
// CREATE PHRASE CARD
// =====================================================

function createCard(phrase) {
  const card = document.createElement("article");
  card.className = "phrase-card";

  const query = $("phraseSearch").value.trim();

  const english = document.createElement("strong");

  english.append(
    highlightText(phrase.english, query)
  );

  const thai = document.createElement("div");
  thai.className = "thai";
  thai.lang = "th";

  thai.append(
    highlightText(phrase.thai, query)
  );

  const pronunciation = document.createElement("small");

  pronunciation.append(
    highlightText(phrase.pronunciation, query)
  );

  const category = document.createElement("small");
  category.className = "phrase-category";

  category.textContent = phrase.category || "";

  const buttons = document.createElement("div");
  buttons.className = "button-row";

  const listen = createButton(
    "🔊 Listen",
    () => {
      addRecent(phrase.id);
      speakThai(phrase.thai);
    }
  );

  const slow = createButton(
    "🐢 Slow",
    () => {
      addRecent(phrase.id);
      speakThai(phrase.thai, true);
    }
  );

  const copy = createButton(
    "📋 Copy",
    () => {
      addRecent(phrase.id);
      copyThai(phrase.thai);
    }
  );

  const favorite = createButton(
    isPhraseFavorite(phrase.id)
      ? "♥ Saved"
      : "♡ Save",
    () => {
      const saved = togglePhraseFavorite(phrase.id);

      favorite.textContent = saved
        ? "♥ Saved"
        : "♡ Save";

      favorite.setAttribute(
        "aria-pressed",
        String(saved)
      );

      if (saved) {
        card.classList.add("favorite");
      } else {
        card.classList.remove("favorite");
      }
    }
  );

  favorite.setAttribute(
    "aria-pressed",
    String(isPhraseFavorite(phrase.id))
  );

  if (isPhraseFavorite(phrase.id)) {
    card.classList.add("favorite");
  }

  buttons.append(
    listen,
    slow,
    copy,
    favorite
  );

  card.append(
    english,
    thai,
    pronunciation,
    category,
    buttons
  );

  return card;
}

// =====================================================
// FILTER RESULTS
// =====================================================

function filterResults() {
  if (!ready) return;

  const query = $("phraseSearch").value.trim();
  const category = $("phraseCategory").value;
  const filter = $("phraseFilter").value;

  let results = searchPhrasesAdvanced(query);

  results = results.filter(phrase => {
    const categoryMatches =
      !category || phrase.category === category;

    let filterMatches = true;

    switch (filter) {
      case "essential":
        filterMatches = phrase.essential === true;
        break;

      case "favorites":
        filterMatches = isPhraseFavorite(phrase.id);
        break;

      case "recent":
        filterMatches = recentPhrases.includes(phrase.id);
        break;
    }

    return categoryMatches && filterMatches;
  });

  filtered = sortResults(results);

  visibleCount = PAGE_SIZE;

  renderResults();
}

// =====================================================
// RENDER RESULTS
// =====================================================

function renderResults() {
  const container = $("phraseList");

  container.replaceChildren();

  const visible = filtered.slice(
    0,
    visibleCount
  );

  visible.forEach(phrase => {
    container.append(createCard(phrase));
  });

  const total = filtered.length;

  setStatus(
    total
      ? `Showing ${visible.length} of ${total} phrases`
      : "No matching phrases found."
  );

  updateShowMore();
}

// =====================================================
// SHOW MORE
// =====================================================

function updateShowMore() {
  let button = $("showMorePhrases");

  if (!button) return;

  const remaining = filtered.length - visibleCount;

  button.hidden = remaining <= 0;

  if (remaining > 0) {
    button.textContent =
      `Show More (${remaining} remaining)`;
  }
}

function showMore() {
  visibleCount += PAGE_SIZE;

  renderResults();
}

// =====================================================
// ADD EXTRA CONTROLS
// =====================================================

function createExtraControls() {
  const filter = $("phraseFilter");

  const favoritesOption = document.createElement("option");
  favoritesOption.value = "favorites";
  favoritesOption.textContent = "My Favorites";

  const recentOption = document.createElement("option");
  recentOption.value = "recent";
  recentOption.textContent = "Recently Used";

  filter.append(
    favoritesOption,
    recentOption
  );

  const sortLabel = document.createElement("label");
  sortLabel.htmlFor = "phraseSort";
  sortLabel.textContent = "Sort Results";

  const sort = document.createElement("select");
  sort.id = "phraseSort";

  const options = [
    ["relevance", "Most Relevant"],
    ["essential", "Essential First"],
    ["alphabetical", "A to Z"],
    ["difficulty", "Easiest First"],
    ["recent", "Recently Used"]
  ];

  options.forEach(([value, label]) => {
    const option = document.createElement("option");

    option.value = value;
    option.textContent = label;

    sort.append(option);
  });

  filter.after(sortLabel, sort);

  sort.addEventListener("change", () => {
    sortMode = sort.value;
    filterResults();
  });

  const more = createButton(
    "Show More",
    showMore,
    "btn btn-primary"
  );

  more.id = "showMorePhrases";
  more.hidden = true;

  $("phraseList").after(more);
}

// =====================================================
// LOAD CATEGORIES
// =====================================================

function populateCategories() {
  const select = $("phraseCategory");

  getPhraseCategories()
    .filter(Boolean)
    .forEach(category => {
      const option = document.createElement("option");

      option.value = category;

      option.textContent = category
        .replace(/[-_]/g, " ")
        .replace(/\b\w/g, letter =>
          letter.toUpperCase()
        );

      select.append(option);
    });
}

// =====================================================
// INITIALIZE
// =====================================================

async function initialize() {
  loadRecent();

  createExtraControls();

  setStatus("Loading Thai phrases...");

  try {
    await loadPhrases();

    phrases = getAllPhrases();

    ready = true;

    populateCategories();

    filterResults();

  } catch (error) {
    console.error(
      "Phrase loading error:",
      error
    );

    setStatus(
      "Unable to load Thai phrases. Please refresh."
    );
  }
}

// =====================================================
// EVENTS
// =====================================================

$("phraseSearch").addEventListener(
  "input",
  filterResults
);

$("phraseCategory").addEventListener(
  "change",
  filterResults
);

$("phraseFilter").addEventListener(
  "change",
  filterResults
);

// =====================================================
// START
// =====================================================

initialize();
