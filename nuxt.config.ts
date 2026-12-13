export default defineNuxtConfig({
  docus: { assistant: { enabled: false } },
  icon: {
    clientBundle: {
      scan: { globInclude: ['content/**/*.{md,yml}', 'content/**/.navigation.yml'] },
      // Docus and Nuxt UI also choose icons dynamically, outside the Markdown.
      icons: [
        'lucide:alert-circle', 'lucide:arrow-up-right', 'lucide:chevron-down',
        'lucide:circle-alert', 'lucide:copy', 'lucide:check', 'lucide:folder',
        'lucide:folder-open', 'lucide:lightbulb', 'lucide:moon', 'lucide:pen',
        'lucide:search', 'lucide:sun', 'lucide:terminal', 'lucide:triangle-alert',
        'lucide:menu', 'lucide:x', 'lucide:arrow-up', 'lucide:arrow-down',
        'lucide:corner-down-left', 'simple-icons:github', 'simple-icons:nuxtdotjs',
        ...['bun', 'css', 'markdown', 'node', 'npm', 'nuxt', 'pnpm', 'tsconfig',
          'typescript', 'vue', 'yarn'].map(type => `vscode-icons:file-type-${type}`)
      ]
    }
  },
  nitro: {
    prerender: { failOnError: true }
  },
  hooks: {
    async 'nitro:build:public-assets'(nitro) {
      const { checkDocs, writeSitemap } = await import('./scripts/check-docs.mjs')
      const { publicDir } = nitro.options.output
      writeSitemap(publicDir, checkDocs(publicDir))
    }
  },
  // Bundle both Nuxt’s generated async-context import and its bare import together.
  vite: { ssr: { noExternal: ['unctx'] } },
  routeRules: {
    '/_studio': { prerender: false, headers: { 'cache-control': 'private, no-store' } },
    '/__nuxt_studio/**': { prerender: false, headers: { 'cache-control': 'private, no-store' } }
  },
  modules: [
    '@nuxt/content',
    'nuxt-studio'
  ],
  
  studio: {
    // Studio admin route (default: '/_studio')
    route: '/_studio',
    
    // Git repository configuration (owner and repo are required)
    repository: {
      provider: 'github', // 'github' or 'gitlab'
      owner: 'akashp1712', // your GitHub/GitLab username or organization
      repo: 'personal-knowledge-base', // your repository name
      branch: 'main', // the branch to commit to (default: main)
    }
  }
})