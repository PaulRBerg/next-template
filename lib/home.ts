import type { LucideIcon } from "lucide-react";
import { Blocks, Code, Component, Layers, Package, Palette, Shield, Zap } from "lucide-react";

// Shared by the homepage and its Markdown representation.
export const home = {
  components: "Interactive Components",
  deploy: { label: "Deploy on Vercel", url: "https://vercel.com/new" },
  dialog: "Headless UI with Base UI",
  docs: { label: "Next.js docs", url: "https://nextjs.org/docs" },
  edit: "Get started by editing",
  file: "app/page.tsx",
  form: "Form Validation with Effect Schema",
  save: "Save and see your changes instantly.",
  stack: "Template Stack",
};

export const subscriptionDemo = {
  description: "Check an email address without signing up.",
  title: "Subscription demo",
};

export type TechItem = {
  description: string;
  icon: LucideIcon;
  name: string;
  url: string;
  version: string;
};

export const TECH_STACK = [
  {
    description: "React framework",
    icon: Zap,
    name: "Next.js",
    url: "https://nextjs.org",
    version: "v16",
  },
  {
    description: "UI library",
    icon: Component,
    name: "React",
    url: "https://react.dev",
    version: "v19",
  },
  {
    description: "Typed functional effects",
    icon: Layers,
    name: "Effect-ts",
    url: "https://effect.website",
    version: "v4",
  },
  {
    description: "Type safety",
    icon: Code,
    name: "TypeScript",
    url: "https://typescriptlang.org",
    version: "v7",
  },
  {
    description: "Utility-first CSS",
    icon: Palette,
    name: "Tailwind CSS",
    url: "https://tailwindcss.com",
    version: "v4",
  },
  {
    description: "Fast runtime",
    icon: Package,
    name: "Bun",
    url: "https://bun.sh",
    version: "",
  },
  {
    description: "Linting & formatting",
    icon: Shield,
    name: "BiomeJS",
    url: "https://biomejs.dev",
    version: "",
  },
  {
    description: "Headless components",
    icon: Blocks,
    name: "Base UI",
    url: "https://base-ui.com",
    version: "v1",
  },
] satisfies TechItem[];
