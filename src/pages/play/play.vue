<template>
  <view class="play-page">
    <view class="video-container" :style="{ height: isFullscreen ? '100vh' : '422rpx' }">
      <enhanced-video-player
        v-if="playUrl"
        ref="playerRef"
        :src="playUrl"
        :title="title"
        :episode-name="episodeName"
        :initial-time="playTime"
        :autoplay="true"
        :has-prev-episode="hasPrevEpisode"
        :has-next-episode="hasNextEpisode"
        video-id="main-video"
        @timeupdate="handleTimeUpdate"
        @ended="handleEnded"
        @speedchange="handleSpeedChange"
        @prevEpisode="handlePrevEpisode"
        @nextEpisode="handleNextEpisode"
      />
      <view class="video-placeholder" v-else>
        <view class="loading-spinner"></view>
        <text class="loading-text">加载中...</text>
      </view>
    </view>

    <view class="play-info" v-if="!isFullscreen && playUrl">
      <view class="info-header">
        <text class="play-title">{{ title }}</text>
        <text class="play-episode">{{ episodeName }}</text>
      </view>
      
      <view class="episode-list">
        <view class="list-header">
          <text class="list-title">选集</text>
          <text class="list-count">共 {{ totalEpisodes }} 集</text>
        </view>
        <scroll-view scroll-x class="episode-scroll">
          <view class="episode-items">
            <view
              v-for="(ep, index) in episodes"
              :key="index"
              class="episode-item"
              :class="{ active: index === currentIndex }"
              @tap="handleSelectEpisode(index)"
            >
              <text class="episode-text">{{ ep.name || `第${index + 1}集` }}</text>
            </view>
          </view>
        </scroll-view>
      </view>
      
      <view class="play-tips">
        <view class="tip-item">
          <text class="tip-icon">💡</text>
          <text class="tip-text">手势操作：单击显示控制栏，双击播放/暂停，左右滑动调节进度，长按倍速播放</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useVideoStore, useUserStore } from '@/stores'
import { storeToRefs } from 'pinia'
import EnhancedVideoPlayer from '@/components/enhanced-video-player.vue'

const videoStore = useVideoStore()
const userStore = useUserStore()
const { currentVideo: video, playData } = storeToRefs(videoStore)

const playerRef = ref()
const playUrl = ref('')
const title = ref('')
const episodeName = ref('')
const playTime = ref(0)
const currentIndex = ref(0)
const playFrom = ref('')
const isFullscreen = ref(false)
const episodes = ref<Array<{ name: string; url: string }>>([])

let saveTimer: number | null = null

const totalEpisodes = computed(() => episodes.value.length)
const hasPrevEpisode = computed(() => currentIndex.value > 0)
const hasNextEpisode = computed(() => currentIndex.value < totalEpisodes.value - 1)

onLoad(() => {
  console.log('[Play Page] ========== onLoad Start ==========')
  console.log('[Play Page] playData:', JSON.stringify(playData.value, null, 2))
  
  if (playData.value?.url) {
    playUrl.value = playData.value.url
    title.value = playData.value.title || '未知'
    currentIndex.value = playData.value.index || 0
    playFrom.value = playData.value.from || ''
    episodeName.value = playData.value.episodeName || `第${currentIndex.value + 1}集`
    
    console.log('[Play Page] ========== Parsed Data ==========')
    console.log('[Play Page] playUrl:', playUrl.value)
    console.log('[Play Page] title:', title.value)
    console.log('[Play Page] currentIndex:', currentIndex.value)
    
    if (video.value) {
      const history = userStore.getHistoryProgress(video.value.vod_id)
      if (history && history.play_index === currentIndex.value) {
        playTime.value = history.play_time
        console.log('[Play Page] Resume from:', playTime.value, 'seconds')
      }
      
      // 获取所有剧集
      const allEpisodes = videoStore.getAllEpisodes(video.value)
      if (allEpisodes && allEpisodes.length > 0) {
        episodes.value = allEpisodes
        console.log('[Play Page] Total episodes:', episodes.value.length)
      }
    }
    
    startSaveTimer()
  } else {
    console.error('[Play Page] No play data found!')
    uni.showToast({
      title: '播放地址无效',
      icon: 'none'
    })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  }
})

onUnmounted(() => {
  stopSaveTimer()
  savePlayProgress()
})

function startSaveTimer() {
  saveTimer = setInterval(() => {
    savePlayProgress()
  }, 10000) as unknown as number
}

function stopSaveTimer() {
  if (saveTimer) {
    clearInterval(saveTimer)
    saveTimer = null
  }
}

function handleTimeUpdate(currentTime: number, duration: number) {
  playTime.value = Math.floor(currentTime)
}

function handleEnded() {
  savePlayProgress()
  
  // 自动播放下一集
  if (hasNextEpisode.value) {
    setTimeout(() => {
      handleNextEpisode()
    }, 2000)
  }
}

function handleSpeedChange(speed: number) {
  console.log('[Play Page] Speed changed to:', speed)
}

function handlePrevEpisode() {
  if (!hasPrevEpisode.value) return
  
  currentIndex.value--
  switchEpisode(currentIndex.value)
}

function handleNextEpisode() {
  if (!hasNextEpisode.value) return
  
  currentIndex.value++
  switchEpisode(currentIndex.value)
}

function handleSelectEpisode(index: number) {
  if (index === currentIndex.value) return
  
  currentIndex.value = index
  switchEpisode(index)
}

function switchEpisode(index: number) {
  const episode = episodes.value[index]
  if (!episode || !episode.url) {
    uni.showToast({
      title: '播放地址无效',
      icon: 'none'
    })
    return
  }
  
  // 保存当前播放进度
  savePlayProgress()
  
  // 更新播放数据
  playUrl.value = episode.url
  episodeName.value = episode.name || `第${index + 1}集`
  playTime.value = 0
  
  // 更新 store
  videoStore.setPlayData({
    url: episode.url,
    title: title.value,
    index: index,
    from: playFrom.value,
    episodeName: episodeName.value
  })
  
  // 更新历史记录
  if (video.value) {
    userStore.addHistory({
      vod_id: video.value.vod_id,
      vod_name: video.value.vod_name,
      vod_pic: video.value.vod_pic,
      vod_remarks: video.value.vod_remarks,
      play_url: episode.url,
      play_index: index,
      play_time: 0,
      add_time: Date.now()
    })
  }
}

function savePlayProgress() {
  if (!video.value || playTime.value === 0) return
  
  userStore.addHistory({
    vod_id: video.value.vod_id,
    vod_name: video.value.vod_name,
    vod_pic: video.value.vod_pic,
    vod_remarks: video.value.vod_remarks,
    play_url: playUrl.value,
    play_index: currentIndex.value,
    play_time: playTime.value,
    add_time: Date.now()
  })
}
</script>

<style scoped>
.play-page {
  min-height: 100vh;
  background: #000;
  display: flex;
  flex-direction: column;
}

.video-container {
  width: 100%;
  background: #000;
  transition: height 0.3s ease;
}

.video-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.loading-spinner {
  width: 80rpx;
  height: 80rpx;
  border: 6rpx solid rgba(255, 255, 255, 0.3);
  border-top-color: #ff6b6b;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  margin-top: 20rpx;
  color: #fff;
  font-size: 28rpx;
}

.play-info {
  flex: 1;
  background: #fff;
  padding: 30rpx;
}

.info-header {
  margin-bottom: 30rpx;
}

.play-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 12rpx;
  display: block;
}

.play-episode {
  font-size: 28rpx;
  color: #007AFF;
  display: block;
}

.episode-list {
  margin-bottom: 30rpx;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.list-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
}

.list-count {
  font-size: 24rpx;
  color: #999;
}

.episode-scroll {
  white-space: nowrap;
}

.episode-items {
  display: inline-flex;
  gap: 16rpx;
}

.episode-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 120rpx;
  height: 64rpx;
  padding: 0 24rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  border: 2rpx solid transparent;
}

.episode-item.active {
  background: #ff6b6b;
  border-color: #ff6b6b;
}

.episode-item.active .episode-text {
  color: #fff;
}

.episode-text {
  font-size: 26rpx;
  color: #333;
}

.play-tips {
  background: #f8f8f8;
  padding: 24rpx;
  border-radius: 12rpx;
}

.tip-item {
  display: flex;
  align-items: flex-start;
}

.tip-icon {
  font-size: 32rpx;
  margin-right: 12rpx;
  flex-shrink: 0;
}

.tip-text {
  font-size: 24rpx;
  color: #666;
  line-height: 1.6;
}
</style>
