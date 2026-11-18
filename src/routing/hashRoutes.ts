export type HashRoute =
  | { name: 'home' }
  | { name: 'about' }
  | { name: 'organic' }
  | { name: 'organicPuzzle'; puzzleId: string }
  | { name: 'lab' }

export function parseHash(hash = window.location.hash): HashRoute {
  const raw = hash.replace(/^#/, '').replace(/^\//, '')
  const parts = raw.split('/').filter(Boolean)
  if (parts.length === 0) return { name: 'home' }
  if (parts[0] === 'about') return { name: 'about' }
  if (parts[0] === 'lab') return { name: 'lab' }
  if (parts[0] === 'organic') {
    if (parts[1] === 'puzzle' && parts[2]) {
      return { name: 'organicPuzzle', puzzleId: decodeURIComponent(parts[2]) }
    }
    return { name: 'organic' }
  }
  return { name: 'home' }
}

export function hashFor(route: HashRoute): string {
  switch (route.name) {
    case 'home':
      return '#/'
    case 'about':
      return '#/about'
    case 'organic':
      return '#/organic'
    case 'organicPuzzle':
      return `#/organic/puzzle/${encodeURIComponent(route.puzzleId)}`
    case 'lab':
      return '#/lab'
  }
}

export function writeHash(route: HashRoute, replace = false) {
  const next = hashFor(route)
  if (window.location.hash === next) return
  if (replace) {
    const url = `${window.location.pathname}${window.location.search}${next}`
    window.history.replaceState(null, '', url)
  } else {
    window.location.hash = next
  }
}
