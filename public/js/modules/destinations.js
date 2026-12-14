import {
  destinations
} from "../data/destinations.js";

import { settings } from "./settings.js";
import { openMap } from "./maps.js";
import {
  writeStorage
} from "./storage.js";

export function renderPlaces() {

  const city = settings.city;

  const container =
    document.querySelector("#places");

  container.replaceChildren();

  (destinations[city] || [])
    .forEach(place => {

      const button =
        document.createElement("button");

      button.className =
        "place-card";

      button.innerHTML = `
        <div>
          <strong>${place.icon} ${place.name}</strong>
          <small>${place.category}</small>
        </div>
        <span>↗</span>
      `;

      button.addEventListener(
        "click",
        () =>
          openMap(
            place.name + ", Thailand"
          )
      );

      container.append(button);

    });

}

export function switchDestination(city) {

  settings.city = city;

  writeStorage(
    "bambi-settings",
    settings
  );

  renderPlaces();

}
