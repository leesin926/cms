import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ICmsSource, IParseSource, IIptvSource } from '@/types'
import { getStorage, setStorage } from '@/utils'
import { STORAGE_KEYS, DEFAULT_SOURCES, DEFAULT_PARSE_SOURCES } from '@/utils/constants'
import { setCurrentApi } from '@/api'

const CONFIG_VERSION = '1.0.0'

export const useSourceStore = defineStore('source', () => {
  const sources = ref<ICmsSource[]>([])
  const currentSource = ref<ICmsSource | null>(null)
  const parseSources = ref<IParseSource[]>([])
  const iptvSources = ref<IIptvSource[]>([])

  const activeSource = computed(() => currentSource.value || sources.value.find(s => s.isActive) || sources.value[0])
  const sourceCount = computed(() => sources.value.length)

  function initSources() {
    const savedVersion = getStorage<string>('cms_config_version')
    const savedSources = getStorage<ICmsSource[]>(STORAGE_KEYS.SOURCES)
    
    const shouldReset = !savedVersion || savedVersion !== CONFIG_VERSION || 
      (savedSources && savedSources.some(s => s.api.includes('example.com')))
    
    if (shouldReset || !savedSources || savedSources.length === 0) {
      console.log('[Source Store] Resetting to default sources')
      sources.value = DEFAULT_SOURCES
      setStorage(STORAGE_KEYS.SOURCES, sources.value)
      setStorage('cms_config_version', CONFIG_VERSION)
      
      currentSource.value = sources.value.find(s => s.isActive) || sources.value[0]
      setStorage(STORAGE_KEYS.CURRENT_SOURCE, currentSource.value)
    } else {
      sources.value = savedSources
      
      const savedCurrentSource = getStorage<ICmsSource>(STORAGE_KEYS.CURRENT_SOURCE)
      if (savedCurrentSource && !savedCurrentSource.api.includes('example.com')) {
        currentSource.value = savedCurrentSource
      } else {
        currentSource.value = sources.value.find(s => s.isActive) || sources.value[0]
        setStorage(STORAGE_KEYS.CURRENT_SOURCE, currentSource.value)
      }
    }
    
    if (activeSource.value) {
      setCurrentApi(activeSource.value.api)
    }
    
    const savedParseSources = getStorage<IParseSource[]>(STORAGE_KEYS.PARSE_SOURCES)
    if (savedParseSources && savedParseSources.length > 0) {
      parseSources.value = savedParseSources
    } else {
      parseSources.value = DEFAULT_PARSE_SOURCES
      setStorage(STORAGE_KEYS.PARSE_SOURCES, parseSources.value)
    }
    
    const savedIptvSources = getStorage<IIptvSource[]>(STORAGE_KEYS.IPTV_SOURCES)
    if (savedIptvSources && savedIptvSources.length > 0) {
      iptvSources.value = savedIptvSources
    }
  }

  function addSource(source: ICmsSource) {
    const exists = sources.value.find(s => s.api === source.api)
    if (exists) {
      uni.showToast({ title: '该资源站已存在', icon: 'none' })
      return false
    }
    
    const newSource: ICmsSource = {
      ...source,
      id: source.id || `source-${Date.now()}`,
      key: source.key || `source-${Date.now()}`,
      isActive: sources.value.length === 0,
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    
    sources.value.push(newSource)
    setStorage(STORAGE_KEYS.SOURCES, sources.value)
    
    if (sources.value.length === 1) {
      switchSource(newSource)
    }
    
    uni.showToast({ title: '添加成功', icon: 'success' })
    return true
  }

  function removeSource(api: string) {
    const index = sources.value.findIndex(s => s.api === api)
    if (index === -1) return
    
    const wasActive = sources.value[index].isActive
    sources.value.splice(index, 1)
    
    if (wasActive && sources.value.length > 0) {
      sources.value[0].isActive = true
      switchSource(sources.value[0])
    } else if (sources.value.length === 0) {
      currentSource.value = null
    }
    
    setStorage(STORAGE_KEYS.SOURCES, sources.value)
    uni.showToast({ title: '删除成功', icon: 'success' })
  }

  function switchSource(source: ICmsSource) {
    sources.value.forEach(s => {
      s.isActive = s.api === source.api
    })
    
    currentSource.value = source
    setCurrentApi(source.api)
    
    setStorage(STORAGE_KEYS.SOURCES, sources.value)
    setStorage(STORAGE_KEYS.CURRENT_SOURCE, source)
    
    uni.showToast({ title: `已切换到 ${source.name}`, icon: 'success' })
  }

  function updateSource(api: string, updates: Partial<ICmsSource>) {
    const source = sources.value.find(s => s.api === api)
    if (!source) return
    
    Object.assign(source, updates, { updatedAt: Date.now() })
    setStorage(STORAGE_KEYS.SOURCES, sources.value)
    
    if (currentSource.value?.api === api) {
      currentSource.value = source
      setStorage(STORAGE_KEYS.CURRENT_SOURCE, source)
    }
  }

  function clearSources() {
    sources.value = []
    currentSource.value = null
    setStorage(STORAGE_KEYS.SOURCES, [])
    setStorage(STORAGE_KEYS.CURRENT_SOURCE, null)
    uni.showToast({ title: '已清空', icon: 'success' })
  }

  return {
    sources,
    currentSource,
    activeSource,
    sourceCount,
    parseSources,
    iptvSources,
    initSources,
    addSource,
    removeSource,
    switchSource,
    updateSource,
    clearSources
  }
})
