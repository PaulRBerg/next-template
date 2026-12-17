import assert from "node:assert/strict";
import { test } from "node:test";

const { prefersMarkdown }: typeof import("../lib/markdown") = await import(
  new URL("../lib/markdown.ts", import.meta.url).href
);

test("serve Markdown only when explicitly accepted at least as strongly as HTML", () => {
  for (const accept of [
    "text/markdown",
    "text/html, text/markdown",
    "TEXT/MARKDOWN; q=0.8, text/html;q=0.5",
  ]) {
    assert.equal(prefersMarkdown(accept), true, accept);
  }
  for (const accept of [
    null,
    "*/*",
    "text/html",
    "text/x-component",
    "text/markdown-extra",
    "text/markdown;q=invalid",
    "text/markdown;q=0",
    "text/markdown;q=0.5, text/html",
  ]) {
    assert.equal(prefersMarkdown(accept), false, String(accept));
  }
});
