import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prefersMarkdown } from "@/lib/markdown";
import { passwordGate } from "@/lib/password-gate";

// Keep coverage for static assets, optimized images, APIs and Server Actions.
export async function proxy(request: NextRequest) {
  const response = await passwordGate(request, process.env);
  if (
    !response.ok ||
    request.nextUrl.pathname !== "/" ||
    (request.method !== "GET" && request.method !== "HEAD")
  ) {
    return response;
  }

  if (prefersMarkdown(request.headers.get("accept"))) {
    // Replace the pass-through instruction while retaining private response headers.
    response.headers.delete("x-middleware-next");
    return NextResponse.rewrite(new URL("/index.md", request.url), { headers: response.headers });
  }

  response.headers.append("Vary", "Accept");
  // Next's App Router can replace Vary on HTML. Revalidate before reusing it for another Accept.
  if (!response.headers.has("Cache-Control")) {
    response.headers.set("Cache-Control", "no-cache");
  }
  response.headers.append(
    "Link",
    '</llms.txt>; rel="describedby"; type="text/plain", </index.md>; rel="alternate"; type="text/markdown"'
  );
  return response;
}
