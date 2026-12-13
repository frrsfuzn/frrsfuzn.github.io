"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { type TocHeading } from "@/utils/mdx-headings";

type TableOfContentsProps = {
  headings: TocHeading[];
  onNavigate?: () => void;
};

type HeadingNode = TocHeading & {
  children: HeadingNode[];
};

function buildHeadingTree(headings: TocHeading[]) {
  const roots: HeadingNode[] = [];
  const stack: HeadingNode[] = [];

  headings.forEach((heading) => {
    const node: HeadingNode = {
      ...heading,
      children: [],
    };

    while (stack.length > 0 && stack[stack.length - 1].depth >= heading.depth) {
      stack.pop();
    }

    if (stack.length > 0) {
      stack[stack.length - 1].children.push(node);
    } else {
      roots.push(node);
    }

    stack.push(node);
  });

  return roots;
}

type TocTreeProps = {
  activeId: string;
  items: HeadingNode[];
  level?: number;
  onNavigate?: () => void;
};

function TocTree({ activeId, items, level = 0, onNavigate }: TocTreeProps) {
  return (
    <ul
      className={
        level === 0
          ? "space-y-1"
          : "ml-3 space-y-1 border-l border-casper/70 pl-3 dark:border-blueSplash/50"
      }
    >
      {items.map((item) => {
        const isActive = activeId === item.id;

        return (
          <li key={item.id}>
            <Link
              href={`#${item.id}`}
              aria-current={isActive ? "location" : undefined}
              onClick={onNavigate}
              className={`relative block rounded-md py-1.5 pl-4 pr-2 text-sm leading-5 transition-colors ${
                level === 0
                  ? ""
                  : "before:absolute before:-left-3 before:top-1/2 before:h-px before:w-3 before:-translate-y-1/2 before:bg-casper/70 dark:before:bg-blueSplash/50"
              } ${
                isActive
                  ? "bg-almond font-semibold text-tabasco before:bg-tabasco dark:bg-freinachtBlack dark:text-arcticParadise dark:before:bg-arcticParadise"
                  : "text-martinique hover:bg-almond/70 hover:text-tabasco dark:text-pampas dark:hover:bg-freinachtBlack dark:hover:text-arcticParadise"
              }`}
            >
              {item.text}
            </Link>
            {item.children.length > 0 ? (
              <TocTree
                activeId={activeId}
                items={item.children}
                level={level + 1}
                onNavigate={onNavigate}
              />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

function TableOfContents({ headings, onNavigate }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState(headings[0]?.id ?? "");

  useEffect(() => {
    let animationFrame = 0;
    const activationOffset = 112;

    function updateActiveHeading() {
      let currentId = headings[0]?.id ?? "";
      const lastHeading = headings[headings.length - 1];
      const viewportBottom = window.scrollY + window.innerHeight;
      const isAtPageBottom = viewportBottom >= document.documentElement.scrollHeight - 2;

      if (isAtPageBottom && lastHeading) {
        setActiveId(lastHeading.id);
        return;
      }

      for (const heading of headings) {
        const element = document.getElementById(heading.id);

        if (element && element.getBoundingClientRect().top <= activationOffset) {
          currentId = heading.id;
        } else if (element) {
          break;
        }
      }

      setActiveId(currentId);
    }

    function handleScroll() {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = window.requestAnimationFrame(updateActiveHeading);
    }

    updateActiveHeading();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [headings]);

  const tree = buildHeadingTree(headings);

  return (
    <nav aria-label="Table of contents">
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-tabasco dark:text-arcticParadise">
        On this page
      </p>
      {tree.length > 0 ? (
        <TocTree activeId={activeId} items={tree} onNavigate={onNavigate} />
      ) : (
        <p className="text-sm text-martinique dark:text-pampas">No headings found.</p>
      )}
    </nav>
  );
}

export default TableOfContents;
