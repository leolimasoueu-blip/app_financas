'use client'

import { useState } from 'react'

function storageKey(type: 'income' | 'expense' | 'all') {
  return `custom_categories_${type}`
}

function readFromStorage(type: 'income' | 'expense'): string[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(storageKey(type)) || '[]')
  } catch {
    return []
  }
}

export function useCustomCategories(type: 'income' | 'expense') {
  const [custom, setCustom] = useState<string[]>(() => readFromStorage(type))

  function add(name: string): string | undefined {
    const trimmed = name.trim()
    if (!trimmed) return
    if (custom.map((c) => c.toLowerCase()).includes(trimmed.toLowerCase())) return trimmed
    const next = [...custom, trimmed]
    setCustom(next)
    localStorage.setItem(storageKey(type), JSON.stringify(next))
    return trimmed
  }

  function remove(name: string) {
    const next = custom.filter((c) => c !== name)
    setCustom(next)
    localStorage.setItem(storageKey(type), JSON.stringify(next))
  }

  return { custom, add, remove }
}

export function readAllCustomCategories(): string[] {
  const income = readFromStorage('income')
  const expense = readFromStorage('expense')
  return Array.from(new Set([...income, ...expense]))
}
