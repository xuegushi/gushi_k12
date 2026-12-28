// hanzi-writer-data 笔顺数据加载器
// 默认加载源 cdn.jsdelivr.net 在国内不稳定，这里按顺序尝试国内可用的镜像

const DATA_VERSION = '2.0.1'

const MIRRORS = [
  'https://cdn.jsdmirror.com/npm/hanzi-writer-data@' + DATA_VERSION + '/',
  'https://cdn.jsdmirror.cn/npm/hanzi-writer-data@' + DATA_VERSION + '/',
  'https://cdn.jsdelivr.net.cn/npm/hanzi-writer-data@' + DATA_VERSION + '/',
  'https://fastly.jsdelivr.net/npm/hanzi-writer-data@' + DATA_VERSION + '/',
  'https://cdn.jsdelivr.net/npm/hanzi-writer-data@' + DATA_VERSION + '/',
]

const cache = new Map<string, any>()

function fetchWithTimeout(url: string, ms: number) {
  var controller = new AbortController()
  var timer = setTimeout(function() { controller.abort() }, ms)
  return fetch(url, { signal: controller.signal }).finally(function() { clearTimeout(timer) })
}

export function loadHanziCharData(char: string): Promise<any> {
  if (cache.has(char)) return Promise.resolve(cache.get(char))

  var encoded = encodeURIComponent(char)
  var index = 0

  var tryNext = function(): Promise<any> {
    if (index >= MIRRORS.length) return Promise.reject(new Error('Failed to load char data for ' + char))
    var url = MIRRORS[index++] + encoded + '.json'
    return fetchWithTimeout(url, 5000)
      .then(function(res) {
        if (!res.ok) throw new Error('HTTP ' + res.status)
        return res.json()
      })
      .then(function(data) {
        cache.set(char, data)
        return data
      })
      .catch(function() {
        return tryNext()
      })
  }

  return tryNext()
}
