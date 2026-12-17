import assert from "node:assert/strict";
import { test } from "node:test";
import * as Duration from "effect/Duration";
import { NextRequest } from "next/server.js";

const { passwordGate }: typeof import("../lib/password-gate") = await import(
  new URL("../lib/password-gate.ts", import.meta.url).href
);

const origin = "https://example.test";
const protectedEnv = { AUTH_PASSWORD: "test-password" };

function visit(path = "/", cookie = "") {
  return new NextRequest(origin + path, { headers: { accept: "text/html", cookie } });
}

function unlock(password: string, from = origin) {
  return passwordGate(
    new NextRequest(`${origin}/_access?next=https://other.test`, {
      body: new URLSearchParams({ password }),
      headers: { origin: from },
      method: "POST",
    }),
    protectedEnv
  );
}

test("open by default, unavailable when protection requires a missing password", async () => {
  const open = await passwordGate(visit(), {});
  assert.equal(open.headers.get("x-middleware-next"), "1");
  assert.equal(open.headers.get("cache-control"), null);
  const closed = await passwordGate(visit(), { AUTH_PROTECTION: "1" });
  assert.equal(closed.status, 503);
  assert.equal(closed.headers.get("cache-control"), "private, no-store");
});

test("only HTML navigations receive the standalone password form", async () => {
  const challenge = await passwordGate(visit(), protectedEnv);
  assert.equal(challenge.status, 401);
  assert.equal(challenge.headers.get("cache-control"), "private, no-store");
  assert.ok((await challenge.text()).includes('action="/_access"'));
  const requests = [
    ["/robots.txt", "GET"],
    ["/sitemap.xml", "HEAD"],
    ["/index.md", "GET"],
    ["/llms.txt", "GET"],
    ["/api/data", "GET"],
    ["/_next/static/app.js", "GET"],
    ["/_next/image", "GET"],
    ["/videos/1.mp4", "HEAD"],
    ["/", "POST"],
  ];
  await Promise.all(
    requests.map(async ([path, method]) => {
      const response = await passwordGate(new NextRequest(origin + path, { method }), protectedEnv);
      assert.equal(response.status, 401);
      assert.equal(response.headers.get("x-robots-tag"), "noindex");
      assert.equal(await response.text(), "");
    })
  );
});

test("rejects cross-origin and incorrect passwords without issuing cookies", async () => {
  const denied = await unlock(protectedEnv.AUTH_PASSWORD, "https://other.test");
  assert.equal(denied.status, 403);
  assert.equal(denied.headers.get("set-cookie"), null);
  const wrong = await unlock("wrong");
  assert.equal(wrong.status, 401);
  assert.ok((await wrong.text()).includes("Incorrect password"));
  assert.equal(wrong.headers.get("set-cookie"), null);
});

test("access is private, signed, time limited and revoked by password rotation", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() });
  const result = await unlock(protectedEnv.AUTH_PASSWORD);
  assert.equal(result.status, 303);
  assert.equal(result.headers.get("location"), `${origin}/`);
  assert.equal(result.headers.get("cache-control"), "private, no-store");
  const session = result.cookies.get("__Host-site-access");
  assert.ok(session);
  assert.equal(session.domain, undefined);
  assert.equal(session.path, "/");
  assert.equal(session.httpOnly, true);
  assert.equal(session.secure, true);
  assert.equal(session.sameSite, "lax");
  assert.equal(session.maxAge, Duration.toSeconds("30 days"));

  const cookie = `${session.name}=${session.value}`;
  const request = visit("/videos/1.mp4", cookie);
  const allowed = await passwordGate(request, protectedEnv);
  assert.equal(allowed.headers.get("x-middleware-next"), "1");
  assert.equal(allowed.headers.get("cache-control"), "private, no-store");
  assert.equal((await passwordGate(visit("/", `${cookie}x`), protectedEnv)).status, 401);
  assert.equal((await passwordGate(request, { AUTH_PASSWORD: "rotated" })).status, 401);
  t.mock.timers.tick(Duration.toMillis("30 days"));
  assert.equal((await passwordGate(request, protectedEnv)).status, 401);
});
