// BAMBI IN THAILAND
// LANGUAGE LEARNING PROGRESS

const STORAGE_KEY = "bambi-language-progress";

function loadProgress() {
  try {
    return JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    ) || {
      learned: [],
      practiced: {},
      completedLessons: []
    };
  } catch {
    return {
      learned: [],
      practiced: {},
      completedLessons: []
    };
  }
}

function saveProgress(data) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(data)
  );
}

export function markLearned(id) {
  const data = loadProgress();

  if (!data.learned.includes(id)) {
    data.learned.push(id);
  }

  saveProgress(data);

  return true;
}

export function unmarkLearned(id) {
  const data = loadProgress();

  data.learned = data.learned.filter(
    item => item !== id
  );

  saveProgress(data);
}

export function isLearned(id) {
  return loadProgress().learned.includes(id);
}

export function recordPractice(id) {
  const data = loadProgress();

  data.practiced[id] =
    (data.practiced[id] || 0) + 1;

  saveProgress(data);

  return data.practiced[id];
}

export function completeLesson(id) {
  const data = loadProgress();

  if (!data.completedLessons.includes(id)) {
    data.completedLessons.push(id);
  }

  saveProgress(data);
}

export function getLearningProgress() {
  return loadProgress();
}

export function getLearnedCount() {
  return loadProgress().learned.length;
}

export function getCompletedLessonCount() {
  return loadProgress().completedLessons.length;
}
