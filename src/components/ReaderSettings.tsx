"use client";

import { useEffect, useRef, useState } from "react";
import { BiFontSize } from "react-icons/bi";
import { FaMoon, FaSun } from "react-icons/fa";
import { IoMdClose, IoMdSettings } from "react-icons/io";
import { useTheme } from "next-themes";
import {
  isReaderTextSize,
  readerTextSizePreferenceKey,
  type ReaderTextSize,
} from "@/constants/reader";

const textSizeOptions = [
  { label: "Small", previewClassName: "text-sm", value: "small" },
  { label: "Medium", previewClassName: "text-base", value: "medium" },
  { label: "Large", previewClassName: "text-lg", value: "large" },
] as const satisfies ReadonlyArray<{
  label: string;
  previewClassName: string;
  value: ReaderTextSize;
}>;

const themeOptions = [
  { icon: FaSun, label: "Light", value: "light" },
  { icon: FaMoon, label: "Dark", value: "dark" },
] as const;

function resolveInitialTextSize(): ReaderTextSize {
  let storedSize: string | null = null;

  try {
    storedSize = window.localStorage.getItem(readerTextSizePreferenceKey);
  } catch {
    // The default remains available when storage is unavailable.
  }

  if (isReaderTextSize(storedSize)) {
    return storedSize;
  }

  const documentSize = document.documentElement.dataset.readerTextSize;
  return isReaderTextSize(documentSize) ? documentSize : "medium";
}

function applyTextSize(textSize: ReaderTextSize) {
  document.documentElement.dataset.readerTextSize = textSize;
}

function saveTextSize(textSize: ReaderTextSize) {
  try {
    window.localStorage.setItem(readerTextSizePreferenceKey, textSize);
  } catch {
    // The preference still applies for the current page.
  }
}

function getChoiceClassName(isSelected: boolean) {
  const baseClassName =
    "flex min-h-11 items-center justify-center rounded-lg border px-3 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueSplash";

  if (isSelected) {
    return `${baseClassName} border-martinique bg-martinique text-pampas dark:border-arcticParadise dark:bg-arcticParadise dark:text-blackPearl`;
  }

  return `${baseClassName} border-casper bg-white/50 text-martinique hover:border-blueSplash hover:text-seashellCove dark:border-blueSplash/50 dark:bg-freinachtBlack dark:text-pampas dark:hover:border-arcticParadise dark:hover:text-arcticParadise`;
}

function ReaderSettings() {
  const { resolvedTheme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isThemeReady, setIsThemeReady] = useState(false);
  const [textSize, setTextSize] = useState<ReaderTextSize>("medium");
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const initialTextSize = resolveInitialTextSize();
    setTextSize(initialTextSize);
    applyTextSize(initialTextSize);
    setIsThemeReady(true);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    closeButtonRef.current?.focus();

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    function closeOnOutsidePointer(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  function changeTextSize(nextTextSize: ReaderTextSize) {
    setTextSize(nextTextSize);
    applyTextSize(nextTextSize);
    saveTextSize(nextTextSize);
  }

  function closeSettings(restoreFocus = true) {
    setIsOpen(false);

    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }

  return (
    <div
      ref={rootRef}
      className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6"
    >
      {isOpen ? (
        <section
          id="reader-settings-panel"
          aria-labelledby="reader-settings-title"
          className="w-[min(20rem,calc(100vw-2.5rem))] rounded-2xl border border-casper/80 bg-pampas/95 p-4 text-martinique shadow-2xl backdrop-blur-md dark:border-blueSplash/50 dark:bg-blackPearl/95 dark:text-pampas"
        >
          <div className="mb-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <IoMdSettings
                aria-hidden="true"
                className="text-xl text-tabasco dark:text-arcticParadise"
              />
              <h2 id="reader-settings-title" className="text-base font-bold">
                Reading settings
              </h2>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => closeSettings()}
              aria-label="Close reading settings"
              className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-martinique/70 transition-colors hover:bg-almond hover:text-martinique focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueSplash dark:text-pampas/70 dark:hover:bg-freinachtBlack dark:hover:text-pampas"
            >
              <IoMdClose aria-hidden="true" />
            </button>
          </div>

          <div className="mb-5">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-martinique/70 dark:text-pampas/70">
              <BiFontSize aria-hidden="true" className="text-base" />
              <span id="text-size-label">Text size</span>
            </div>
            <div role="group" aria-labelledby="text-size-label" className="grid grid-cols-3 gap-2">
              {textSizeOptions.map((option) => {
                const isSelected = textSize === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => changeTextSize(option.value)}
                    aria-pressed={isSelected}
                    className={getChoiceClassName(isSelected)}
                  >
                    <span className="flex flex-col items-center gap-0.5">
                      <span aria-hidden="true" className={option.previewClassName}>
                        A
                      </span>
                      <span className="text-[11px]">{option.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div
              id="theme-label"
              className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-martinique/70 dark:text-pampas/70"
            >
              Theme
            </div>
            <div role="group" aria-labelledby="theme-label" className="grid grid-cols-2 gap-2">
              {themeOptions.map((option) => {
                const Icon = option.icon;
                const isSelected = isThemeReady && resolvedTheme === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setTheme(option.value)}
                    aria-pressed={isSelected}
                    className={getChoiceClassName(isSelected)}
                  >
                    <Icon aria-hidden="true" className="mr-2 text-base" />
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((currentIsOpen) => !currentIsOpen)}
        aria-controls="reader-settings-panel"
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close reading settings" : "Open reading settings"}
        title={isOpen ? "Close reading settings" : "Reading settings"}
        className="flex h-12 w-12 items-center justify-center rounded-full border border-casper/80 bg-martinique text-2xl text-pampas shadow-lg transition-[background-color,color,transform] hover:-translate-y-0.5 hover:bg-seashellCove focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueSplash dark:border-blueSplash/50 dark:bg-arcticParadise dark:text-blackPearl dark:hover:bg-blueSplash dark:hover:text-pampas"
      >
        <IoMdSettings
          aria-hidden="true"
          className={`transition-transform duration-200 ${isOpen ? "rotate-90" : ""}`}
        />
      </button>
    </div>
  );
}

export default ReaderSettings;
