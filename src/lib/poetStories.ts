import raw from '../data/poetStories.json'

export interface FootprintLocation {
  h: string
  m: string
  pv: string
  t: string
}

export interface FootprintPoem {
  t: string
  l: string[]
}

export interface FootprintEntry {
  y: number
  a: number
  loc: FootprintLocation | null
  ev: string
  d: string
  pm?: FootprintPoem[]
}

export interface FootprintPhase {
  n: string
  sub: string
  per: string
  c: string
  ds: string
  es: FootprintEntry[]
}

export interface FootprintStats {
  pv: number
  co: number
  mt: number
  rv: number
  pm: number
  yr: number
  st: string[]
  rt: string
}

export interface PoetStory {
  n: string
  d: string
  b: number | null
  e: number | null
  pr: string
  pv: number
  s: FootprintStats
  p: FootprintPhase[]
}

export const POET_STORIES = raw as unknown as PoetStory[]

export const LOCATION_TYPES: Record<string, { label: string; color: string }> = {
  birthplace: { label: '出生', color: '#f43f5e' },
  residence: { label: '定居', color: '#3b82f6' },
  capital: { label: '都城', color: '#f59e0b' },
  travel: { label: '游历', color: '#10b981' },
  exile: { label: '贬谪', color: '#ef4444' },
  meeting: { label: '会面', color: '#8b5cf6' },
  death: { label: '卒于', color: '#6b7280' },
}

export function typeMeta(type?: string | null) {
  return LOCATION_TYPES[type || 'travel'] || { label: '足迹', color: '#6b7280' }
}

export function totalEntries(story: PoetStory) {
  return story.p.reduce(function(sum, ph) { return sum + ph.es.length }, 0)
}

export function getPoetStory(name: string) {
  return POET_STORIES.find(function(s) { return s.n === name }) || null
}
