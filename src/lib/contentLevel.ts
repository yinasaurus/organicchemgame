import type { ContentLevelFilter } from '../data/types'
import { fromProgressLevel, toProgressLevel } from '../progress/types'
import { useProgressStore } from '../progress/progressStore'

const FILTER_KEY = 'chemlab_content_level'

export function loadContentLevelFilter(): ContentLevelFilter {
  try {
    const raw = localStorage.getItem(FILTER_KEY)
    if (raw === 'O' || raw === 'A' || raw === 'both') return raw
  } catch {
    /* ignore */
  }
  const exam = fromProgressLevel(useProgressStore.getState().progress.level)
  if (exam === 'a') return 'A'
  if (exam === 'o' || exam === 'n') return 'O'
  return 'both'
}

export function saveContentLevelFilter(filter: ContentLevelFilter) {
  try {
    localStorage.setItem(FILTER_KEY, filter)
  } catch {
    /* ignore */
  }
  if (filter === 'O') useProgressStore.getState().setLevel(toProgressLevel('o'))
  else if (filter === 'A') useProgressStore.getState().setLevel(toProgressLevel('a'))
}
