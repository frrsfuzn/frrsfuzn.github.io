import React, { type ReactNode } from "react";

interface MDXContainer {
  children: ReactNode;
}

function MDXContainer({ children }: MDXContainer) {
  return (
    <div className="article-reading-content prose-tr:border-1 prose mb-20 max-w-none px-2 dark:prose-invert max-sm:prose-sm prose-blockquote:border-tabasco prose-blockquote:bg-almond prose-li:text-martinique prose-li:marker:text-martinique prose-table:rounded-md prose-table:border prose-table:border-black prose-table:bg-almond prose-tr:border-b prose-tr:border-black prose-th:px-6 prose-th:py-4 prose-th:font-bold prose-td:px-6 prose-td:py-4 dark:prose-blockquote:border-seashellCove dark:prose-blockquote:bg-freinachtBlack dark:prose-li:text-pampas dark:prose-li:marker:text-arcticParadise prose-table:dark:border-arcticParadise prose-table:dark:bg-freinachtBlack prose-tr:dark:border-arcticParadise">
      {children}
    </div>
  );
}

export default MDXContainer;
