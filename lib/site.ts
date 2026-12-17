import "server-only";

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const origin =
  process.env.SITE_URL ?? (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");

export const site = {
  description:
    "A Next.js starter for building web apps with React, TypeScript, Effect and Tailwind CSS.",
  language: "en",
  name: "Next.js Template",
  url: new URL("/", origin),
  image: {
    alt: "A sculpted black N above the words Next.js Template on a field of fine diagonal lines.",
    height: 630,
    type: "image/png",
    url: new URL("/og.png", origin).href,
    width: 1200,
  },
};
