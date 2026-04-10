<template>
  <view class="index-page">
    <view class="source-selector" @click="showSourcePicker = true">
      <text class="source-label">当前源:</text>
      <text class="source-name">{{ activeSource?.name || '未选择' }}</text>
      <text class="source-arrow">▼</text>
    </view>

    <view class="search-bar" @click="handleSearch">
      <text class="search-icon">🔍</text>
      <text class="search-text">搜索影片</text>
    </view>

    <view class="category-scroll">
      <scroll-view 
        scroll-x 
        class="category-list"
        :scroll-left="scrollLeft"
        scroll-with-animation
        enable-flex
      >
        <view 
          v-for="item in categories" 
          :key="item.type_id"
          class="category-item"
          :class="{ active: String(currentCategory) === String(item.type_id) }"
          @click="handleCategoryClick(item.type_id)"
        >
          {{ item.type_name }}
        </view>
      </scroll-view>
    </view>

    <scroll-view 
      scroll-y 
      class="video-list-container"
      @scrolltolower="handleLoadMore"
      refresher-enabled
      :refresher-triggered="isRefreshing"
      @refresherrefresh="handleRefresh"
      refresher-background="#f5f5f5"
    >
      <skeleton-loading v-if="isFirstLoading" />
      
      <view v-else class="video-grid">
        <video-card 
          v-for="(video, index) in videoList" 
          :key="video.vod_id"
          :video="video"
          :style="{ animationDelay: `${index * 0.05}s` }"
          class="video-card-animated"
          @click="handleVideoClick"
        />
      </view>
      
      <view class="loading-tip" v-if="isLoading && !isFirstLoading">
        <view class="loading-spinner"></view>
        <text>加载中...</text>
      </view>
      
      <view class="no-more-tip" v-else-if="!hasMore && videoList.length > 0">
        <view class="no-more-line"></view>
        <text>已经到底了</text>
        <view class="no-more-line"></view>
      </view>
      
      <view class="empty-tip" v-if="!isLoading && videoList.length === 0 && !isFirstLoading">
        <text class="empty-icon">📭</text>
        <text class="empty-text">暂无数据</text>
      </view>
    </scroll-view>

    <view class="source-picker-modal" v-if="showSourcePicker" @click="showSourcePicker = false">
      <view class="modal-mask"></view>
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">选择资源站</text>
          <text class="modal-close" @click="showSourcePicker = false">×</text>
        </view>
        
        <scroll-view scroll-y class="source-list">
          <view 
            v-for="(source, index) in sources" 
            :key="index"
            class="source-item"
            :class="{ active: source.api === activeSource?.api }"
            @click="handleSwitchSource(source)"
          >
            <view class="source-main">
              <text class="source-name">{{ source.name }}</text>
              <text class="source-type">{{ source.type }}</text>
            </view>
            <text class="source-url">{{ source.api }}</text>
          </view>
          
          <view class="empty-tip" v-if="sources.length === 0">
            <text>暂无资源站</text>
            <text class="add-link" @click="handleAddSource">去添加</text>
          </view>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useVideoStore, useUserStore, useSourceStore } from '@/stores'
import { storeToRefs } from 'pinia'
import type { IVideoItem, ICmsSource } from '@/types'
import VideoCard from '@/components/video-card.vue'
import SkeletonLoading from '@/components/skeleton-loading.vue'

const videoStore = useVideoStore()
const userStore = useUserStore()
const sourceStore = useSourceStore()

const { categories, currentCategory, videoList, isLoading, hasMore } = storeToRefs(videoStore)
const { sources, activeSource } = storeToRefs(sourceStore)
const isRefreshing = ref(false)
const showSourcePicker = ref(false)
const scrollLeft = ref(0)
const isFirstLoading = ref(true)

onMounted(async () => {
  sourceStore.initSources()
  userStore.initUserData()
  
  await videoStore.fetchCategories()
  await videoStore.fetchVideoList()
  
  isFirstLoading.value = false
})

function handleSearch() {
  uni.navigateTo({ url: '/pages/search/search' })
}

function handleCategoryClick(categoryId: string | number) {
  videoStore.setCategory(String(categoryId))
  
  const index = categories.value.findIndex(c => c.type_id === categoryId)
  if (index > 0) {
    scrollLeft.value = (index - 1) * 100
  }
}

function handleLoadMore() {
  if (!isLoading.value && hasMore.value) {
    videoStore.loadMore()
  }
}

async function handleRefresh() {
  isRefreshing.value = true
  await videoStore.refresh()
  isRefreshing.value = false
}

function handleVideoClick(video: IVideoItem) {
  uni.navigateTo({ 
    url: `/pages/detail/detail?id=${video.vod_id}` 
  })
}

function handleSwitchSource(source: ICmsSource) {
  if (source.api === activeSource.value?.api) {
    showSourcePicker.value = false
    return
  }
  
  sourceStore.switchSource(source)
  showSourcePicker.value = false
  
  isFirstLoading.value = true
  videoStore.resetAndRefresh().finally(() => {
    isFirstLoading.value = false
  })
}

function handleAddSource() {
  showSourcePicker.value = false
  uni.navigateTo({ url: '/pages/source/source' })
}
</script>

<style scoped>
.index-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f5f5;
}

.source-selector {
  display: flex;
  align-items: center;
  padding: 20rpx 30rpx;
  margin: 20rpx 20rpx 0;
  background: #fff;
  border-radius: 12rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
  transition: all 0.3s;
}

.source-selector:active {
  transform: scale(0.98);
}

.source-label {
  font-size: 26rpx;
  color: #999;
  margin-right: 12rpx;
}

.source-name {
  flex: 1;
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
}

.source-arrow {
  font-size: 20rpx;
  color: #999;
  transition: transform 0.3s;
}

.search-bar {
  display: flex;
  align-items: center;
  padding: 20rpx 30rpx;
  margin: 20rpx;
  background: #fff;
  border-radius: 40rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
  transition: all 0.3s;
}

.search-bar:active {
  transform: scale(0.98);
}

.search-icon {
  font-size: 32rpx;
  margin-right: 16rpx;
}

.search-text {
  font-size: 28rpx;
  color: #999;
}

.category-scroll {
  background: #fff;
  margin-bottom: 20rpx;
  padding: 0 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

.category-list {
  white-space: nowrap;
  padding: 20rpx 0;
}

.category-list::-webkit-scrollbar {
  display: none;
}

.category-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 16rpx 32rpx;
  margin-right: 16rpx;
  font-size: 28rpx;
  color: #666;
  border-radius: 30rpx;
  background: #f5f5f5;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.category-item:last-child {
  margin-right: 20rpx;
}

.category-item.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  font-weight: 500;
  box-shadow: 0 4rpx 12rpx rgba(102, 126, 234, 0.4);
  transform: scale(1.05);
}

.video-list-container {
  flex: 1;
  height: 0;
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
  padding: 0 20rpx;
}

.video-card-animated {
  animation: fadeInUp 0.5s ease-out forwards;
  opacity: 0;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.loading-tip {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40rpx;
  font-size: 28rpx;
  color: #999;
}

.loading-spinner {
  width: 60rpx;
  height: 60rpx;
  border: 4rpx solid #f0f0f0;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 16rpx;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.no-more-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
  font-size: 24rpx;
  color: #999;
}

.no-more-line {
  flex: 1;
  height: 1rpx;
  background: #e0e0e0;
  margin: 0 20rpx;
}

.empty-tip {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 100rpx 40rpx;
}

.empty-icon {
  font-size: 80rpx;
  margin-bottom: 20rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
}

.source-picker-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.modal-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
}

.modal-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
  max-height: 70vh;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.modal-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.modal-close {
  font-size: 48rpx;
  color: #999;
  line-height: 1;
  transition: transform 0.3s;
}

.modal-close:active {
  transform: rotate(90deg);
}

.source-list {
  max-height: 60vh;
  padding: 20rpx;
}

.source-item {
  padding: 24rpx;
  margin-bottom: 16rpx;
  background: #f8f8f8;
  border-radius: 12rpx;
  border: 2rpx solid transparent;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.source-item:active {
  transform: scale(0.98);
}

.source-item.active {
  background: linear-gradient(135deg, #e8f4ff 0%, #f0e8ff 100%);
  border: 2rpx solid #667eea;
  box-shadow: 0 4rpx 12rpx rgba(102, 126, 234, 0.2);
}

.source-item.active .source-name {
  color: #667eea;
  font-weight: bold;
}

.source-main {
  display: flex;
  align-items: center;
  margin-bottom: 8rpx;
}

.source-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
  margin-right: 12rpx;
}

.source-type {
  font-size: 22rpx;
  color: #fff;
  background: #007AFF;
  padding: 4rpx 12rpx;
  border-radius: 10rpx;
}

.source-url {
  font-size: 24rpx;
  color: #999;
  word-break: break-all;
}

.add-link {
  display: block;
  margin-top: 16rpx;
  font-size: 28rpx;
  color: #007AFF;
  text-align: center;
}
</style>
