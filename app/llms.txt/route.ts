import { site } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  return new Response(`# ${site.name}

> ${site.description}

## Pages

- [${site.name}](${new URL("/index.md", site.url).href})
`);
}
