export function initRevealAnimations() {

  document
    .querySelectorAll(".reveal")
    .forEach(el => {
      el.classList.add("visible");
    });

}
