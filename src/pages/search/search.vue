<template>
  <view class="search-page">
    <view class="search-header">
      <input 
        v-model="keyword"
        class="search-input"
        placeholder="搜索影片名称"
        confirm-type="search"
        @confirm="handleSearch"
      />
      <text class="search-btn" @click="handleSearch">搜索</text>
    </view>

    <scroll-view 
      v-if="searchResults.length > 0"
      scroll-y 
      class="result-container"
      @scrolltolower="handleLoadMore"
    >
      <view class="video-grid">
        <video-card 
          v-for="video in searchResults" 
          :key="video.vod_id"
          :video="video"
          @click="handleVideoClick"
        />
      </view>
      
      <view class="loading-tip" v-if="isLoading">
        <text>加载中...</text>
      </view>
    </scroll-view>

    <view class="empty-tip" v-else-if="hasSearched && !isLoading">
      <text>未找到相关内容</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useVideoStore } from '@/stores'
import { storeToRefs } from 'pinia'
import type { IVideoItem } from '@/types'
import VideoCard from '@/components/video-card.vue'

const videoStore = useVideoStore()
const { isLoading, hasMore } = storeToRefs(videoStore)

const keyword = ref('')
const searchResults = ref<IVideoItem[]>([])
const currentPage = ref(1)
const hasSearched = ref(false)
const categoryId = ref('')
const categoryName = ref('')

onMounted((options?: any) => {
  if (options?.categoryId) {
    categoryId.value = options.categoryId
    categoryName.value = options.categoryName || ''
    uni.setNavigationBarTitle({ title: categoryName.value })
    handleSearch()
  }
})

async function handleSearch() {
  if (!keyword.value && !categoryId.value) {
    uni.showToast({ title: '请输入搜索关键词', icon: 'none' })
    return
  }

  currentPage.value = 1
  searchResults.value = []
  hasSearched.value = true
  
  try {
    if (keyword.value) {
      await videoStore.searchVideos(keyword.value, 1)
    } else {
      await videoStore.fetchVideoList({
        t: categoryId.value,
        pg: 1
      })
    }
    searchResults.value = videoStore.videoList
  } catch (error) {
    console.error('Search failed:', error)
  }
}

async function handleLoadMore() {
  if (!hasMore.value || isLoading.value) return
  
  currentPage.value++
  
  if (keyword.value) {
    await videoStore.searchVideos(keyword.value, currentPage.value)
  } else {
    await videoStore.fetchVideoList({
      t: categoryId.value,
      pg: currentPage.value
    })
  }
  searchResults.value = videoStore.videoList
}

function handleVideoClick(video: IVideoItem) {
  uni.navigateTo({ 
    url: `/pages/detail/detail?id=${video.vod_id}` 
  })
}
</script>

<style  scoped>
.search-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.search-header {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background: #fff;
}

.search-input {
  flex: 1;
  height: 70rpx;
  padding: 0 30rpx;
  background: #f5f5f5;
  border-radius: 35rpx;
  font-size: 28rpx;
}

.search-btn {
  padding: 0 30rpx;
  font-size: 30rpx;
  color: #007AFF;
}

.result-container {
  height: calc(100vh - 110rpx);
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
  padding: 20rpx;
}

.loading-tip,
.empty-tip {
  padding: 100rpx 0;
  text-align: center;
  font-size: 28rpx;
  color: #999;
}
</style>
