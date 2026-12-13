(() => {
  const scriptUrl = document.currentScript?.src;

  if (!scriptUrl) {
    return;
  }

  const parameters = new URL(scriptUrl).searchParams;
  const storageKey = parameters.get("storageKey");
  const mobileMediaQuery = parameters.get("mobileMediaQuery");

  if (!storageKey || !mobileMediaQuery) {
    return;
  }

  let isOpen = false;

  try {
    isOpen =
      !window.matchMedia(mobileMediaQuery).matches &&
      window.localStorage.getItem(storageKey) !== "closed";
  } catch {
    isOpen = false;
  }

  document.documentElement.dataset.tocOpen = isOpen ? "true" : "false";
})();
