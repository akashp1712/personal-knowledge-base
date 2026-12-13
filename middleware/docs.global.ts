// Docus queries the exact route path. Only normalize real documentation pages.
export default defineNuxtRouteMiddleware(async (to) => {
  if (to.meta.layout !== 'docs' || !to.path.endsWith('/') || to.path === '/') return

  const path = to.path.slice(0, -1)
  const page = await queryCollection('docs').path(path).select('path').first()
  if (page) {
    return navigateTo({ path: page.path, query: to.query, hash: to.hash }, { replace: true, redirectCode: 308 })
  }
})
