import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { IFavoriteItem, IHistoryItem } from '@/types'
import { getStorage, setStorage } from '@/utils'
import { STORAGE_KEYS } from '@/utils/constants'

export const useUserStore = defineStore('user', () => {
  const favorites = ref<IFavoriteItem[]>([])
  const history = ref<IHistoryItem[]>([])

  const favoriteCount = computed(() => favorites.value.length)
  const historyCount = computed(() => history.value.length)

  function initUserData() {
    const savedFavorites = getStorage<IFavoriteItem[]>(STORAGE_KEYS.FAVORITES)
    const savedHistory = getStorage<IHistoryItem[]>(STORAGE_KEYS.HISTORY)
    
    if (savedFavorites) favorites.value = savedFavorites
    if (savedHistory) history.value = savedHistory
  }

  function addFavorite(item: IFavoriteItem) {
    const exists = favorites.value.find(f => f.vod_id === item.vod_id)
    if (!exists) {
      favorites.value.unshift(item)
      setStorage(STORAGE_KEYS.FAVORITES, favorites.value)
    }
  }

  function removeFavorite(vodId: string | number) {
    const index = favorites.value.findIndex(f => f.vod_id === vodId)
    if (index > -1) {
      favorites.value.splice(index, 1)
      setStorage(STORAGE_KEYS.FAVORITES, favorites.value)
    }
  }

  function isFavorite(vodId: string | number): boolean {
    return favorites.value.some(f => f.vod_id === vodId)
  }

  function addHistory(item: IHistoryItem) {
    const exists = history.value.findIndex(h => h.vod_id === item.vod_id)
    if (exists > -1) {
      history.value.splice(exists, 1)
    }
    
    history.value.unshift(item)
    
    if (history.value.length > 100) {
      history.value = history.value.slice(0, 100)
    }
    
    setStorage(STORAGE_KEYS.HISTORY, history.value)
  }

  function clearHistory() {
    history.value = []
    setStorage(STORAGE_KEYS.HISTORY, history.value)
    uni.showToast({ title: '已清空', icon: 'success' })
  }

  function getHistoryProgress(vodId: string | number): IHistoryItem | null {
    return history.value.find(h => h.vod_id === vodId) || null
  }

  return {
    favorites,
    history,
    favoriteCount,
    historyCount,
    initUserData,
    addFavorite,
    removeFavorite,
    isFavorite,
    addHistory,
    clearHistory,
    getHistoryProgress
  }
})
