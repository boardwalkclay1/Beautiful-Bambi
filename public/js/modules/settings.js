import {
  readStorage,
  writeStorage
} from "./storage.js";

import {
  renderPlaces
} from "./destinations.js";

import {
  toast
} from "./toast.js";

export const defaultSettings = {

  city: "Krabi",
  maps: "google",
  hotel: "",
  contact: ""

};

export let settings = {

  ...defaultSettings,
  ...readStorage(
    "bambi-settings",
    {}
  )

};

export function saveSettings() {

  const contact =
    document.querySelector("#contact").value.trim();

  settings = {

    city:
      document.querySelector("#city").value,

    maps:
      document.querySelector("#maps").value,

    hotel:
      document.querySelector("#hotel")
        .value
        .trim(),

    contact

  };

  writeStorage(
    "bambi-settings",
    settings
  );

  renderPlaces();

  document.querySelector(
    "#saveStatus"
  ).textContent =
    "Your details are saved on this device ♡";

  toast("Your travel details are saved!");

}
