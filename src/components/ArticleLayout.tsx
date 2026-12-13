"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { IoIosArrowBack } from "react-icons/io";
import ReaderSettings from "@/components/ReaderSettings";
import TableOfContents from "@/components/TableOfContents";
import { mobileTocMediaQuery, tocPreferenceKey } from "@/constants/toc";
import { type TocHeading } from "@/utils/mdx-headings";

function getDesktopTocPreference() {
  try {
    return window.localStorage.getItem(tocPreferenceKey) !== "closed";
  } catch {
    return true;
  }
}

function saveDesktopTocPreference(isOpen: boolean) {
  try {
    window.localStorage.setItem(tocPreferenceKey, isOpen ? "open" : "closed");
  } catch {
    // The layout still works when storage is unavailable.
  }
}

function applyTocDocumentState(isOpen: boolean) {
  document.documentElement.dataset.tocOpen = isOpen ? "true" : "false";
}

type ArticleLayoutProps = {
  bannerAlt: string;
  bannerUrl: string;
  children: ReactNode;
  date: string;
  headings: TocHeading[];
  sectionHref: string;
  sectionLabel: string;
  title: string;
};

function ArticleLayout({
  bannerAlt,
  bannerUrl,
  children,
  date,
  headings,
  sectionHref,
  sectionLabel,
  title,
}: ArticleLayoutProps) {
  const pathname = usePathname();
  const [isMounted, setIsMounted] = useState(false);
  const [isTocPreferenceLoaded, setIsTocPreferenceLoaded] = useState(false);
  const [isTocOpen, setIsTocOpen] = useState(true);
  const isTocVisible = isTocPreferenceLoaded && isTocOpen;

  useEffect(() => {
    setIsMounted(true);
    setIsTocPreferenceLoaded(true);

    if (window.matchMedia(mobileTocMediaQuery).matches) {
      setIsTocOpen(false);
      applyTocDocumentState(false);
    } else {
      const isOpen = getDesktopTocPreference();
      setIsTocOpen(isOpen);
      applyTocDocumentState(isOpen);
    }
  }, [pathname]);

  useEffect(() => {
    const mediaQuery = window.matchMedia(mobileTocMediaQuery);

    function handleViewportChange(event: MediaQueryListEvent) {
      setIsTocPreferenceLoaded(true);

      if (event.matches) {
        setIsTocOpen(false);
        applyTocDocumentState(false);
      } else {
        const isOpen = getDesktopTocPreference();
        setIsTocOpen(isOpen);
        applyTocDocumentState(isOpen);
      }
    }

    mediaQuery.addEventListener("change", handleViewportChange);
    return () => mediaQuery.removeEventListener("change", handleViewportChange);
  }, []);

  useEffect(() => {
    if (!isTocOpen || !isTocPreferenceLoaded) {
      return undefined;
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && window.matchMedia(mobileTocMediaQuery).matches) {
        setIsTocOpen(false);
        applyTocDocumentState(false);
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isTocOpen, isTocPreferenceLoaded]);

  function toggleToc() {
    if (!isTocPreferenceLoaded) {
      return;
    }

    const nextIsTocOpen = !isTocOpen;

    setIsTocOpen(nextIsTocOpen);
    applyTocDocumentState(nextIsTocOpen);

    if (!window.matchMedia(mobileTocMediaQuery).matches) {
      saveDesktopTocPreference(nextIsTocOpen);
    }
  }

  function closeMobileToc() {
    if (window.matchMedia(mobileTocMediaQuery).matches) {
      setIsTocOpen(false);
      applyTocDocumentState(false);
    }
  }

  return (
    <div className="mx-auto max-w-[88rem] md:px-10">
      <header className="fixed inset-x-0 top-0 z-50 h-20 bg-pampas text-martinique dark:bg-blackPearl">
        <div className="article-toc-header mx-auto flex h-full max-w-screen-lg items-center justify-between px-5 transition-[max-width] md:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <Link href={sectionHref} aria-label={`Back to ${sectionLabel}`}>
              <IoIosArrowBack className="text-xl dark:text-arcticParadise" />
            </Link>
            <h3 className="truncate text-2xl dark:text-arcticParadise">{sectionLabel}</h3>
          </div>
          <button
            type="button"
            onClick={toggleToc}
            aria-controls="article-contents-desktop article-contents-mobile"
            aria-expanded={isTocVisible}
            aria-label={isTocVisible ? "Hide table of contents" : "Show table of contents"}
            title={isTocVisible ? "Hide table of contents" : "Show table of contents"}
            className="ml-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-martinique transition-colors hover:bg-almond dark:text-pampas dark:hover:bg-freinachtBlack"
          >
            <span className="relative block h-4 w-5" aria-hidden="true">
              <span className="toc-icon-top absolute left-0 top-0 h-0.5 w-5 rounded-full bg-current transition-transform" />
              <span className="toc-icon-middle absolute left-0 top-[7px] h-0.5 w-5 rounded-full bg-current transition-opacity" />
              <span className="toc-icon-bottom absolute bottom-0 left-0 h-0.5 w-5 rounded-full bg-current transition-transform" />
            </span>
          </button>
        </div>
      </header>
      <div className="h-20" aria-hidden="true" />

      <div className="mx-auto flex max-w-[88rem] items-start justify-center">
        <div className="w-full min-w-0 max-w-screen-lg flex-1">
          <div className="mb-5 flex flex-col items-center justify-center px-2">
            <h1 className="text-center text-2xl font-bold lg:text-3xl">{title}</h1>
            <time className="text-sm">{date}</time>
          </div>
          <Image
            src={bannerUrl}
            width={1280}
            height={480}
            unoptimized
            style={{ objectFit: "cover", aspectRatio: "8 / 3" }}
            className="mb-5"
            alt={bannerAlt}
          />
          {children}
        </div>

        <aside
          id="article-contents-desktop"
          aria-hidden={!isTocVisible}
          inert={!isTocVisible}
          className="article-toc-desktop sticky top-20 hidden w-0 shrink-0 overflow-hidden opacity-0 transition-[width,opacity] duration-300 lg:block"
        >
          <div className="max-h-[calc(100vh-6rem)] w-60 overflow-y-auto py-5 pl-6">
            <TableOfContents headings={headings} />
          </div>
        </aside>
      </div>

      {isMounted && isTocVisible ? (
        <div className="fixed inset-x-0 bottom-0 top-20 z-40 lg:hidden">
          <button
            type="button"
            onClick={closeMobileToc}
            aria-label="Close table of contents"
            className="absolute inset-0 cursor-default bg-blackPearl/20 backdrop-blur-[1px]"
          />
          <aside
            id="article-contents-mobile"
            aria-label="Table of contents"
            className="absolute bottom-0 right-0 top-0 w-72 max-w-[85vw] overflow-y-auto border-l border-casper/60 bg-pampas p-5 shadow-xl dark:border-blueSplash/40 dark:bg-blackPearl"
          >
            <TableOfContents headings={headings} onNavigate={closeMobileToc} />
          </aside>
        </div>
      ) : null}
      <ReaderSettings />
    </div>
  );
}

export default ArticleLayout;
