import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Footprints, MapPin, ChevronDown } from 'lucide-react'
import { LOCATION_TYPES, typeMeta, totalEntries, getPoetStory, type FootprintPhase, type FootprintEntry } from '../lib/poetStories'

const ROUTE_COLS = 4

export default function PoetFootprintsDetail() {
  var params = useParams()
  var navigate = useNavigate()
  var poetName = decodeURIComponent(params.name || '')
  var story = useMemo(function() { return getPoetStory(poetName) }, [poetName])

  var [typeFilter, setTypeFilter] = useState('all')
  var [expandedKey, setExpandedKey] = useState<string | null>(null)
  var [openPoemKey, setOpenPoemKey] = useState<string | null>(null)

  if (!story) {
    return (
      <div className="page-enter max-w-3xl mx-auto">
        <div className="flex items-center gap-2 mb-4">
          <button onClick={function() { navigate('/games/poet-footprints') }}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h1 className="text-lg font-bold">诗人足迹</h1>
        </div>
        <div className="rounded-2xl border bg-card py-16 text-center text-sm text-muted-foreground">
          该诗人的足迹数据暂缺
        </div>
      </div>
    )
  }

  var storyName = story.n
  var phases = story.p
  var stations = totalEntries(story)

  var typeCounts: Record<string, number> = {}
  phases.forEach(function(ph) {
    ph.es.forEach(function(e) {
      var t = e.loc?.t || 'travel'
      typeCounts[t] = (typeCounts[t] || 0) + 1
    })
  })

  var visiblePhases = phases
    .map(function(ph) {
      return { ...ph, es: ph.es.filter(function(e) { return typeFilter === 'all' || (e.loc?.t || 'travel') === typeFilter }) }
    })
    .filter(function(ph) { return ph.es.length > 0 })

  var routePlaces = (story.s.rt || '')
    .split('→')
    .map(function(s) { return s.replace(/（[^）]*）/g, '').trim() })
    .filter(Boolean)

  var routeRows: string[][] = []
  for (var i = 0; i < routePlaces.length; i += ROUTE_COLS) {
    routeRows.push(routePlaces.slice(i, i + ROUTE_COLS))
  }

  var statCells = [
    { label: '足迹省份', value: story.s.pv || null },
    { label: '到过州县', value: story.s.co || null },
    { label: '足迹站点', value: stations || null },
    { label: '跨越年数', value: story.s.yr || null },
  ].filter(function(c) { return c.value != null })

  var years = story.b ? `${story.b}${story.e ? ` – ${story.e}` : ' 之后'}` : ''

  var renderEntry = function(phase: FootprintPhase, entry: FootprintEntry, idx: number) {
    var key = phase.n + '_' + idx
    var meta = typeMeta(entry.loc?.t)
    var detail = entry.d || ''
    var canExpand = detail.length > 100
    var expanded = expandedKey === key
    var poems = entry.pm || []
    return (
      <div key={key} className="flex gap-2">
        <div className="flex w-4 shrink-0 flex-col items-center">
          <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: meta.color }} />
          {idx < phase.es.length - 1 && <span className="mt-1 w-px flex-1 bg-border" />}
        </div>
        <div className="min-w-0 flex-1 pb-4">
          <div className="flex items-baseline gap-2 text-xs">
            <span className="font-semibold" style={{ color: phase.c }}>{entry.y}年</span>
            {entry.a != null && <span className="text-muted-foreground">{entry.a}岁</span>}
            <span className="font-medium" style={{ color: meta.color }}>{meta.label}</span>
          </div>
          {entry.loc?.h && (
            <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{entry.loc.h}{entry.loc.m ? ' · ' + entry.loc.m : ''}</span>
            </div>
          )}
          <div className="mt-1 text-sm font-medium">{entry.ev}</div>
          {detail && (
            <p className={'mt-1 text-xs leading-relaxed text-muted-foreground break-words ' + (canExpand && !expanded ? 'line-clamp-3' : '')}>
              {detail}
            </p>
          )}
          {canExpand && (
            <button onClick={function() { setExpandedKey(expanded ? null : key) }}
              className="mt-1 inline-flex items-center gap-0.5 text-xs text-primary hover:underline cursor-pointer">
              {expanded ? '收起' : '展开详情'}
              <ChevronDown className={'h-3 w-3 transition-transform ' + (expanded ? 'rotate-180' : '')} />
            </button>
          )}
          {poems.length > 0 && (
            <div className="mt-2 space-y-1.5">
              {poems.map(function(pm, j) {
                var poemKey = key + '_' + j
                var isOpen = openPoemKey === poemKey
                return (
                  <div key={poemKey}
                    onClick={function() { setOpenPoemKey(isOpen ? null : poemKey) }}
                    className="rounded-lg border bg-muted/40 px-2.5 py-1.5 cursor-pointer hover:bg-muted/60 transition-colors">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium">《{pm.t}》</span>
                      <ChevronDown className={'h-3 w-3 shrink-0 text-muted-foreground transition-transform ' + (isOpen ? 'rotate-180' : '')} />
                    </div>
                    {isOpen && (
                      <div className="mt-1.5 space-y-0.5">
                        {pm.l.map(function(line, k) {
                          return <p key={k} className="font-poem text-sm leading-relaxed">{line}</p>
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="page-enter max-w-3xl mx-auto space-y-4">
      <div className="flex items-center gap-2">
        <button onClick={function() { navigate('/games/poet-footprints') }}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <Footprints className="h-5 w-5 text-primary" />
        <h1 className="text-lg font-bold flex-1">{story.n}的足迹</h1>
      </div>

      {/* 诗人头部 */}
      <div className="rounded-2xl border bg-gradient-to-br from-primary/10 via-card to-card p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 to-orange-50 dark:from-amber-900/30 dark:to-orange-900/20 text-2xl font-bold font-poem text-amber-700 dark:text-amber-300">
            {story.n.slice(0, 1)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2">
              <h2 className="text-2xl font-bold font-poem">{story.n}</h2>
              {story.d && <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs text-primary">{story.d}</span>}
            </div>
            {years && <p className="mt-1 text-sm text-muted-foreground">{years}</p>}
            <p className="mt-0.5 text-xs text-muted-foreground">
              一生 {stations} 站足迹 · {phases.length} 个阶段
            </p>
          </div>
        </div>
        {story.pr && <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{story.pr}</p>}
      </div>

      {/* 行迹路线 */}
      {routePlaces.length > 1 && (
        <div className="rounded-2xl border bg-card p-5">
          <div className="flex items-baseline justify-between mb-3">
            <h3 className="text-sm font-semibold">行迹路线</h3>
            <span className="text-xs text-muted-foreground">共 {routePlaces.length} 站</span>
          </div>
          <div>
            {routeRows.map(function(row, r) {
              var rtl = r % 2 === 1
              return (
                <div key={r}>
                  <div className="grid grid-cols-4 items-center" style={rtl ? { direction: 'rtl' } : undefined}>
                    {row.map(function(place, i) {
                      return (
                        <div key={i} className="relative flex min-w-0 items-center justify-center px-1" style={{ direction: 'ltr' }}>
                          <span className="max-w-full truncate rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">{place}</span>
                          {i < row.length - 1 && (
                            <span className={'absolute top-1/2 -translate-y-1/2 text-xs text-muted-foreground/50 ' + (rtl ? 'left-[-4px]' : 'right-[-4px]')}>
                              {rtl ? '←' : '→'}
                            </span>
                          )}
                        </div>
                      )
                    })}
                  </div>
                  {r < routeRows.length - 1 && (
                    <div className="grid h-6 grid-cols-4">
                      {Array.from({ length: ROUTE_COLS }).map(function(_, c) {
                        var active = c === (rtl ? 0 : ROUTE_COLS - 1)
                        return (
                          <div key={c} className="flex items-center justify-center">
                            {active && (
                              <div className="flex flex-col items-center">
                                <span className="h-2.5 w-px bg-border" />
                                <ChevronDown className="h-3 w-3 -mt-1.5 text-muted-foreground/50" />
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* 足迹统计 */}
      {(statCells.length > 0 || story.s.st.length > 0) && (
        <div className="rounded-2xl border bg-card p-5">
          {statCells.length > 0 && (
            <div className="grid grid-cols-4 gap-2">
              {statCells.map(function(c) {
                return (
                  <div key={c.label} className="flex flex-col items-center">
                    <span className="text-xl font-bold">{c.value}</span>
                    <span className="mt-0.5 text-xs text-muted-foreground">{c.label}</span>
                  </div>
                )
              })}
            </div>
          )}
          {story.s.st.length > 0 && (
            <div className="mt-4 border-t pt-3">
              <p className="text-xs text-muted-foreground mb-2">定居之地</p>
              <div className="flex flex-wrap gap-2">
                {story.s.st.map(function(place) {
                  return (
                    <span key={place} className="rounded-md bg-primary/10 px-2.5 py-1 text-xs text-primary">{place}</span>
                  )
                })}
              </div>
            </div>
          )}
          <p className="mt-3 text-[11px] text-muted-foreground/70">根据互联网信息整理，仅供参考</p>
        </div>
      )}

      {/* 足迹类型筛选 */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button onClick={function() { setTypeFilter('all') }}
          className={'shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors cursor-pointer ' + (typeFilter === 'all' ? 'bg-primary/10 border-primary/30 text-primary font-medium' : 'bg-card text-muted-foreground hover:text-foreground')}>
          全部 {stations}
        </button>
        {Object.keys(LOCATION_TYPES).filter(function(t) { return typeCounts[t] }).map(function(t) {
          var active = typeFilter === t
          return (
            <button key={t} onClick={function() { setTypeFilter(active ? 'all' : t) }}
              className={'shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors cursor-pointer ' + (active ? 'bg-primary/10 border-primary/30 text-primary font-medium' : 'bg-card text-muted-foreground hover:text-foreground')}>
              <span className="h-2 w-2 rounded-full" style={{ background: LOCATION_TYPES[t].color }} />
              {LOCATION_TYPES[t].label} {typeCounts[t]}
            </button>
          )
        })}
      </div>

      {/* 阶段时间线 */}
      {visiblePhases.length === 0 ? (
        <div className="rounded-2xl border bg-card py-12 text-center text-sm text-muted-foreground">该类型下暂无足迹</div>
      ) : (
        visiblePhases.map(function(phase) {
          var showDesc = phase.ds && phase.ds !== `${storyName}的生平`
          return (
            <div key={phase.n} className="rounded-2xl border bg-card p-5">
              <div className="flex gap-3 mb-4">
                <span className="h-7 w-1 shrink-0 rounded-full" style={{ background: phase.c }} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-sm font-bold">{phase.n}</h3>
                    {phase.per && <span className="text-xs text-muted-foreground">{phase.per}</span>}
                    <span className="ml-auto shrink-0 text-xs text-muted-foreground">{phase.es.length} 站</span>
                  </div>
                  {showDesc && <p className="mt-1 text-xs text-muted-foreground">{phase.ds}</p>}
                </div>
              </div>
              {phase.es.map(function(entry, idx) { return renderEntry(phase, entry, idx) })}
            </div>
          )
        })
      )}

      <p className="pb-4 text-center text-xs text-muted-foreground/70">足迹数据持续整理中</p>
    </div>
  )
}
