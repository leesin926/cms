<template>
  <view class="detail-page">
    <view class="loading-container" v-if="!video && isLoading">
      <text class="loading-text">加载中...</text>
    </view>
    
    <view class="error-container" v-else-if="!video && !isLoading">
      <text class="error-text">加载失败</text>
      <button class="retry-btn" @click="handleRetry">重试</button>
    </view>
    
    <view class="detail-content" v-else-if="video">
      <view class="detail-header">
        <image 
          class="detail-poster" 
          :src="video.vod_pic" 
          mode="aspectFill"
          lazy-load
        />
        <view class="detail-info">
          <text class="detail-name">{{ video.vod_name }}</text>
          <text class="detail-remarks">{{ video.vod_remarks || '暂无更新' }}</text>
          <text class="detail-meta">年份: {{ video.vod_year || '未知' }}</text>
          <text class="detail-meta">地区: {{ video.vod_area || '未知' }}</text>
          <text class="detail-score" v-if="video.vod_score">评分: {{ video.vod_score }}</text>
        </view>
      </view>

      <view class="detail-actions">
        <view 
          class="action-btn" 
          :class="{ active: isFavorited }"
          hover-class="action-btn-hover"
          @tap.stop="handleFavorite"
        >
          <text class="action-icon">{{ isFavorited ? '❤️' : '🤍' }}</text>
          <text class="action-text">{{ isFavorited ? '已收藏' : '收藏' }}</text>
        </view>
        <view 
          class="action-btn" 
          hover-class="action-btn-hover"
          @tap.stop="handleContinuePlay"
        >
          <text class="action-icon">▶️</text>
          <text class="action-text">继续播放</text>
        </view>
      </view>

      <view class="detail-section">
        <text class="section-title">导演</text>
        <text class="section-content">{{ video.vod_director || '未知' }}</text>
      </view>

      <view class="detail-section">
        <text class="section-title">演员</text>
        <text class="section-content">{{ video.vod_actor || '未知' }}</text>
      </view>

      <view class="detail-section">
        <text class="section-title">简介</text>
        <text class="section-content">{{ video.vod_content || '暂无简介' }}</text>
      </view>

      <view class="episode-section" v-if="playSources.length > 0">
        <text class="section-title">播放源</text>
        <view class="source-tabs">
          <view 
            v-for="(source, index) in playSources" 
            :key="index"
            class="source-tab"
            :class="{ active: currentSourceIndex === index }"
            @click="currentSourceIndex = index"
          >
            {{ source.from }}
          </view>
        </view>

        <scroll-view scroll-y class="episode-list">
          <view class="episode-grid">
            <view 
              v-for="(ep, epIndex) in currentEpisodes" 
              :key="epIndex"
              class="episode-item"
              :class="{ active: historyIndex === epIndex }"
              @click="handlePlayEpisode(epIndex)"
            >
              {{ ep.name }}
            </view>
          </view>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useVideoStore, useUserStore } from '@/stores'
import { storeToRefs } from 'pinia'
import { parsePlayUrl } from '@/utils'

const videoStore = useVideoStore()
const userStore = useUserStore()
const { currentVideo: video, isLoading } = storeToRefs(videoStore)

const currentSourceIndex = ref(0)
const historyIndex = ref(-1)

const playSources = computed(() => {
  if (!video.value?.vod_play_url) {
    console.log('[Detail] No vod_play_url')
    return []
  }
  
  console.log('[Detail] ========== Raw Play URL ==========')
  console.log('[Detail] vod_play_url:', video.value.vod_play_url)
  console.log('[Detail] vod_play_from:', video.value.vod_play_from)
  console.log('[Detail] ==============================')
  
  const result = parsePlayUrl(video.value.vod_play_url, video.value.vod_play_from)
  console.log('[Detail] Parsed playSources:', JSON.stringify(result, null, 2))
  
  return result
})

const currentEpisodes = computed(() => {
  return playSources.value[currentSourceIndex.value]?.list || []
})

const isFavorited = computed(() => {
  return video.value ? userStore.isFavorite(video.value.vod_id) : false
})

onLoad((options) => {
  console.log('[Detail Page] onLoad options:', options)
  
  if (options?.id) {
    loadVideoDetail(options.id)
  } else {
    console.error('[Detail Page] No video id provided')
    uni.showToast({
      title: '参数错误',
      icon: 'none'
    })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  }
})

async function loadVideoDetail(id: string) {
  try {
    await videoStore.fetchVideoDetail(id)
    
    const history = userStore.getHistoryProgress(id)
    if (history) {
      historyIndex.value = history.play_index
    }
  } catch (error) {
    console.error('[Detail Page] Load error:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  }
}

function handleRetry() {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = (currentPage as any).options || (currentPage as any).$page?.options
  
  if (options?.id) {
    loadVideoDetail(options.id)
  }
}

function handleFavorite() {
  console.log('[Detail] handleFavorite called')
  
  if (!video.value) {
    console.error('[Detail] No video data')
    uni.showToast({
      title: '数据加载中',
      icon: 'none'
    })
    return
  }
  
  console.log('[Detail] isFavorited:', isFavorited.value)
  console.log('[Detail] video.vod_id:', video.value.vod_id)
  
  if (isFavorited.value) {
    userStore.removeFavorite(video.value.vod_id)
    uni.showToast({
      title: '已取消收藏',
      icon: 'success'
    })
  } else {
    userStore.addFavorite({
      vod_id: video.value.vod_id,
      vod_name: video.value.vod_name,
      vod_pic: video.value.vod_pic,
      vod_remarks: video.value.vod_remarks,
      add_time: Date.now()
    })
    uni.showToast({
      title: '收藏成功',
      icon: 'success'
    })
  }
}

function handleContinuePlay() {
  console.log('[Detail] handleContinuePlay called')
  console.log('[Detail] historyIndex:', historyIndex.value)
  console.log('[Detail] currentEpisodes length:', currentEpisodes.value.length)
  
  if (currentEpisodes.value.length === 0) {
    uni.showToast({
      title: '暂无播放源',
      icon: 'none'
    })
    return
  }
  
  const index = historyIndex.value >= 0 ? historyIndex.value : 0
  handlePlayEpisode(index)
}

function handlePlayEpisode(index: number) {
  const episode = currentEpisodes.value[index]
  if (!episode || !video.value) return
  
  console.log('[Detail] ========== Set Play Data ==========')
  console.log('[Detail] currentEpisodes:', JSON.stringify(currentEpisodes.value, null, 2))
  console.log('[Detail] episode index:', index)
  console.log('[Detail] episode:', JSON.stringify(episode, null, 2))
  console.log('[Detail] video:', JSON.stringify({
    vod_id: video.value.vod_id,
    vod_name: video.value.vod_name,
    vod_pic: video.value.vod_pic
  }, null, 2))
  console.log('[Detail] index:', index)
  console.log('[Detail] from:', playSources.value[currentSourceIndex.value].from)
  
  if (!episode.url) {
    console.error('[Detail] Episode URL is empty!')
    console.error('[Detail] Full episode data:', episode)
    uni.showToast({
      title: '播放地址为空',
      icon: 'none'
    })
    return
  }
  
  const playDataInfo = {
    url: episode.url,
    title: video.value.vod_name,
    index: index,
    from: playSources.value[currentSourceIndex.value].from,
    episodeName: `第${index + 1}集`
  }
  
  console.log('[Detail] playData to set:', JSON.stringify(playDataInfo, null, 2))
  console.log('[Detail] ==============================')
  
  videoStore.setPlayData(playDataInfo)
  
  uni.navigateTo({ 
    url: '/pages/play/play'
  })
}
</script>

<style scoped>
.detail-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.loading-container,
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 40rpx;
}

.loading-text {
  font-size: 28rpx;
  color: #999;
}

.error-text {
  font-size: 28rpx;
  color: #999;
  margin-bottom: 20rpx;
}

.retry-btn {
  padding: 16rpx 48rpx;
  background: #007AFF;
  color: #fff;
  border: none;
  border-radius: 8rpx;
  font-size: 28rpx;
}

.detail-content {
  position: relative;
  z-index: 1;
  padding: 20rpx;
}

.detail-header {
  display: flex;
  padding: 20rpx;
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
}

.detail-poster {
  width: 200rpx;
  height: 280rpx;
  border-radius: 8rpx;
  margin-right: 20rpx;
}

.detail-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
}

.detail-name {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

.detail-remarks {
  font-size: 28rpx;
  color: #007AFF;
}

.detail-meta {
  font-size: 24rpx;
  color: #666;
}

.detail-score {
  font-size: 28rpx;
  color: #FF9500;
  font-weight: bold;
}

.detail-actions {
  display: flex;
  gap: 20rpx;
  margin-bottom: 20rpx;
}

.action-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24rpx 20rpx;
  background: #fff;
  border-radius: 12rpx;
  transition: all 0.2s;
  cursor: pointer;
}

.action-btn.active {
  background: #FFF0F0;
}

.action-btn-hover {
  transform: scale(0.95);
  opacity: 0.8;
}

.action-icon {
  font-size: 40rpx;
  margin-bottom: 8rpx;
}

.action-text {
  font-size: 24rpx;
  color: #666;
}

.detail-section {
  background: #fff;
  padding: 20rpx;
  border-radius: 12rpx;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 16rpx;
  display: block;
}

.section-content {
  font-size: 26rpx;
  color: #666;
  line-height: 1.6;
}

.episode-section {
  background: #fff;
  padding: 20rpx;
  border-radius: 12rpx;
  margin-bottom: 20rpx;
}

.source-tabs {
  display: flex;
  gap: 16rpx;
  margin-bottom: 20rpx;
  overflow-x: auto;
}

.source-tab {
  padding: 12rpx 24rpx;
  background: #f5f5f5;
  border-radius: 20rpx;
  font-size: 26rpx;
  color: #666;
  white-space: nowrap;
}

.source-tab.active {
  background: #007AFF;
  color: #fff;
}

.episode-list {
  max-height: 600rpx;
}

.episode-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16rpx;
}

.episode-item {
  padding: 16rpx 0;
  text-align: center;
  background: #f5f5f5;
  border-radius: 8rpx;
  font-size: 24rpx;
  color: #666;
  transition: all 0.2s;
}

.episode-item:active {
  transform: scale(0.95);
  background: #e8e8e8;
}

.episode-item.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}
</style>
