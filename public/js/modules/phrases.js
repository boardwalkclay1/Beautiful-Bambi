import {
  phrases
} from "../data/phrases.js";

export function renderPhrases() {

  const container =
    document.querySelector("#phraseList");

  container.replaceChildren();

  phrases.forEach(phrase => {

    const card =
      document.createElement("div");

    card.className =
      "phrase-card";

    card.innerHTML = `
      <strong>${phrase.english}</strong>
      <span>${phrase.thai}</span>
      <small>${phrase.pronunciation}</small>
    `;

    container.append(card);

  });

}
