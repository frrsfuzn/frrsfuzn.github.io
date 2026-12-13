export const tocPreferenceKey = "article-toc-preference";
export const mobileTocMediaQuery = "(max-width: 1023px)";

export function getTocInitialStateScriptUrl() {
  const parameters = new URLSearchParams({
    mobileMediaQuery: mobileTocMediaQuery,
    storageKey: tocPreferenceKey,
  });

  return `/toc-state.js?${parameters.toString()}`;
}
