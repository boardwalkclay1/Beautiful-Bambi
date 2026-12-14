// ==========================================
// BAMBI IN THAILAND
// THAI LANGUAGE ACADEMY
// LESSON ENGINE
// ==========================================

import {
  loadPhrases,
  getPhraseById
} from "./phrases.js";

import {
  completeLesson,
  getLearningProgress,
  recordPractice,
  markLearned
} from "./progress.js";

import {
  speakThai
} from "./voice.js";

// ==========================================
// CONFIGURATION
// ==========================================

const LESSONS_PATH = "/data/thai/lessons.json";

let lessons = [];

let loaded = false;

let loadingPromise = null;

// ==========================================
// LOAD LESSONS
// ==========================================

export async function loadLessons() {

  if (loaded) {
    return [...lessons];
  }

  if (loadingPromise) {
    return loadingPromise;
  }

  loadingPromise = (async () => {

    const response = await fetch(LESSONS_PATH);

    if (!response.ok) {
      throw new Error(
        "Unable to load Thai lessons."
      );
    }

    const data = await response.json();

    if (
      !data ||
      !Array.isArray(data.lessons)
    ) {
      throw new Error(
        "Invalid lesson JSON structure."
      );
    }

    await loadPhrases();

    lessons = data.lessons.map(lesson => ({
      ...lesson,
      phraseIds: [...lesson.phraseIds]
    }));

    loaded = true;

    return [...lessons];

  })();

  try {
    return await loadingPromise;
  } finally {
    loadingPromise = null;
  }

}

// ==========================================
// GET ALL LESSONS
// ==========================================

export function getLessons() {
  return [...lessons];
}

// ==========================================
// GET LESSON BY ID
// ==========================================

export function getLesson(id) {

  return lessons.find(
    lesson => lesson.id === id
  ) || null;

}

// ==========================================
// GET LESSON PHRASES
// ==========================================

export function getLessonPhrases(id) {

  const lesson = getLesson(id);

  if (!lesson) {
    return [];
  }

  return lesson.phraseIds
    .map(phraseId => getPhraseById(phraseId))
    .filter(Boolean);

}

// ==========================================
// GET LESSON OBJECTIVES
// ==========================================

export function getLessonObjectives(id) {

  const lesson = getLesson(id);

  if (!lesson) {
    return [];
  }

  return [...lesson.objectives];

}

// ==========================================
// GET LESSON INSTRUCTIONS
// ==========================================

export function getLessonInstructions(id) {

  const lesson = getLesson(id);

  if (!lesson) {
    return [];
  }

  return [...lesson.instructions];

}

// ==========================================
// GET LESSONS BY LEVEL
// ==========================================

export function getLessonsByLevel(level) {

  return lessons.filter(
    lesson => lesson.level === level
  );

}

// ==========================================
// GET LESSONS BY CATEGORY
// ==========================================

export function getLessonsByCategory(category) {

  return lessons.filter(
    lesson => lesson.category === category
  );

}

// ==========================================
// SEARCH LESSONS
// ==========================================

export function searchLessons(query) {

  const search = String(query || "")
    .trim()
    .toLowerCase();

  if (!search) {
    return getLessons();
  }

  return lessons.filter(lesson => {

    const searchable = [
      lesson.title,
      lesson.subtitle,
      lesson.description,
      lesson.category,
      lesson.level,
      ...(lesson.objectives || [])
    ];

    return searchable.some(value =>
      String(value || "")
        .toLowerCase()
        .includes(search)
    );

  });

}

// ==========================================
// PRACTICE A LESSON PHRASE
// ==========================================

export function practiceLessonPhrase(
  lessonId,
  phraseId,
  slow = false
) {

  const lesson = getLesson(lessonId);

  if (!lesson) {
    return false;
  }

  if (!lesson.phraseIds.includes(phraseId)) {
    return false;
  }

  const phrase = getPhraseById(phraseId);

  if (!phrase) {
    return false;
  }

  recordPractice(phraseId);

  return speakThai(
    phrase.thai,
    { slow }
  );

}

// ==========================================
// MARK PHRASE AS LEARNED
// ==========================================

export function learnLessonPhrase(
  lessonId,
  phraseId
) {

  const lesson = getLesson(lessonId);

  if (!lesson) {
    return false;
  }

  if (!lesson.phraseIds.includes(phraseId)) {
    return false;
  }

  markLearned(phraseId);

  return true;

}

// ==========================================
// LESSON PROGRESS
// ==========================================

export function getLessonProgress(id) {

  const lesson = getLesson(id);

  if (!lesson) {
    return null;
  }

  const progress = getLearningProgress();

  const phraseIds = lesson.phraseIds;

  const learnedCount = phraseIds.filter(
    phraseId =>
      progress.learned.includes(phraseId)
  ).length;

  const practicedCount = phraseIds.filter(
    phraseId =>
      (progress.practiced[phraseId] || 0) > 0
  ).length;

  const total = phraseIds.length;

  const percentage = total
    ? Math.round(
        (learnedCount / total) * 100
      )
    : 0;

  const requirements = lesson.completion || {};

  const readyToComplete =
    practicedCount >=
      (requirements.minimumPracticed || total) &&
    learnedCount >=
      (requirements.minimumLearned || total);

  const completed =
    progress.completedLessons.includes(id);

  return {
    lessonId: id,

    totalPhrases: total,

    practiced: practicedCount,

    learned: learnedCount,

    percentage,

    readyToComplete,

    completed
  };

}

// ==========================================
// COMPLETE LESSON
// ==========================================

export function finishLesson(id) {

  const lesson = getLesson(id);

  if (!lesson) {
    return false;
  }

  const progress = getLessonProgress(id);

  if (!progress) {
    return false;
  }

  if (!progress.readyToComplete) {
    return false;
  }

  completeLesson(id);

  return true;

}

// ==========================================
// NEXT LESSON
// ==========================================

export function getNextLesson(id) {

  const index = lessons.findIndex(
    lesson => lesson.id === id
  );

  if (
    index < 0 ||
    index >= lessons.length - 1
  ) {
    return null;
  }

  return lessons[index + 1];

}

// ==========================================
// ACADEMY STATISTICS
// ==========================================

export function getAcademyStats() {

  const progress = getLearningProgress();

  const completed = lessons.filter(
    lesson =>
      progress.completedLessons.includes(
        lesson.id
      )
  ).length;

  const total = lessons.length;

  return {
    totalLessons: total,

    completedLessons: completed,

    remainingLessons: total - completed,

    percentage: total
      ? Math.round((completed / total) * 100)
      : 0
  };

}
