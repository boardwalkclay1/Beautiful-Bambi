let toastTimer;

export function toast(message) {

  const element =
    document.querySelector("#toast");

  if (!element) return;

  element.textContent = message;

  element.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    element.classList.remove("show");
  }, 4000);

}
