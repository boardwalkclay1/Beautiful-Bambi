"use strict";

// ==========================================
// BAMBI IN THAILAND
// TRAVEL JOURNAL CONTROLLER
// ==========================================

const $ = id => document.getElementById(id);

const STORAGE_KEY = "bambi-travel-journal";

const TOTAL_DAYS = 19;

const TRIP_START = new Date(
  "2026-12-13T00:00:00+07:00"
);

let entries = {};

// ==========================================
// STATUS
// ==========================================

function showStatus(message) {
  $("journalStatus").textContent = message;
}

// ==========================================
// LOAD JOURNAL
// ==========================================

function loadJournal() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    );

    if (
      saved &&
      typeof saved === "object" &&
      !Array.isArray(saved)
    ) {
      entries = saved;
    }
  } catch (error) {
    console.error("Journal loading error:", error);
    entries = {};
  }
}

// ==========================================
// SAVE JOURNAL DATA
// ==========================================

function persistJournal() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(entries)
    );

    return true;
  } catch (error) {
    console.error("Journal saving error:", error);
    return false;
  }
}

// ==========================================
// DATE HELPERS
// ==========================================

function getTripDate(day) {
  const date = new Date(
    TRIP_START.getTime() +
    (day - 1) * 86400000
  );

  return new Intl.DateTimeFormat(
    "en-US",
    {
      timeZone: "Asia/Bangkok",
      month: "short",
      day: "numeric",
      year: "numeric"
    }
  ).format(date);
}

// ==========================================
// POPULATE DAYS
// ==========================================

function populateDays() {
  const select = $("journalDay");

  select.replaceChildren();

  for (let day = 1; day <= TOTAL_DAYS; day++) {
    const option = document.createElement("option");

    option.value = String(day);

    option.textContent =
      `Day ${day} • ${getTripDate(day)}`;

    select.append(option);
  }
}

// ==========================================
// LOAD SELECTED DAY
// ==========================================

function loadSelectedDay() {
  const day = $("journalDay").value;

  const entry = entries[day];

  $("journalTitle").value = entry?.title || "";
  $("journalEntry").value = entry?.text || "";

  showStatus(
    entry
      ? "Your saved memory is ready."
      : "A new day, a new memory. 🌺"
  );
}

// ==========================================
// SAVE MEMORY
// ==========================================

function saveMemory() {
  const day = $("journalDay").value;

  const title = $("journalTitle").value.trim();
  const text = $("journalEntry").value.trim();

  if (!day) {
    showStatus("Choose an adventure day.");
    return;
  }

  if (!title && !text) {
    showStatus("Write something before saving.");
    return;
  }

  entries[day] = {
    day: Number(day),
    date: getTripDate(Number(day)),
    title: title || `Day ${day}`,
    text,
    updatedAt: new Date().toISOString()
  };

  if (!persistJournal()) {
    showStatus("Unable to save on this device.");
    return;
  }

  showStatus("Memory saved! ♡");

  renderMemories();
  updateProgress();
}

// ==========================================
// DELETE MEMORY
// ==========================================

function deleteMemory() {
  const day = $("journalDay").value;

  if (!entries[day]) {
    showStatus("No saved memory for this day.");
    return;
  }

  const confirmed = window.confirm(
    "Delete this day's memory?"
  );

  if (!confirmed) return;

  const previous = entries[day];

  delete entries[day];

  if (!persistJournal()) {
    entries[day] = previous;
    showStatus("Unable to delete memory.");
    return;
  }

  $("journalTitle").value = "";
  $("journalEntry").value = "";

  showStatus("Memory deleted.");

  renderMemories();
  updateProgress();
}

// ==========================================
// UPDATE PROGRESS
// ==========================================

function updateProgress() {
  const savedDays = Object.keys(entries).filter(
    day => {
      const entry = entries[day];

      return (
        Number(day) >= 1 &&
        Number(day) <= TOTAL_DAYS &&
        entry &&
        (entry.title || entry.text)
      );
    }
  ).length;

  const percentage =
    (savedDays / TOTAL_DAYS) * 100;

  $("journalProgressText").textContent =
    `${savedDays} of ${TOTAL_DAYS} days remembered`;

  $("journalProgressFill").style.width =
    `${percentage}%`;
}

// ==========================================
// CREATE MEMORY CARD
// ==========================================

function createMemoryCard(entry) {
  const card = document.createElement("article");
  card.className = "memory-card";

  const title = document.createElement("h3");
  title.textContent =
    `Day ${entry.day}: ${entry.title}`;

  const date = document.createElement("small");
  date.textContent = entry.date || "";

  const text = document.createElement("p");
  text.textContent = entry.text || "";

  const edit = document.createElement("button");
  edit.type = "button";
  edit.className = "btn btn-secondary";
  edit.textContent = "Edit Memory";

  edit.addEventListener("click", () => {
    $("journalDay").value = String(entry.day);

    loadSelectedDay();

    $("journalTitle").scrollIntoView({
      behavior: "smooth",
      block: "center"
    });

    $("journalTitle").focus();
  });

  card.append(title, date, text, edit);

  return card;
}

// ==========================================
// RENDER SAVED MEMORIES
// ==========================================

function renderMemories() {
  const container = $("journalMemories");

  container.replaceChildren();

  const saved = Object.values(entries)
    .filter(entry =>
      entry &&
      Number(entry.day) >= 1 &&
      Number(entry.day) <= TOTAL_DAYS
    )
    .sort((a, b) => a.day - b.day);

  if (!saved.length) {
    const message = document.createElement("p");

    message.textContent =
      "Your memories will appear here. 🌺";

    container.append(message);
    return;
  }

  saved.forEach(entry => {
    container.append(createMemoryCard(entry));
  });
}

// ==========================================
// EXPORT JOURNAL
// ==========================================

function exportJournal() {
  const saved = Object.values(entries)
    .filter(Boolean)
    .sort((a, b) => a.day - b.day);

  if (!saved.length) {
    showStatus("No memories to export yet.");
    return;
  }

  const lines = [
    "BAMBI IN THAILAND 🌺",
    "19 LITTLE MEMORIES",
    "",
    "December 13–31, 2026",
    "",
    "================================",
    ""
  ];

  saved.forEach(entry => {
    lines.push(
      `DAY ${entry.day}`,
      entry.date || "",
      entry.title || "",
      "",
      entry.text || "",
      "",
      "--------------------------------",
      ""
    );
  });

  const blob = new Blob(
    [lines.join("\n")],
    {
      type: "text/plain;charset=utf-8"
    }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = "Bambi-Thailand-Journal.txt";

  document.body.append(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);

  showStatus("Journal exported successfully.");
}

// ==========================================
// SELECT CURRENT TRIP DAY
// ==========================================

function selectCurrentDay() {
  const today = new Intl.DateTimeFormat(
    "en-CA",
    {
      timeZone: "Asia/Bangkok",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }
  ).format(new Date());

  const [year, month, day] = today
    .split("-")
    .map(Number);

  const todayUTC = Date.UTC(
    year,
    month - 1,
    day
  );

  const startUTC = Date.UTC(
    2026,
    11,
    13
  );

  const tripDay = Math.floor(
    (todayUTC - startUTC) / 86400000
  ) + 1;

  $("journalDay").value = String(
    Math.max(
      1,
      Math.min(TOTAL_DAYS, tripDay)
    )
  );
}

// ==========================================
// INITIALIZE JOURNAL
// ==========================================

function initializeJournal() {
  loadJournal();

  populateDays();

  selectCurrentDay();

  loadSelectedDay();

  renderMemories();

  updateProgress();

  $("journalDay").addEventListener(
    "change",
    loadSelectedDay
  );

  $("saveJournal").addEventListener(
    "click",
    saveMemory
  );

  $("deleteJournal").addEventListener(
    "click",
    deleteMemory
  );

  $("exportJournal").addEventListener(
    "click",
    exportJournal
  );

  console.log("Bambi travel journal initialized.");
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeJournal,
    { once: true }
  );
} else {
  initializeJournal();
}
