import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import * as Duration from "effect/Duration";
import type { NextRequest } from "next/server.js";
import { NextResponse } from "next/server.js";

const cookieName = "__Host-site-access";
const lifetime = Duration.days(30);
const privateHeaders = {
  "Cache-Control": "private, no-store",
  "Vercel-CDN-Cache-Control": "no-store",
  "X-Robots-Tag": "noindex",
};

function createToken(password: string, expiresAt: number) {
  const signature = createHmac("sha256", password)
    .update(`site-access:${expiresAt}`)
    .digest("base64url");
  return `${expiresAt}.${signature}`;
}

function matches(value: string, expected: string) {
  return timingSafeEqual(
    createHash("sha256").update(value).digest(),
    createHash("sha256").update(expected).digest()
  );
}

function hasAccess(request: NextRequest, password: string) {
  const token = request.cookies.get(cookieName)?.value;
  if (!token) {
    return false;
  }
  const expiresAt = Number(token.split(".")[0]);
  return (
    Number.isSafeInteger(expiresAt) &&
    expiresAt > Date.now() &&
    matches(token, createToken(password, expiresAt))
  );
}

async function unlock(request: NextRequest, password: string) {
  const host = request.headers.get("host") ?? request.nextUrl.host;
  if (request.headers.get("origin") !== `${request.nextUrl.protocol}//${host}`) {
    return new NextResponse(null, { headers: privateHeaders, status: 403 });
  }

  const form = await request.formData().catch(() => null);
  const candidate = form?.get("password");
  if (typeof candidate !== "string" || !matches(candidate, password)) {
    return challenge(true);
  }

  const response = NextResponse.redirect(new URL("/", request.url), {
    headers: privateHeaders,
    status: 303,
  });
  const expiresAt = Date.now() + Duration.toMillis(lifetime);
  response.cookies.set(cookieName, createToken(password, expiresAt), {
    httpOnly: true,
    maxAge: Duration.toSeconds(lifetime),
    path: "/",
    sameSite: "lax",
    secure: true,
  });
  return response;
}

export function passwordGate(request: NextRequest, env: Record<string, string | undefined>) {
  const password = env.AUTH_PASSWORD;
  if (!password) {
    return env.AUTH_PROTECTION === "1"
      ? new NextResponse(null, { headers: privateHeaders, status: 503 })
      : NextResponse.next();
  }
  if (request.method === "POST" && request.nextUrl.pathname === "/_access") {
    return unlock(request, password);
  }
  if (hasAccess(request, password)) {
    return NextResponse.next({ headers: privateHeaders });
  }
  if (request.method === "GET" && request.headers.get("accept")?.includes("text/html")) {
    return challenge(false);
  }
  return new NextResponse(null, { headers: privateHeaders, status: 401 });
}

function challenge(invalid: boolean) {
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Private site</title>
  <style>
    * { box-sizing: border-box }
    body {
      margin: 0; min-height: 100svh; display: grid; place-items: center; padding: 1.25rem;
      color: #18181b; background: #f4f4f5; font: 1rem/1.5 system-ui, sans-serif;
    }
    main {
      width: min(100%, 24rem); padding: 2rem; background: white; border: 1px solid #e4e4e7;
      border-radius: 1.25rem; box-shadow: 0 1rem 3rem #18181b0a;
    }
    h1 { margin: 0 0 1.5rem; letter-spacing: -.04em; font-size: 1.65rem }
    label { display: block; font-size: .9rem; font-weight: 600 }
    input, button { width: 100%; padding: .8rem 1rem; border-radius: .65rem; font: inherit }
    input { margin-top: .5rem; border: 1px solid #a1a1aa }
    button { margin-top: 1.25rem; border: 0; background: #18181b; color: white; cursor: pointer; font-weight: 650 }
    button:hover { background: #3f3f46 }
    :focus-visible { outline: 2px solid #2563eb; outline-offset: 3px }
    p { margin: .6rem 0 0; color: #be123c; font-size: .9rem }
  </style>
</head>
<body>
  <main>
    <h1>Private site</h1>
    <form method="post" action="/_access">
      <label for="password">Site password</label>
      <input id="password" type="password" name="password" autocomplete="current-password" required>
      ${invalid ? '<p role="alert">Incorrect password. Try again.</p>' : ""}
      <button type="submit">Continue</button>
    </form>
  </main>
</body>
</html>`;
  return new NextResponse(html, {
    status: 401,
    headers: {
      ...privateHeaders,
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}
