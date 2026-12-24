# Development Instructions

## Validation

After changing code, run applicable checks in this order:

1. `na biome lint <files>` for changed JavaScript, TypeScript, JSON, CSS, or GraphQL files.
2. `na eslint <files>` for changed TypeScript files. ESLint owns Tailwind CSS validation and React Hooks dependencies.
3. `na tsc --noEmit` for the entire project.

For the first two commands, pass explicit paths when fewer than 10 files changed. With 10 or more changed files, omit
Biome's paths and pass `.` to ESLint. Fix only failures caused by your changes.

After changing `lib/password-gate.ts` or `lib/markdown.ts`, also run
`node --conditions=react-server --experimental-strip-types --test tests/*.test.ts`.

Use `just` to discover broader workflows. For dependencies, use `ni`, `ni <package>`, `ni -D <package>`, and
`nun <package>` so the Bun-backed package manager is selected consistently.

`@typescript/native` provides the TypeScript 7 compiler. The `typescript` alias provides the TypeScript 6 API required
by Next.js and ESLint. Preserve both roles when updating dependencies.

### Production Verification

Follow the [Vercel deployment guide](README.md#vercel-deployment) before the first deploy. The public preview and
crawler exceptions below never apply to private sites. Keep the password gate on every route.

For production, enable bot protection in Challenge mode (or its equivalent) on the host or CDN for suspected automated
traffic on public UI routes. Preserve intended machine access to APIs and webhooks and allow verified crawlers where
applicable. If the configured host and edge offer no equivalent, report the gap.

Every website built from this template must ship site-specific Open Graph media and a large X card
(`summary_large_image`). Replace the starter graphic when branding the site. Publish a descriptive title and summary, a
relevant 1200 × 630 raster image at an absolute public URL, its dimensions, and meaningful image alt text. Keep the
identifying artwork and headline legible in a centered square thumbnail.

For public link previews, allow anonymous `GET` and `HEAD` requests to each shareable page, `/robots.txt` when present,
and the exact Open Graph and X Card media URLs those pages publish. Configure the exception by method and public path so
preview clients can read the original HTML and media without cookies or a browser challenge. After deployment, check
that the HTML contains the intended tags and the media URL returns the declared content type.

When a public site publishes them, add `/sitemap.xml`, `/llms.txt` and each Markdown path to the same exception.
Otherwise, unverified clients can receive a challenge instead of the file. The template publishes `/index.md` for the
homepage. When you replace the starter page, keep its HTML and Markdown content consistent. Follow the
[search and agent access guide](README.md#search-and-agent-access) to check both responses.

On Vercel, the exception is a firewall rule with the Bypass action. Read it with
`vercel firewall rules inspect '<rule-name>' --json`. Stage the new path list with
`vercel firewall rules update '<rule-name>' --condition '<json>'`. `--condition` replaces every condition, so repeat the
existing method condition and every existing path. Review the draft with `vercel firewall diff`. Publish it with
`vercel firewall publish` only after the owner approves the diff. Then request each added path without cookies and check
its status and content type.

Confirm that Vercel has assigned the production alias to the intended ready deployment. Open the production origin in a
fresh, isolated browser tab. Verify the password prompt on a private site or the homepage on a public site. Vercel Bot
Protection can challenge `curl`. Avoid `vercel curl` for this check because it can create a persistent bypass secret.

## Code Conventions

### Names and Types

- Use `kebab-case` for directories and non-component files. Use `PascalCase` for component files. Use `camelCase` for
  hooks.
- Prefer `type` over `interface`. Prefer `satisfies` for type-safe constants. Prefer `unknown` over `any`.
- Use `null` for known-empty in-memory UI or domain state. Omit boundary values with `undefined` in URLs, storage,
  network payloads, and configuration. Preserve existing JSON omission semantics.

### React and Next.js

- Use Server Components by default. Add `"use client"` only for hooks, event handlers, or browser APIs. Add
  `"use server"` for Server Actions. Use `server-only` and `client-only` imports for environment-specific modules. Place
  directives before imports.
- Use named exports except where Next.js requires a default export.
- Lazy-load heavy components with `next/dynamic` from `Component.lazy.tsx` files.
- Do not add `useMemo` or `useCallback`. React Compiler is enabled. Wrap unstable external-library values used by an
  effect in `useEffectEvent` when they would otherwise cause resubscriptions or loops.
- Treat `ref` as a normal React 19 prop, including with `useImperativeHandle`. Biome rejects `forwardRef`.
- Prefer Actions with `useActionState` or `useFormStatus`. Use `<form action>` for server mutations.
- Render every image with `SmartImage` from `@/ui/SmartImage`, which supplies inferred `sizes` and fallback alt text.
- Do not wrap JSX conditions in `Boolean(...)`. Use the underlying condition directly.

### Effect

Use `Effect.Duration` for duration constants and conversions instead of arithmetic or numeric timeout literals. For
example, use `Duration.toMillis("5 minutes")` rather than `300_000`.

### UI

- Prefer Tailwind design tokens. Use arbitrary values only when the design cannot be expressed on the configured scale.
- Define component variants with `tv` from `tailwind-variants`. Use Lucide icons instead of handwritten SVG.
- Build interactive primitives with Base UI. Import individual modules such as `@base-ui/react/dialog`. Style parts
  directly with Tailwind. Use the `data-starting-style:` and `data-ending-style:` variants for transitions. Base UI
  components are Client Components.

## Troubleshooting

Use Next DevTools MCP for runtime inspection and framework-specific debugging.
