import { TRIP } from "../data/trip.js";

export function updateTripProgress() {

  const status =
    document.querySelector("#tripStatus");

  const dayLabel =
    document.querySelector("#tripDay");

  const fill =
    document.querySelector("#progressFill");

  if (!status || !dayLabel || !fill)
    return;

  const now = Date.now();

  const start =
    TRIP.start.getTime();

  const end =
    TRIP.end.getTime();

  if (now < start) {

    fill.style.width = "0%";

    status.textContent =
      "Your adventure awaits 🌺";

    return;

  }

  const day =
    Math.min(
      19,
      Math.floor(
        (now - start) / 86400000
      ) + 1
    );

  const percent =
    (day / 19) * 100;

  fill.style.width =
    percent + "%";

  dayLabel.textContent =
    Math.round(percent) + "%";

}
