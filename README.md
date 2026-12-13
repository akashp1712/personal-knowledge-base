# Personal Knowledge Base

A personal knowledge base built with [Docus](https://docus.dev) and [Nuxt](https://nuxt.com).

## Development

```bash
# Install the locked versions on Node 24.15 or later in the 24.x line
npm ci

# Start development server
npm run dev
```

Use localhost or forward port 3000 to localhost in a dev container.
For a trusted remote development proxy, add only its exact hostname to
`devServer.allowedHosts` in your local Nuxt config. Keep the dev server
behind the authenticated proxy.

Studio stays on 1.1.0 with its existing `STUDIO_*` provider settings.
Confirm the repository and branch in `nuxt.config.ts` before publishing
from `/_studio`. Studio requires a server for authentication.

## Structure

```
content/                        # Markdown content
├── index.md                   # Homepage
├── 1.openssl/                 # OpenSSL command reference
├── 2.voice-ai/               # Voice AI development
├── 3.agents/                 # AI Agents documentation
├── 4.context-engineering/    # Context engineering guides
└── 999.syntax-reference/     # Markdown syntax reference
```

## Build

```bash
npm run build
```

The build checks rendered links, heading anchors, local images and prerendered
HTML and payloads against the paths in Nuxt Content's generated database. It
also checks both public search dumps, then writes a static sitemap for
`https://knowledge.akashpanchal.com`. Set `sitemap: false` in frontmatter to
omit a public page from the sitemap.

Both Docus collections are public. Keep unpublished material outside
`content/`. Hiding a page from navigation or the sitemap still leaves it
searchable. The build rejects records marked `draft: true` or `private: true`.

To check existing local output again after a build, run

```bash
node --input-type=module -e "import { checkDocs } from './scripts/check-docs.mjs'; checkDocs('.output/public')"
```

## License

MIT