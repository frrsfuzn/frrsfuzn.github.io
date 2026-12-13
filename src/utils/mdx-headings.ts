export type TocHeading = {
  id: string;
  text: string;
  depth: number;
};

type HastNode = {
  type?: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

const headingPattern = /^h([1-6])$/;

function getNodeText(node: HastNode): string {
  if (node.type === "text") {
    return node.value ?? "";
  }

  if (node.type === "element" && node.tagName === "img") {
    return typeof node.properties?.alt === "string" ? node.properties.alt : "";
  }

  return (node.children ?? []).map(getNodeText).join(" ");
}

function slugifyHeading(value: string) {
  const slug = value
    .normalize("NFKD")
    .toLowerCase()
    .trim()
    .replace(/[^\p{Letter}\p{Number}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  return slug || "section";
}

export function createHeadingCollector() {
  const headings: TocHeading[] = [];
  const duplicateCounts = new Map<string, number>();

  function visit(node: HastNode) {
    if (node.type === "element" && node.tagName) {
      const match = headingPattern.exec(node.tagName);

      if (match) {
        const text = getNodeText(node).replace(/\s+/g, " ").trim();
        const baseId = slugifyHeading(text);
        const count = duplicateCounts.get(baseId) ?? 0;
        const id = count === 0 ? baseId : `${baseId}-${count}`;

        duplicateCounts.set(baseId, count + 1);
        node.properties = {
          ...node.properties,
          id,
        };
        headings.push({
          id,
          text: text || "Section",
          depth: Number(match[1]),
        });
        return;
      }
    }

    node.children?.forEach(visit);
  }

  function plugin() {
    return (tree: unknown) => {
      visit(tree as HastNode);
    };
  }

  return {
    getHeadings: () => headings,
    plugin,
  };
}
