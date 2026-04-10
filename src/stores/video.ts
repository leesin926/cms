import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { IVideoItem, ICategoryItem, ISearchResult } from '@/types'
import { getCurrentApi } from '@/api'

export const useVideoStore = defineStore('video', () => {
  const categories = ref<ICategoryItem[]>([])
  const currentCategory = ref<string>('')
  const videoList = ref<IVideoItem[]>([])
  const currentVideo = ref<IVideoItem | null>(null)
  const currentPage = ref<number>(1)
  const totalPages = ref<number>(1)
  const isLoading = ref<boolean>(false)
  const hasMore = computed(() => currentPage.value < totalPages.value)
  
  const playData = ref<{
    url: string
    title: string
    index: number
    from: string
    episodeName: string
  } | null>(null)

  async function fetchCategories() {
    try {
      const api = getCurrentApi()
      const result = await api.getCategories()
      console.log('[Store] Categories result:', result)
      categories.value = result
    } catch (error: any) {
      console.error('Failed to fetch categories:', error)
      const message = error?.message || '获取分类失败'
      uni.showToast({ 
        title: message.includes('HTML') ? '资源站地址错误或已失效' : message, 
        icon: 'none',
        duration: 3000
      })
    }
  }

  async function fetchVideoList(params: { t?: string; pg?: number; wd?: string } = {}) {
    if (isLoading.value) return
    
    isLoading.value = true
    try {
      const api = getCurrentApi()
      const result: ISearchResult = await api.getList({
        ac: 'list',
        t: params.t || currentCategory.value,
        pg: params.pg || 1,
        wd: params.wd
      })
      
      console.log('[Store] Video list result:', result)
      
      if (params.pg === 1 || params.pg === undefined) {
        videoList.value = result.list || []
      } else {
        videoList.value = [...videoList.value, ...(result.list || [])]
      }
      
      currentPage.value = typeof result.page === 'string' ? parseInt(result.page) : result.page
      totalPages.value = result.pagecount || 1
      
      console.log('[Store] Video list:', videoList.value.length, 'Page:', currentPage.value, 'Total:', totalPages.value)
    } catch (error: any) {
      console.error('Failed to fetch video list:', error)
      const message = error?.message || '获取列表失败'
      uni.showToast({ 
        title: message.includes('HTML') ? '资源站地址错误或已失效' : message, 
        icon: 'none',
        duration: 3000
      })
    } finally {
      isLoading.value = false
    }
  }

  async function fetchVideoDetail(vodId: string) {
    isLoading.value = true
    try {
      const api = getCurrentApi()
      const result = await api.getDetail({ ids: vodId })
      currentVideo.value = result.list?.[0] || null
      console.log('[Store] Video detail:', currentVideo.value)
    } catch (error: any) {
      console.error('Failed to fetch video detail:', error)
      const message = error?.message || '获取详情失败'
      uni.showToast({ 
        title: message.includes('HTML') ? '资源站地址错误或已失效' : message, 
        icon: 'none',
        duration: 3000
      })
      throw error
    } finally {
      isLoading.value = false
    }
  }

  function setCategory(categoryId: string) {
    currentCategory.value = categoryId
    currentPage.value = 1
    fetchVideoList({ t: categoryId, pg: 1 })
  }

  function loadMore() {
    if (hasMore.value && !isLoading.value) {
      fetchVideoList({ pg: currentPage.value + 1 })
    }
  }

  function refresh() {
    currentPage.value = 1
    fetchVideoList({ pg: 1 })
  }

  async function resetAndRefresh() {
    categories.value = []
    currentCategory.value = ''
    videoList.value = []
    currentVideo.value = null
    currentPage.value = 1
    totalPages.value = 1
    
    await fetchCategories()
    await fetchVideoList({ pg: 1 })
  }

  async function searchVideos(keyword: string, page: number = 1) {
    if (isLoading.value) return
    
    isLoading.value = true
    try {
      const api = getCurrentApi()
      const result: ISearchResult = await api.search(keyword, page)
      
      console.log('[Store] Search result:', result)
      
      if (page === 1) {
        videoList.value = result.list || []
      } else {
        videoList.value = [...videoList.value, ...(result.list || [])]
      }
      
      currentPage.value = typeof result.page === 'string' ? parseInt(result.page) : result.page
      totalPages.value = result.pagecount || 1
      
      console.log('[Store] Search results:', videoList.value.length, 'Page:', currentPage.value, 'Total:', totalPages.value)
    } catch (error: any) {
      console.error('Failed to search videos:', error)
      const message = error?.message || '搜索失败'
      uni.showToast({ 
        title: message.includes('HTML') ? '资源站地址错误或已失效' : message, 
        icon: 'none',
        duration: 3000
      })
    } finally {
      isLoading.value = false
    }
  }

  function setPlayData(data: { url: string; title: string; index: number; from: string; episodeName: string }) {
    playData.value = data
  }

  function clearPlayData() {
    playData.value = null
  }

  function getAllEpisodes(video: IVideoItem | null): Array<{ name: string; url: string }> {
    if (!video || !video.vod_play_url) {
      return []
    }
    
    const result: Array<{ name: string; url: string }> = []
    const sources = video.vod_play_url.split('$$$')
    
    // 获取第一个播放源的所有剧集
    if (sources.length > 0) {
      const episodes = sources[0].split('#').filter(Boolean)
      
      episodes.forEach(ep => {
        const parts = ep.split('$')
        const name = parts[0] || ''
        const url = parts.slice(1).join('$') || ''
        
        if (url) {
          result.push({ name, url })
        }
      })
    }
    
    return result
  }

  return {
    categories,
    currentCategory,
    videoList,
    currentVideo,
    currentPage,
    totalPages,
    isLoading,
    hasMore,
    playData,
    fetchCategories,
    fetchVideoList,
    fetchVideoDetail,
    setCategory,
    loadMore,
    refresh,
    resetAndRefresh,
    searchVideos,
    setPlayData,
    clearPlayData,
    getAllEpisodes
  }
})
