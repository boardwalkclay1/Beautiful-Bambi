"use strict";

// ==========================================
// BAMBI IN THAILAND
// THAI LESSONS PAGE
// ==========================================

import {
  loadLessons,
  getLessons,
  getLessonPhrases,
  getLessonProgress,
  practiceLessonPhrase,
  learnLessonPhrase,
  finishLesson
} from "../language/lessons.js";

const $ = id => document.getElementById(id);

let lessons = [];
let ready = false;

// ==========================================
// CREATE LESSON CARD
// ==========================================

function createLessonCard(lesson) {
  const card = document.createElement("article");
  card.className = "lesson-card";

  const title = document.createElement("h3");
  title.textContent =
    `${lesson.icon || "📚"} ${lesson.title}`;

  const description = document.createElement("p");
  description.textContent = lesson.description || "";

  const details = document.createElement("small");

  details.textContent = [
    lesson.level,
    lesson.durationMinutes
      ? `${lesson.durationMinutes} minutes`
      : ""
  ].filter(Boolean).join(" • ");

  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-primary";
  button.textContent = "Start Lesson";

  button.addEventListener("click", () => {
    openLesson(lesson);
  });

  card.append(title, description, details, button);

  return card;
}

// ==========================================
// CREATE LESSON PHRASE
// ==========================================

function createLessonPhrase(lesson, phrase, updateProgress) {
  const card = document.createElement("article");
  card.className = "lesson-phrase";

  const english = document.createElement("strong");
  english.textContent = phrase.english || "";

  const thai = document.createElement("div");
  thai.className = "thai";
  thai.lang = "th";
  thai.textContent = phrase.thai || "";

  const pronunciation = document.createElement("small");
  pronunciation.textContent =
    phrase.pronunciation || "";

  const buttons = document.createElement("div");
  buttons.className = "button-row";

  const practice = document.createElement("button");
  practice.type = "button";
  practice.className = "btn btn-secondary";
  practice.textContent = "🔊 Practice";

  practice.addEventListener("click", () => {
    try {
      practiceLessonPhrase(lesson.id, phrase.id);
      updateProgress();
    } catch (error) {
      console.error("Practice error:", error);
    }
  });

  const learned = document.createElement("button");
  learned.type = "button";
  learned.className = "btn btn-secondary";
  learned.textContent = "✓ Learned";

  learned.addEventListener("click", () => {
    try {
      learnLessonPhrase(lesson.id, phrase.id);
      learned.textContent = "✓ Saved";
      updateProgress();
    } catch (error) {
      console.error("Learning error:", error);
    }
  });

  buttons.append(practice, learned);

  card.append(
    english,
    thai,
    pronunciation,
    buttons
  );

  return card;
}

// ==========================================
// OPEN LESSON
// ==========================================

function openLesson(lesson) {
  const container = $("lessonView");

  container.hidden = false;
  container.replaceChildren();

  const title = document.createElement("h2");
  title.textContent = lesson.title;

  const description = document.createElement("p");
  description.textContent = lesson.description || "";

  container.append(title, description);

  if (Array.isArray(lesson.objectives)) {
    const list = document.createElement("ul");

    lesson.objectives.forEach(objective => {
      const item = document.createElement("li");
      item.textContent = objective;
      list.append(item);
    });

    container.append(list);
  }

  const progress = document.createElement("p");
  progress.setAttribute("role", "status");

  function updateProgress() {
    try {
      const data = getLessonProgress(lesson.id);

      if (data) {
        progress.textContent =
          `${data.learned || 0} of ${data.totalPhrases || 0} phrases learned`;
      }
    } catch (error) {
      console.error(error);
    }
  }

  let phrases = [];

  try {
    phrases = getLessonPhrases(lesson.id) || [];
  } catch (error) {
    console.error("Lesson phrases error:", error);
  }

  phrases.forEach(phrase => {
    container.append(
      createLessonPhrase(
        lesson,
        phrase,
        updateProgress
      )
    );
  });

  const complete = document.createElement("button");
  complete.type = "button";
  complete.className = "btn btn-primary";
  complete.textContent = "Complete Lesson";

  complete.addEventListener("click", () => {
    try {
      const completed = finishLesson(lesson.id);

      progress.textContent = completed
        ? "Lesson completed! 🌺"
        : "Keep practicing your phrases.";
    } catch (error) {
      console.error(error);
      progress.textContent =
        "Unable to complete lesson.";
    }
  });

  container.append(progress, complete);

  updateProgress();

  container.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

// ==========================================
// RENDER LESSONS
// ==========================================

function renderLessons() {
  if (!ready) return;

  const query = $("lessonSearch")
    .value.trim().toLowerCase();

  const level = $("lessonLevel").value;

  const filtered = lessons.filter(lesson => {
    const searchable = [
      lesson.title,
      lesson.description,
      lesson.category,
      lesson.level
    ].join(" ").toLowerCase();

    return (
      searchable.includes(query) &&
      (!level || lesson.level === level)
    );
  });

  const container = $("lessonsContent");
  container.replaceChildren();

  filtered.forEach(lesson => {
    container.append(createLessonCard(lesson));
  });

  $("lessonsStatus").textContent =
    `${filtered.length} lessons available`;
}

// ==========================================
// INITIALIZE
// ==========================================

async function initialize() {
  try {
    $("lessonsStatus").textContent =
      "Loading Thai lessons...";

    await loadLessons();

    lessons = getLessons() || [];
    ready = true;

    renderLessons();

  } catch (error) {
    console.error("Lessons error:", error);

    $("lessonsStatus").textContent =
      "Unable to load Thai lessons.";
  }
}

$("lessonSearch").addEventListener(
  "input",
  renderLessons
);

$("lessonLevel").addEventListener(
  "change",
  renderLessons
);

initialize();
