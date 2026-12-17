import { home, subscriptionDemo, TECH_STACK } from "@/lib/home";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const tools = TECH_STACK.map(({ name, version, url, description }) => {
    const label = version ? `${name} ${version}` : name;
    return `- [${label}](${url}) — ${description}`;
  });
  const markdown = `# ${site.name}

${site.description}

1. ${home.edit} \`${home.file}\`.
2. ${home.save}

## ${home.stack}

${tools.join("\n")}

## ${home.components}

- [${home.deploy.label}](${home.deploy.url})
- [${home.docs.label}](${home.docs.url})
- ${home.dialog}

## ${home.form}

### ${subscriptionDemo.title}

${subscriptionDemo.description}
`;

  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Link: `<${site.url.href}>; rel="canonical"`,
      Vary: "Accept",
    },
  });
}
