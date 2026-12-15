"use strict";

// ==========================================
// BAMBI IN THAILAND
// THAI LANGUAGE ACADEMY
// MAIN MODULE EXPORTS
// ==========================================

// VOICE
export {
  initializeVoice,
  getThaiVoices,
  hasThaiVoice,
  selectThaiVoice,
  speakThai,
  speakEnglish,
  stopSpeaking,
  getVoiceStatus
} from "./voice.js";

// PHRASES
export {
  loadPhrases,
  getAllPhrases,
  searchPhrases,
  getPhrasesByCategory,
  getEssentialPhrases,
  getPhrasesByDifficulty,
  getPhraseById,
  sortPhrases,
  togglePhraseFavorite,
  isPhraseFavorite,
  getFavoritePhrases,
  pronouncePhrase,
  getPhraseCategories,
  getPhraseStats
} from "./phrases.js";

// DICTIONARY
export {
  loadDictionary,
  getAllWords,
  searchDictionary,
  getWordById,
  getEssentialWords,
  getWordsByCategory,
  getWordsByType,
  pronounceWord,
  getRandomWord,
  getWordOfTheDay,
  getDictionaryStats
} from "./dictionary.js";

// ALPHABET
export {
  loadAlphabet,
  getAlphabet,
  getConsonants,
  getVowels,
  getTones,
  getToneMarks,
  getThaiNumbers,
  getThaiSymbols,
  getConsonantsByClass,
  getVowelsByGroup,
  searchAlphabet,
  getCharacterById,
  pronounceCharacter,
  getAlphabetStats
} from "./alphabet.js";

// TRANSLATOR
export {
  translateText,
  englishToThai,
  thaiToEnglish
} from "./translator.js";

// LESSONS
export {
  loadLessons,
  getLessons,
  getLesson,
  getLessonPhrases,
  getLessonObjectives,
  getLessonInstructions,
  getLessonsByLevel,
  getLessonsByCategory,
  searchLessons,
  practiceLessonPhrase,
  learnLessonPhrase,
  getLessonProgress,
  finishLesson,
  getNextLesson,
  getAcademyStats
} from "./lessons.js";

// PRACTICE
export {
  startPractice,
  getCurrentCard,
  nextCard,
  previousCard,
  speakCurrentCard,
  practiceCurrentCard,
  learnCurrentCard,
  getPracticeStatus
} from "./practice.js";

// PROGRESS
export {
  markLearned,
  unmarkLearned,
  isLearned,
  recordPractice,
  completeLesson,
  getLearningProgress,
  getLearnedCount,
  getCompletedLessonCount
} from "./progress.js";

// ==========================================
// INITIALIZE LANGUAGE DATA
// ==========================================

import { initializeVoice } from "./voice.js";
import { loadPhrases } from "./phrases.js";
import { loadDictionary } from "./dictionary.js";
import { loadAlphabet } from "./alphabet.js";
import { loadLessons } from "./lessons.js";

export async function initializeLanguageAcademy() {
  initializeVoice();

  const results = await Promise.allSettled([
    loadPhrases(),
    loadDictionary(),
    loadAlphabet(),
    loadLessons()
  ]);

  const names = [
    "phrases",
    "dictionary",
    "alphabet",
    "lessons"
  ];

  const status = {};

  results.forEach((result, index) => {
    const name = names[index];

    status[name] = result.status === "fulfilled";

    if (result.status === "rejected") {
      console.error(
        `Failed to load ${name}:`,
        result.reason
      );
    }
  });

  return {
    ready: Object.values(status).every(Boolean),
    ...status
  };
}
