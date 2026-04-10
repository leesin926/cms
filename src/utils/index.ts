export function formatTime(timestamp: number): string {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour
  const month = 30 * day
  
  if (diff < minute) {
    return '刚刚'
  } else if (diff < hour) {
    return `${Math.floor(diff / minute)}分钟前`
  } else if (diff < day) {
    return `${Math.floor(diff / hour)}小时前`
  } else if (diff < month) {
    return `${Math.floor(diff / day)}天前`
  } else {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }
}

export function parsePlayUrl(playUrl: string, playFrom?: string): Array<{ from: string; list: Array<{ name: string; url: string }> }> {
  if (!playUrl) return []
  
  console.log('[parsePlayUrl] Input playUrl:', playUrl)
  console.log('[parsePlayUrl] Input playFrom:', playFrom)
  
  const result: Array<{ from: string; list: Array<{ name: string; url: string }> }> = []
  
  const sources = playUrl.split('$$$')
  const fromNames = playFrom ? playFrom.split('$$$') : []
  
  console.log('[parsePlayUrl] Sources count:', sources.length)
  console.log('[parsePlayUrl] From names:', fromNames)
  
  sources.forEach((source, index) => {
    const fromName = fromNames[index] || `播放源${index + 1}`
    const episodes = source.split('#').filter(Boolean)
    
    console.log(`[parsePlayUrl] Source ${index}:`, fromName)
    console.log(`[parsePlayUrl] Episodes count:`, episodes.length)
    console.log(`[parsePlayUrl] First 3 episodes:`, episodes.slice(0, 3))
    
    const list = episodes.map(ep => {
      const parts = ep.split('$')
      const name = parts[0] || ''
      const url = parts.slice(1).join('$') || ''
      
      if (!url) {
        console.warn(`[parsePlayUrl] Empty URL for episode:`, ep)
      }
      
      return { name, url }
    })
    
    result.push({ from: fromName, list })
  })
  
  console.log('[parsePlayUrl] Final result:', JSON.stringify(result, null, 2))
  
  return result
}

export function getStorage<T>(key: string): T | null {
  try {
    const value = uni.getStorageSync(key)
    return value ? JSON.parse(value) : null
  } catch {
    return null
  }
}

export function setStorage<T>(key: string, value: T): void {
  try {
    uni.setStorageSync(key, JSON.stringify(value))
  } catch (error) {
    console.error('Storage error:', error)
  }
}
