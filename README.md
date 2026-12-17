# Next.js Template [![NextJS][next-badge]][next] [![TypeScript Version][typescript-badge]][typescript-url] [![License: MIT][license-badge]][license-url]

[next]: https://nextjs.org/
[next-badge]: https://img.shields.io/badge/Next-black?style=flat&logo=next.js&logoColor=white
[typescript-badge]: https://img.shields.io/badge/typescript-7.0-blue
[typescript-url]: https://www.typescriptlang.org/
[license-badge]: https://img.shields.io/badge/License-MIT-orange.svg
[license-url]: https://opensource.org/licenses/MIT

A Next.js 16 template for building production web applications with React 19, TypeScript, Effect, and Tailwind CSS 4.

![Artwork](./artwork.jpg)

## Included

- Next.js App Router, React Compiler, and typed routes
- Effect 4 and `@prb/effect-next` for typed server workflows
- Tailwind CSS 4, tailwind-variants, Base UI, and Lucide icons
- `SmartImage`, a project wrapper around `next/image` with inferred sizes and fallback alt text
- Bun, Biome, ESLint, Prettier, Just, Husky, and lint-staged
- Optional site password and prebuilt Vercel deployments
- Canonical URLs, social cards, WebSite JSON-LD, a sitemap, crawler rules and a Markdown homepage

Some configuration and Just recipes are provided by [devkit](https://github.com/PaulRBerg/devkit).

## Getting Started

Use the [`Use this template`](https://github.com/PaulRBerg/next-template/generate) button, or clone it manually:

```bash
git clone https://github.com/PaulRBerg/next-template.git my-app
cd my-app
```

Install [Bun](https://bun.sh), [Ni](https://github.com/antfu-collective/ni), and
[Just](https://just.systems), then run:

```bash
bun install
just dev
```

The development URL is printed in the terminal. Run `just` to list the available build, quality, and deployment
recipes.

## Cookie consent

The footer's `CookieConsent` saves the choice in local storage under `cookie-consent`. The starter loads no
trackers and sets no optional cookies. Update the banner copy in `ui/CookieConsent.tsx` to describe the services
you add and what they do.

In a Client Component, import `useCookieConsent` from `@/lib/cookie-consent` and gate optional features with
`useCookieConsent() === "granted"`. During server rendering the choice is unknown (`undefined`). When a visitor
withdraws consent through **Cookie settings**, stop the service and clear its cookies.

## Link previews

Set `SITE_URL` to your public origin (for example, `https://example.com`) at build time, including on previews.
Otherwise the template uses `VERCEL_PROJECT_PRODUCTION_URL`, then `VERCEL_URL`, then `http://localhost:3000`.
Check the canonical URL before publishing a build made outside Vercel.

Customize the name, description, language and image alt text in `lib/site.ts`. Edit `artwork/social-preview.svg`, keep the
headline and artwork within the central square, and regenerate the published card from the repository root:

```bash
node -e "require('sharp')('artwork/social-preview.svg').png({palette:true}).toFile('public/og.png')"
```

## Search and agent access

The homepage uses the name and summary from `lib/site.ts` for its heading, metadata and `WebSite` JSON-LD. Replace
the examples in `lib/home.ts` when you customize `app/page.tsx`. If you change the page structure, update
`app/index.md/route.ts` too. The Markdown route shares the page data but does not convert JSX automatically.

For each new public page, set its own title, description, canonical and social metadata. Add its canonical HTML URL to
`app/sitemap.ts`. Only supply `lastModified` when you know when the content changed. For pages with a Markdown version,
link it from the page metadata and `app/llms.txt/route.ts`, then extend the negotiation in `proxy.ts`.

`app/robots.ts` allows crawling and signals support for search and AI answers. It states no preference about training.
Private sites keep every route behind the password gate, including crawler files.

After a public deployment, check the [firewall exceptions](./AGENTS.md#production-verification). With `SITE_URL` set
to the public origin, compare the HTML and Markdown responses through the CDN. The Markdown response should match
`/index.md` and include `Vary: Accept`. Next.js can replace `Vary` on HTML, so the proxy requests revalidation.

```bash
curl -fsSI "$SITE_URL/"
curl -fsSi -H 'Accept: text/markdown' "$SITE_URL/"
```

## Vercel Deployment

Use the CLI from your project root. This workflow needs no Git integration. Start with a fresh project environment. If
the copy includes the template’s encrypted `.env`, replace it. Never reuse its credentials, keys or `.vercel/`
directory. Keep plaintext local settings in ignored `.env.local`. Reserve the tracked `.env` for dotenvx-encrypted
values.

### Select a project

Sign in with `na vercel login` if needed. Replace both example values and inspect the name in the intended team.

```bash
na vercel whoami
na vercel teams ls --json
team=my-team
project=my-site
na vercel project inspect "$project" --scope "$team" --json
```

Create a project only after confirming the name is free. Choose another name on collision. Skip creation when relinking
your own verified project.

```bash
na vercel project create "$project" --scope "$team"
na vercel link --yes --project "$project" --scope "$team"
na vercel project inspect "$project" --scope "$team" --json
cat .vercel/project.json
```

Check that `orgId` and `projectId` match the selected team and project IDs before setting variables or deploying. For a
new project, select the Next.js preset explicitly.

```bash
na vercel project update "$project" --framework nextjs --scope "$team"
```

### Optional site password

The template is public by default. **For a private site, configure both variables before the first deploy.** Even a
plain `vercel` invocation can publish the first deployment to production. Enter a strong shared password at the prompt.
Keep it server-only and out of shell arguments, logs and `NEXT_PUBLIC_*` variables.

```bash
na vercel env add AUTH_PROTECTION --value 1 --no-sensitive --environment production,preview --scope "$team"
na vercel env add AUTH_PASSWORD --sensitive --environment production,preview --scope "$team"
```

`AUTH_PASSWORD` protects every route, including assets, API calls and previews. `AUTH_PROTECTION=1` returns 503 if the
password is missing. A successful entry sets a signed, host-only, Secure, HttpOnly cookie for 30 days. Rotate the
password and redeploy to invalidate existing cookies on the new deployment. Older deployment URLs retain their original
settings. Keep application-level authorization checks in place. Test locally with the same variables in `.env.local` and
`just dev`, or run `node --conditions=react-server --experimental-strip-types --test tests/gate.test.ts` without
secrets.

### Deploy to production

```bash
na vercel pull --yes --environment production --scope "$team"
na vercel build --prod --scope "$team"
na vercel deploy --prebuilt --prod --scope "$team"
```

Verify the production alias and open it in a fresh browser session. For a private site, check that a direct asset
request also requires access and that entering the password opens the site.

The optional manual GitHub Actions workflow runs `just deploy production`. For CI only, supply a project-specific
`VERCEL_TOKEN` and the verified `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` through a fresh dotenvx-encrypted `.env`. Set
`DOTENV_PRIVATE_KEY` as a GitHub Actions secret and keep `.env.keys` local.

## Contributing

See [`AGENTS.md`](./AGENTS.md) for development and validation conventions.

## License

MIT
