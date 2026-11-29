import { useState } from 'react'

export type Appearance = 'automatic' | 'light' | 'dark'

const storageKey = 'maytu.appearance'

function readAppearance(): Appearance {
  try {
    const stored = window.localStorage.getItem(storageKey)
    return stored === 'light' || stored === 'dark' ? stored : 'automatic'
  } catch {
    return 'automatic'
  }
}

export function useAppearance() {
  const [appearance, setAppearance] = useState(readAppearance)

  function changeAppearance(value: Appearance) {
    setAppearance(value)
    try {
      window.localStorage.setItem(storageKey, value)
    } catch {
      // The preference still applies for this visit if storage is unavailable.
    }
  }

  return { appearance, changeAppearance }
}
