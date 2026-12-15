"use strict";

// ==========================================
// BAMBI IN THAILAND
// EXPLORE KRABI & KOH LANTA
// ==========================================

const $ = id => document.getElementById(id);

// ==========================================
// PLACE CATEGORIES
// ==========================================

const categories = [
  {
    id: "spas",
    icon: "💆",
    title: "Spas & Massage",
    description: "Relaxing spas and massage treatments.",
    query: "spa massage"
  },
  {
    id: "nails",
    icon: "💅",
    title: "Nail Salons",
    description: "Manicures, pedicures, and beauty salons.",
    query: "nail salon manicure pedicure"
  },
  {
    id: "restaurants",
    icon: "🍜",
    title: "Restaurants",
    description: "Thai food, seafood, and local restaurants.",
    query: "restaurants"
  },
  {
    id: "cafes",
    icon: "☕",
    title: "Cafés",
    description: "Coffee shops and relaxing cafés.",
    query: "cafes coffee shops"
  },
  {
    id: "beaches",
    icon: "🏖️",
    title: "Beaches",
    description: "Beautiful beaches and coastal scenery.",
    query: "beaches"
  },
  {
    id: "sightseeing",
    icon: "📸",
    title: "Sightseeing",
    description: "Attractions, landmarks, and viewpoints.",
    query: "tourist attractions sightseeing"
  },
  {
    id: "shopping",
    icon: "🛍️",
    title: "Shopping & Markets",
    description: "Markets, souvenirs, and shopping.",
    query: "shopping markets"
  },
  {
    id: "transport",
    icon: "🚕",
    title: "Transportation",
    description: "Taxis, transfers, and local transportation.",
    query: "taxi transportation"
  }
];

// ==========================================
// GOOGLE MAPS URL
// ==========================================

function createMapURL(query, destination) {
  const url = new URL(
    "https://www.google.com/maps/search/"
  );

  url.searchParams.set("api", "1");

  url.searchParams.set(
    "query",
    `${query} in ${destination}, Thailand`
  );

  return url.toString();
}

// ==========================================
// CREATE CATEGORY CARD
// ==========================================

function createCategoryCard(category, destination) {
  const card = document.createElement("article");
  card.className = "explore-card";

  const title = document.createElement("h3");
  title.textContent =
    `${category.icon} ${category.title}`;

  const description = document.createElement("p");
  description.textContent = category.description;

  const maps = document.createElement("a");
  maps.className = "btn btn-primary";
  maps.textContent = "Find Places ↗";

  maps.href = createMapURL(
    category.query,
    destination
  );

  maps.target = "_blank";
  maps.rel = "noopener noreferrer";

  card.append(title, description, maps);

  return card;
}

// ==========================================
// CUSTOM SEARCH
// ==========================================

function createCustomSearch(query, destination) {
  const card = document.createElement("article");
  card.className = "explore-card";

  const title = document.createElement("h3");
  title.textContent = `🔎 Search: ${query}`;

  const description = document.createElement("p");
  description.textContent =
    `Find matching places in ${destination}.`;

  const link = document.createElement("a");
  link.className = "btn btn-primary";
  link.textContent = "Search Google Maps ↗";

  link.href = createMapURL(query, destination);
  link.target = "_blank";
  link.rel = "noopener noreferrer";

  card.append(title, description, link);

  return card;
}

// ==========================================
// RENDER PLACES
// ==========================================

function renderExplore() {
  const destination =
    $("exploreDestination").value;

  const category =
    $("exploreCategory").value;

  const query =
    $("exploreSearch").value.trim();

  const container = $("exploreContent");
  container.replaceChildren();

  let filtered = categories.filter(item => {
    const categoryMatches =
      !category || item.id === category;

    const queryMatches =
      !query ||
      [
        item.title,
        item.description,
        item.query
      ].join(" ")
        .toLowerCase()
        .includes(query.toLowerCase());

    return categoryMatches && queryMatches;
  });

  filtered.forEach(item => {
    container.append(
      createCategoryCard(item, destination)
    );
  });

  if (query) {
    container.prepend(
      createCustomSearch(query, destination)
    );
  }

  $("exploreStatus").textContent =
    `Showing places and activities for ${destination}.`;
}

// ==========================================
// EVENTS
// ==========================================

$("exploreDestination").addEventListener(
  "change",
  renderExplore
);

$("exploreCategory").addEventListener(
  "change",
  renderExplore
);

$("exploreSearch").addEventListener(
  "input",
  renderExplore
);

// ==========================================
// START
// ==========================================

renderExplore();
