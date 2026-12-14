import { TRIP } from "../data/trip.js";

export function updateClock() {

  const clock =
    document.querySelector("#clock");

  if (!clock) return;

  const formatter =
    new Intl.DateTimeFormat(
      "en-US",
      {
        timeZone: TRIP.timezone,
        hour: "numeric",
        minute: "2-digit",
        hour12: true
      }
    );

  clock.textContent =
    formatter.format(
      new Date()
    ) + " · Thailand";

}
