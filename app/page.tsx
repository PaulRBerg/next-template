import type { Metadata } from "next";
import { cn } from "@/lib/cn";
import type { TechItem } from "@/lib/home";
import { home, TECH_STACK } from "@/lib/home";
import { site } from "@/lib/site";
import { Button } from "@/ui/Button";
import { ContactForm } from "@/ui/ContactForm";
import { CookieConsent } from "@/ui/CookieConsent";
import { DemoDialog } from "@/ui/DemoDialog";
import { SmartImage } from "@/ui/SmartImage";
import { SmartLink } from "@/ui/SmartLink";
import { Timestamp } from "@/ui/Timestamp";

const preview = { description: site.description, images: [site.image], title: site.name };

export const metadata: Metadata = {
  alternates: { canonical: site.url, types: { "text/markdown": "/index.md" } },
  openGraph: { ...preview, siteName: site.name, type: "website", url: site.url },
  twitter: { ...preview, card: "summary_large_image" },
};

const website = {
  "@context": "https://schema.org",
  "@id": new URL("#website", site.url).href,
  "@type": "WebSite",
  description: site.description,
  inLanguage: site.language,
  name: site.name,
  url: site.url.href,
};

function HeaderSection() {
  return (
    <header className="flex flex-col items-center gap-4 text-center">
      <SmartImage aria-hidden className="aspect-394/80 w-45 dark:invert" preload src="/next.svg" />
      <div className="max-w-md space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">{site.name}</h1>
        <p className="text-sm text-balance text-gray-600 dark:text-gray-400">{site.description}</p>
      </div>
      <ol className="list-inside list-decimal text-center font-mono text-sm/6">
        <li className="mb-2 tracking-[-.01em]">
          {home.edit}{" "}
          <code className="rounded-sm bg-black/5 px-1 py-0.5 font-mono font-semibold dark:bg-white/6">
            {home.file}
          </code>
          .
        </li>
        <li className="tracking-[-.01em]">{home.save}</li>
      </ol>
    </header>
  );
}

function TechCard({ tech }: { tech: TechItem }) {
  return (
    <SmartLink
      className={cn(
        "group cursor-pointer rounded-lg border border-black/8 bg-white/50 p-4 transition-colors",
        "hover:bg-black/5",
        "dark:border-white/[.145] dark:bg-black/20",
        "dark:hover:bg-white/5"
      )}
      href={tech.url}
    >
      <tech.icon className="mb-2 size-6 text-black dark:text-white" />
      <div className="text-sm font-semibold tracking-tight">
        {tech.name}
        {tech.version ? (
          <span className="text-gray-600 dark:text-gray-400"> {tech.version}</span>
        ) : null}
      </div>
      <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">{tech.description}</div>
    </SmartLink>
  );
}

function TechStackSection() {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-center text-lg font-semibold sm:text-left">{home.stack}</h2>
      <div className="grid grid-cols-2 gap-3">
        {TECH_STACK.map((tech) => (
          <TechCard key={tech.name} tech={tech} />
        ))}
      </div>
    </div>
  );
}

function InteractiveUISection() {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-center text-lg font-semibold sm:text-left">{home.components}</h2>
      <div className="flex flex-col gap-4">
        {/* Button Variants */}
        <div className="flex flex-col flex-wrap items-center gap-4 sm:flex-row">
          <Button asChild size="md" variant="primary">
            <SmartLink href={home.deploy.url}>
              <SmartImage aria-hidden className="size-5 dark:invert" src="/vercel.svg" />
              {home.deploy.label}
            </SmartLink>
          </Button>
          <Button asChild size="md" variant="secondary">
            <SmartLink href={home.docs.url}>{home.docs.label}</SmartLink>
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="ghost">
            Ghost Button
          </Button>
          <Button size="sm" variant="primary">
            Small Primary
          </Button>
          <Button size="lg" variant="secondary">
            Large Secondary
          </Button>
        </div>

        {/* Headless UI with Base UI */}
        <div className="border-t border-black/8 pt-4 dark:border-white/[.145]">
          <p className="mb-3 text-xs text-gray-600 dark:text-gray-400">{home.dialog}</p>
          <DemoDialog />
        </div>
      </div>
    </div>
  );
}

function FormSection() {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-center text-lg font-semibold sm:text-left">{home.form}</h2>
      <ContactForm />
    </div>
  );
}

const FOOTER_LINKS = [
  { href: "https://nextjs.org/learn", icon: "/file.svg", label: "Learn Next.js" },
  {
    href: "https://vercel.com/templates?framework=next.js",
    icon: "/window.svg",
    label: "Vercel templates",
  },
  { href: "https://nextjs.org", icon: "/globe.svg", label: "Go to nextjs.org \u2192" },
];

function FooterLinks() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      {FOOTER_LINKS.map((link) => (
        <Button asChild key={link.href} size="sm" variant="ghost">
          <SmartLink href={link.href}>
            <SmartImage aria-hidden className="size-4" src={link.icon} />
            {link.label}
          </SmartLink>
        </Button>
      ))}
      <CookieConsent />
    </div>
  );
}

export default function Home() {
  return (
    <div
      className={cn(
        "grid min-h-screen grid-rows-[20px_1fr_20px] place-items-center gap-16 p-8 pb-20 font-sans",
        "sm:p-20"
      )}
    >
      <script type="application/ld+json">
        {JSON.stringify(website).replaceAll("<", "\\u003c")}
      </script>
      <main className="row-start-2 flex flex-col items-center gap-8">
        <HeaderSection />

        {/* Three Column Layout */}
        <div className="grid w-full max-w-7xl grid-cols-1 gap-8 lg:grid-cols-3">
          <TechStackSection />
          <InteractiveUISection />
          <FormSection />
        </div>
      </main>
      <footer className="row-start-3 flex flex-col items-center justify-center gap-4">
        <FooterLinks />
        <Timestamp label="Built on" />
      </footer>
    </div>
  );
}
