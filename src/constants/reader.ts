export const readerTextSizePreferenceKey = "article-reader-text-size";
export const readerTextSizes = ["small", "medium", "large"] as const;

export type ReaderTextSize = (typeof readerTextSizes)[number];

export function isReaderTextSize(value: string | null | undefined): value is ReaderTextSize {
  return readerTextSizes.some((size) => size === value);
}

export function getReaderInitialStateScriptUrl() {
  const parameters = new URLSearchParams({
    storageKey: readerTextSizePreferenceKey,
  });

  return `/reader-state.js?${parameters.toString()}`;
}
