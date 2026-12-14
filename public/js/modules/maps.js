import { settings } from "./settings.js";

export function mapURL(
  query,
  mode = "search"
) {

  const encoded =
    encodeURIComponent(query);

  if (settings.maps === "apple") {

    return mode === "directions"
      ? `https://maps.apple.com/?daddr=${encoded}`
      : `https://maps.apple.com/?q=${encoded}`;

  }

  return mode === "directions"
    ? `https://www.google.com/maps/dir/?api=1&destination=${encoded}`
    : `https://www.google.com/maps/search/?api=1&query=${encoded}`;

}

export function openMap(
  query,
  mode = "search"
) {

  window.open(
    mapURL(query, mode),
    "_blank",
    "noopener,noreferrer"
  );

}
