export function scrollWorkspaceToTop(behavior: ScrollBehavior = 'instant') {
  const options = { top: 0, left: 0, behavior }
  document.getElementById('workspace-scroll')?.scrollTo(options)
  window.scrollTo(options)
}
