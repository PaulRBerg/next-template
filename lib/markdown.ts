import "server-only";

export function prefersMarkdown(accept: string | null) {
  const ranges = accept?.toLowerCase();
  if (!ranges?.includes("text/markdown")) {
    return false;
  }
  let html = 0;
  let markdown = 0;
  for (const range of ranges.split(",")) {
    const [type, ...parameters] = range.split(";").map((part) => part.trim());
    const weight = parameters.find((part) => part.startsWith("q="));
    const quality = weight === undefined ? 1 : Number(weight.slice(2));
    if (!Number.isFinite(quality) || quality <= 0 || quality > 1) {
      continue;
    }
    if (type === "text/markdown") {
      markdown = Math.max(markdown, quality);
    } else if (type === "text/html") {
      html = Math.max(html, quality);
    }
  }
  return markdown > 0 && markdown >= html;
}
