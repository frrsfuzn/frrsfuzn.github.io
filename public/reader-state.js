(() => {
  const scriptUrl = document.currentScript?.src;

  if (!scriptUrl) {
    return;
  }

  const storageKey = new URL(scriptUrl).searchParams.get("storageKey");

  if (!storageKey) {
    return;
  }

  let textSize = "medium";

  try {
    const storedSize = window.localStorage.getItem(storageKey);

    if (storedSize === "small" || storedSize === "medium" || storedSize === "large") {
      textSize = storedSize;
    }
  } catch {
    // Use the default when storage is unavailable.
  }

  document.documentElement.dataset.readerTextSize = textSize;
})();
