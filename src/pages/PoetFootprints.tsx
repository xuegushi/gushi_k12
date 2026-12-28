import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Footprints, Search, X, ChevronRight } from 'lucide-react'
import { POET_STORIES, totalEntries } from '../lib/poetStories'

export default function PoetFootprints() {
  var navigate = useNavigate()
  var [query, setQuery] = useState('')

  var keyword = query.trim()
  var filtered = useMemo(function() {
    if (!keyword) return POET_STORIES
    return POET_STORIES.filter(function(p) {
      return p.n.includes(keyword) || (p.d || '').includes(keyword)
    })
  }, [keyword])

  return (
    <div className="page-enter max-w-3xl mx-auto">
      <div className="flex items-center gap-2 mb-4">
        <button onClick={function() { navigate('/games') }}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <Footprints className="h-5 w-5 text-primary" />
        <h1 className="text-lg font-bold flex-1">诗人足迹</h1>
      </div>

      <div className="rounded-2xl border bg-gradient-to-br from-primary/10 via-card to-card p-5 mb-4">
        <h2 className="text-lg font-bold font-poem">诗人足迹地图</h2>
        <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
          读万卷书，行万里路。沿着诗人一生的足迹，看他们在哪里出生、游历、定居、写诗。
        </p>
      </div>

      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={function(e) { setQuery(e.target.value) }}
          placeholder="搜索诗人 / 朝代"
          className="w-full pl-9 pr-9 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
        />
        {query && (
          <button onClick={function() { setQuery('') }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <p className="text-xs text-muted-foreground mb-2 px-1">
        {keyword ? `找到 ${filtered.length} 位诗人` : `共 ${filtered.length} 位诗人 · 1-9 年级诗词作者`}
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border bg-card py-16 text-center text-sm text-muted-foreground">
          {keyword ? '没有找到「' + keyword + '」相关诗人' : '暂无足迹数据'}
        </div>
      ) : (
        <div className="rounded-2xl border bg-card overflow-hidden divide-y divide-border/60">
          {filtered.map(function(story) {
            var stations = totalEntries(story)
            return (
              <button key={story.n}
                onClick={function() { navigate('/games/poet-footprints/' + encodeURIComponent(story.n)) }}
                className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/40 transition-colors cursor-pointer">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-100 to-orange-50 dark:from-amber-900/30 dark:to-orange-900/20 text-amber-700 dark:text-amber-300 font-poem text-lg font-bold">
                  {story.n.slice(0, 1)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-semibold truncate">{story.n}</span>
                    {story.d && <span className="text-xs text-muted-foreground shrink-0">{story.d}</span>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {story.pr || `足迹 ${stations} 站`}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <span className="text-xs text-muted-foreground">{stations} 站</span>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/60" />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
