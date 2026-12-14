// BAMBI IN THAILAND
// COMPLETE THAI PHRASE ENGINE

import {
  speakThai,
  hasThaiVoice
} from "./voice.js";

const DATA_PATH = "/data/thai/";

const TOTAL_FILES = 10;

let phrases = [];

let loaded = false;

const STORAGE_KEY = "bambi-thai-favorites";

function getFavorites() {
  try {
    return JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    ) || [];
  } catch {
    return [];
  }
}

function saveFavorites(favorites) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(favorites)
  );
}

// LOAD ALL PHRASE FILES

export async function loadPhrases() {
  if (loaded) return phrases;

  const requests = [];

  for (let i = 1; i <= TOTAL_FILES; i++) {
    requests.push(
      fetch(`${DATA_PATH}phrases-${i}.json`)
    );
  }

  const responses = await Promise.all(requests);

  const collections = await Promise.all(
    responses.map(async (response, index) => {
      if (!response.ok) {
        throw new Error(
          `Could not load phrases-${index + 1}.json`
        );
      }

      return response.json();
    })
  );

  const combined = collections.flat();

  const unique = new Map();

  combined.forEach(phrase => {
    if (!phrase.id || !phrase.thai) return;

    unique.set(phrase.id, phrase);
  });

  phrases = [...unique.values()];

  loaded = true;

  return phrases;
}

// GET ALL PHRASES

export function getAllPhrases() {
  return [...phrases];
}

// SEARCH PHRASES

export function searchPhrases(query) {
  if (!query) return getAllPhrases();

  const search = query.toLowerCase().trim();

  return phrases.filter(phrase => {
    const searchable = [
      phrase.english,
      phrase.thai,
      phrase.pronunciation,
      phrase.category,
      ...(phrase.keywords || [])
    ];

    return searchable.some(value =>
      String(value || "")
        .toLowerCase()
        .includes(search)
    );
  });
}

// FILTER BY CATEGORY

export function getPhrasesByCategory(category) {
  return phrases.filter(
    phrase => phrase.category === category
  );
}

// GET ESSENTIAL PHRASES

export function getEssentialPhrases() {
  return phrases.filter(
    phrase => phrase.essential === true
  );
}

// GET PHRASES BY DIFFICULTY

export function getPhrasesByDifficulty(level) {
  return phrases.filter(
    phrase => phrase.difficulty === Number(level)
  );
}

// GET INDIVIDUAL PHRASE

export function getPhraseById(id) {
  return phrases.find(
    phrase => phrase.id === id
  ) || null;
}

// SORT PHRASES

export function sortPhrases(list, mode = "essential") {
  const result = [...list];

  switch (mode) {
    case "alphabetical":
      return result.sort((a, b) =>
        a.english.localeCompare(b.english)
      );

    case "difficulty":
      return result.sort(
        (a, b) => a.difficulty - b.difficulty
      );

    case "essential":
      return result.sort(
        (a, b) =>
          Number(b.essential) - Number(a.essential)
      );

    default:
      return result;
  }
}

// FAVORITES

export function togglePhraseFavorite(id) {
  const favorites = getFavorites();

  const index = favorites.indexOf(id);

  if (index >= 0) {
    favorites.splice(index, 1);
  } else {
    favorites.push(id);
  }

  saveFavorites(favorites);

  return favorites.includes(id);
}

export function isPhraseFavorite(id) {
  return getFavorites().includes(id);
}

export function getFavoritePhrases() {
  const favorites = getFavorites();

  return phrases.filter(
    phrase => favorites.includes(phrase.id)
  );
}

// PRONUNCIATION

export function pronouncePhrase(id, slow = false) {
  const phrase = getPhraseById(id);

  if (!phrase) return false;

  if (!hasThaiVoice()) {
    return false;
  }

  return speakThai(phrase.thai, { slow });
}

// CATEGORIES

export function getPhraseCategories() {
  return [
    ...new Set(
      phrases.map(phrase => phrase.category)
    )
  ].sort();
}

// STATISTICS

export function getPhraseStats() {
  return {
    total: phrases.length,
    essential: getEssentialPhrases().length,
    favorites: getFavoritePhrases().length,
    categories: getPhraseCategories().length
  };
}
