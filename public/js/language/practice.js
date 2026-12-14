// BAMBI IN THAILAND
// LANGUAGE PRACTICE ENGINE

import {
  getAllPhrases
} from "./phrases.js";

import {
  getAllWords
} from "./dictionary.js";

import {
  speakThai
} from "./voice.js";

import {
  recordPractice,
  markLearned
} from "./progress.js";

let session = [];

let currentIndex = 0;

// SHUFFLE

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(
      Math.random() * (i + 1)
    );

    [result[i], result[j]] = [
      result[j],
      result[i]
    ];
  }

  return result;
}

// START PRACTICE SESSION

export function startPractice(type = "phrases", count = 10) {
  const source =
    type === "dictionary"
      ? getAllWords()
      : getAllPhrases();

  session = shuffle(source).slice(
    0,
    Math.max(1, count)
  );

  currentIndex = 0;

  return getCurrentCard();
}

// CURRENT FLASHCARD

export function getCurrentCard() {
  return session[currentIndex] || null;
}

// NEXT FLASHCARD

export function nextCard() {
  if (!session.length) return null;

  currentIndex =
    (currentIndex + 1) % session.length;

  return getCurrentCard();
}

// PREVIOUS FLASHCARD

export function previousCard() {
  if (!session.length) return null;

  currentIndex =
    (currentIndex - 1 + session.length) %
    session.length;

  return getCurrentCard();
}

// PRONOUNCE CURRENT CARD

export function speakCurrentCard(slow = false) {
  const card = getCurrentCard();

  if (!card) return false;

  return speakThai(card.thai, { slow });
}

// RECORD PRACTICE

export function practiceCurrentCard() {
  const card = getCurrentCard();

  if (!card) return 0;

  return recordPractice(card.id);
}

// MARK AS LEARNED

export function learnCurrentCard() {
  const card = getCurrentCard();

  if (!card) return false;

  return markLearned(card.id);
}

// SESSION STATUS

export function getPracticeStatus() {
  return {
    current: session.length
      ? currentIndex + 1
      : 0,

    total: session.length,

    completed: !session.length
  };
}
