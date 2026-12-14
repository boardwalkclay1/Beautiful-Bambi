// BAMBI IN THAILAND
// THAI ALPHABET ENGINE

import { speakThai } from "./voice.js";

const ALPHABET_PATH = "/data/thai/alphabet.json";

let alphabet = null;

// LOAD ALPHABET

export async function loadAlphabet() {
  if (alphabet) return alphabet;

  const response = await fetch(ALPHABET_PATH);

  if (!response.ok) {
    throw new Error("Alphabet could not be loaded.");
  }

  alphabet = await response.json();

  return alphabet;
}

// GET COMPLETE ALPHABET

export function getAlphabet() {
  return alphabet;
}

// CONSONANTS

export function getConsonants() {
  return alphabet?.consonants || [];
}

// VOWELS

export function getVowels() {
  return alphabet?.vowels || [];
}

// TONES

export function getTones() {
  return alphabet?.tones || [];
}

// TONE MARKS

export function getToneMarks() {
  return alphabet?.toneMarks || [];
}

// NUMBERS

export function getThaiNumbers() {
  return alphabet?.numbers || [];
}

// SYMBOLS

export function getThaiSymbols() {
  return alphabet?.symbols || [];
}

// FILTER CONSONANTS BY CLASS

export function getConsonantsByClass(className) {
  return getConsonants().filter(
    letter => letter.class === className
  );
}

// FILTER VOWELS

export function getVowelsByGroup(group) {
  return getVowels().filter(
    vowel => vowel.group === group
  );
}

// SEARCH ALPHABET

export function searchAlphabet(query) {
  if (!alphabet) return [];

  const search = query.toLowerCase().trim();

  const collections = [
    ...getConsonants(),
    ...getVowels(),
    ...getTones(),
    ...getToneMarks(),
    ...getThaiNumbers(),
    ...getThaiSymbols()
  ];

  if (!search) return collections;

  return collections.filter(item => {
    const fields = [
      item.thai,
      item.name,
      item.english,
      item.pronunciation,
      item.class,
      item.group,
      item.initialSound,
      item.finalSound
    ];

    return fields.some(value =>
      String(value || "")
        .toLowerCase()
        .includes(search)
    );
  });
}

// FIND CHARACTER

export function getCharacterById(id) {
  const all = searchAlphabet("");

  return all.find(
    item => item.id === id
  ) || null;
}

// PRONOUNCE CHARACTER

export function pronounceCharacter(id, slow = false) {
  const character = getCharacterById(id);

  if (!character) return false;

  const text = character.name || character.thai;

  return speakThai(text, { slow });
}

// ALPHABET STATISTICS

export function getAlphabetStats() {
  return {
    consonants: getConsonants().length,
    vowels: getVowels().length,
    tones: getTones().length,
    toneMarks: getToneMarks().length,
    numbers: getThaiNumbers().length,
    symbols: getThaiSymbols().length
  };
}
