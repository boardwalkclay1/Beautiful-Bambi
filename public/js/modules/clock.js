"use strict";

import { TRIP } from "../data/trip.js";

const TIMEZONES = {

  Thailand: {
    zone: "Asia/Bangkok",
    label: "🇹🇭 Thailand"
  },

  Atlanta: {
    zone: "America/New_York",
    label: "🇺🇸 Atlanta"
  },

  Michigan: {
    zone: "America/Detroit",
    label: "🇺🇸 Michigan"
  },

  California: {
    zone: "America/Los_Angeles",
    label: "🇺🇸 California"
  },

  Hawaii: {
    zone: "Pacific/Honolulu",
    label: "🌺 Hawaii"
  },

  Singapore: {
    zone: "Asia/Singapore",
    label: "🇸🇬 Singapore"
  },

  Malaysia: {
    zone: "Asia/Kuala_Lumpur",
    label: "🇲🇾 Malaysia"
  },

  Vietnam: {
    zone: "Asia/Ho_Chi_Minh",
    label: "🇻🇳 Vietnam"
  },

  Japan: {
    zone: "Asia/Tokyo",
    label: "🇯🇵 Japan"
  }

};

let selectedZone =
  localStorage.getItem(
    "bambi-clock-zone"
  ) || "Thailand";

export function initClock() {

  buildTimezoneSelector();

  updateClock();

  setInterval(
    updateClock,
    1000
  );

}

function buildTimezoneSelector() {

  const select =
    document.querySelector(
      "#timezoneSelect"
    );

  if (!select) return;

  select.innerHTML = "";

  Object.keys(TIMEZONES)
    .forEach(name => {

      const option =
        document.createElement(
          "option"
        );

      option.value = name;
      option.textContent = name;

      if (
        name === selectedZone
      ) {
        option.selected = true;
      }

      select.append(option);

    });

  select.addEventListener(
    "change",
    event => {

      selectedZone =
        event.target.value;

      localStorage.setItem(
        "bambi-clock-zone",
        selectedZone
      );

      updateClock();

    }
  );

}

function formatTime(zone) {

  return new Intl.DateTimeFormat(
    "en-US",
    {
      timeZone: zone,
      weekday: "short",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: true
    }
  ).format(
    new Date()
  );

}

export function updateClock() {

  const primaryClock =
    document.querySelector("#clock");

  const usClock =
    document.querySelector(
      "#usClock"
    );

  const nearbyZones =
    document.querySelector(
      "#nearbyTimezones"
    );

  const zoneData =
    TIMEZONES[selectedZone];

  if (!zoneData) return;

  const localTime =
    formatTime(
      zoneData.zone
    );

  if (primaryClock) {

    primaryClock.textContent =
      `${zoneData.label} · ${localTime}`;

  }

  const atlantaTime =
    formatTime(
      "America/New_York"
    );

  if (usClock) {

    usClock.textContent =
      `🏡 Home Time · ${atlantaTime}`;

  }

  if (nearbyZones) {

    nearbyZones.innerHTML = "";

    getNearbyZones(selectedZone)
      .forEach(zone => {

        const card =
          document.createElement(
            "div"
          );

        card.className =
          "timezone-card";

        card.innerHTML = `
          <strong>
            ${zone.label}
          </strong>

          <span>
            ${formatTime(zone.zone)}
          </span>
        `;

        nearbyZones.append(
          card
        );

      });

  }

}

function getNearbyZones(zone) {

  switch (zone) {

    case "Thailand":

      return [
        TIMEZONES.Singapore,
        TIMEZONES.Malaysia,
        TIMEZONES.Vietnam,
        TIMEZONES.Japan
      ];

    case "Japan":

      return [
        TIMEZONES.Thailand,
        TIMEZONES.Singapore,
        TIMEZONES.Malaysia
      ];

    case "Singapore":

      return [
        TIMEZONES.Thailand,
        TIMEZONES.Malaysia,
        TIMEZONES.Vietnam
      ];

    case "Atlanta":

      return [
        TIMEZONES.Michigan,
        TIMEZONES.California,
        TIMEZONES.Hawaii
      ];

    default:

      return [
        TIMEZONES.Thailand,
        TIMEZONES.Atlanta,
        TIMEZONES.Japan
      ];

  }

}
