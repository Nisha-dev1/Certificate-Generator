import { Template } from '../types'

const KEY = 'cg.templates.v1'

export function saveTemplates(t: Template[]) {
  localStorage.setItem(KEY, JSON.stringify(t))
}

export function loadTemplates(): Template[] {
  const raw = localStorage.getItem(KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as Template[]
  } catch (e) {
    console.error('Failed to parse templates from storage', e)
    return []
  }
}
