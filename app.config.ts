export default defineAppConfig({
  // Public source links also need to work in builds without a Git remote.
  github: { url: 'https://github.com/akashp1712/personal-knowledge-base' },
  seo: {
    title: 'Knowledge',
    titleTemplate: '%s - Knowledge',
  },
  header: {
    title: 'Knowledge',
  },
})
