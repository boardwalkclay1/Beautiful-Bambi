"use strict";

import {
  readStorage,
  writeStorage
} from "./storage.js";

import {
  toast
} from "./toast.js";

const JOURNAL_KEY = "bambi-journal-v2";

let journal = readStorage(
  JOURNAL_KEY,
  {}
);

export function initJournal() {

  const daySelect =
    document.querySelector("#day");

  const saveButton =
    document.querySelector("#saveEntry");

  const exportButton =
    document.querySelector("#exportJournal");

  if (!daySelect) return;

  buildDaySelector(daySelect);

  loadEntry();

  daySelect.addEventListener(
    "change",
    loadEntry
  );

  saveButton?.addEventListener(
    "click",
    saveEntry
  );

  exportButton?.addEventListener(
    "click",
    exportJournal
  );

  setupPhotoUpload();

}

function buildDaySelector(daySelect) {

  daySelect.innerHTML = "";

  for (let day = 1; day <= 19; day++) {

    const option =
      document.createElement("option");

    option.value = day;

    option.textContent =
      `Day ${day}`;

    daySelect.append(option);

  }

}

function setupPhotoUpload() {

  const fileInput =
    document.querySelector("#journalPhotos");

  if (!fileInput) return;

  fileInput.addEventListener(
    "change",
    handlePhotoSelection
  );

}

function handlePhotoSelection(event) {

  const files =
    [...event.target.files];

  const preview =
    document.querySelector(
      "#journalPhotoPreview"
    );

  if (!preview) return;

  preview.innerHTML = "";

  files.forEach(file => {

    const reader =
      new FileReader();

    reader.onload = e => {

      const image =
        document.createElement("img");

      image.src =
        e.target.result;

      image.className =
        "journal-preview-image";

      preview.append(image);

    };

    reader.readAsDataURL(file);

  });

}

function loadEntry() {

  const day =
    document.querySelector("#day")
      .value;

  const data =
    journal[day] || {};

  const message =
    document.querySelector("#entry");

  const includeLocation =
    document.querySelector(
      "#includeLocation"
    );

  const includeTime =
    document.querySelector(
      "#includeTime"
    );

  if (message)
    message.value =
      data.message || "";

  if (includeLocation)
    includeLocation.checked =
      data.includeLocation || false;

  if (includeTime)
    includeTime.checked =
      data.includeTime || false;

  renderSavedPhotos(
    data.photos || []
  );

}

async function saveEntry() {

  const day =
    document.querySelector("#day")
      .value;

  const message =
    document.querySelector("#entry")
      .value
      .trim();

  const includeLocation =
    document.querySelector(
      "#includeLocation"
    )?.checked;

  const includeTime =
    document.querySelector(
      "#includeTime"
    )?.checked;

  const fileInput =
    document.querySelector(
      "#journalPhotos"
    );

  let latitude = null;
  let longitude = null;

  if (includeLocation) {

    try {

      const position =
        await getCurrentLocation();

      latitude =
        position.coords.latitude;

      longitude =
        position.coords.longitude;

    } catch {

      toast(
        "Location unavailable."
      );

    }

  }

  const photos =
    await filesToBase64(
      [...fileInput.files]
    );

  journal[day] = {

    day,

    message,

    photos,

    includeLocation,

    includeTime,

    latitude,

    longitude,

    timestamp:
      includeTime
        ? new Date().toISOString()
        : null

  };

  writeStorage(
    JOURNAL_KEY,
    journal
  );

  document.querySelector(
    "#journalStatus"
  ).textContent =
    "Memory saved ♡";

  toast(
    "Beautiful memory saved."
  );

}

function renderSavedPhotos(
  photos = []
) {

  const gallery =
    document.querySelector(
      "#savedJournalPhotos"
    );

  if (!gallery) return;

  gallery.innerHTML = "";

  photos.forEach(photo => {

    const image =
      document.createElement("img");

    image.src = photo;

    image.className =
      "journal-gallery-image";

    gallery.append(image);

  });

}

function filesToBase64(files) {

  return Promise.all(

    files.map(file => {

      return new Promise(resolve => {

        const reader =
          new FileReader();

        reader.onload =
          e => resolve(
            e.target.result
          );

        reader.readAsDataURL(
          file
        );

      });

    })

  );

}

function getCurrentLocation() {

  return new Promise(
    (resolve, reject) => {

      if (
        !navigator.geolocation
      ) {

        reject();

        return;

      }

      navigator.geolocation
        .getCurrentPosition(
          resolve,
          reject,
          {
            enableHighAccuracy: true
          }
        );

    }
  );

}

export function exportJournal() {

  const exportData = [];

  Object.values(journal)
    .forEach(entry => {

      exportData.push(
`DAY ${entry.day}

MESSAGE:
${entry.message}

TIME:
${entry.timestamp || "Not saved"}

LOCATION:
${
  entry.latitude
    ? `${entry.latitude}, ${entry.longitude}`
    : "Not saved"
}

PHOTOS:
${entry.photos?.length || 0}

--------------------------------
`
      );

    });

  const blob =
    new Blob(
      [exportData.join("\n")],
      {
        type:
          "text/plain;charset=utf-8"
      }
    );

  const url =
    URL.createObjectURL(blob);

  const link =
    document.createElement("a");

  link.href = url;

  link.download =
    "bambi-thailand-memories.txt";

  link.click();

  setTimeout(() => {

    URL.revokeObjectURL(url);

  }, 1000);

}
