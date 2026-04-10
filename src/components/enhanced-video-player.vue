<template>
  <view class="enhanced-video-player">
    <view v-if="!src || !isSupportedUrl" class="video-error">
      <text class="error-text">{{ errorMessage }}</text>
      <text class="error-url" v-if="src">地址: {{ src }}</text>
      <button v-if="src" class="retry-btn" @tap="handleRetry">重试</button>
    </view>
    
    <view v-else class="player-wrapper" @tap="handleSingleTap">
      <!-- #ifdef H5 -->
      <view v-if="isHlsUrl" ref="videoContainerRef" class="video-container"></view>
      <video
        v-else
        ref="videoRef"
        :id="videoId"
        :src="processedSrc"
        :initial-time="initialTime"
        :autoplay="autoplay"
        :loop="loop"
        :muted="muted"
        :controls="false"
        :object-fit="objectFit"
        :poster="poster"
        class="video-element"
        @play="handlePlay"
        @pause="handlePause"
        @ended="handleEnded"
        @timeupdate="handleTimeUpdate"
        @waiting="handleWaiting"
        @error="handleError"
        @loadedmetadata="handleLoadedMetadata"
      />
      <!-- #endif -->
      
      <!-- #ifndef H5 -->
      <video
        ref="videoRef"
        :id="videoId"
        :src="processedSrc"
        :initial-time="initialTime"
        :autoplay="autoplay"
        :loop="loop"
        :muted="muted"
        :controls="false"
        :object-fit="objectFit"
        :poster="poster"
        class="video-element"
        @play="handlePlay"
        @pause="handlePause"
        @ended="handleEnded"
        @timeupdate="handleTimeUpdate"
        @waiting="handleWaiting"
        @error="handleError"
        @loadedmetadata="handleLoadedMetadata"
      />
      <!-- #endif -->
      
      <!-- 加载动画 -->
      <view v-if="isLoading" class="loading-overlay">
        <view class="loading-spinner"></view>
        <text class="loading-text">加载中...</text>
      </view>
      
      <!-- 手势层 -->
      <view 
        class="gesture-layer"
        @touchstart="handleGestureStart"
        @touchmove="handleGestureMove"
        @touchend="handleGestureEnd"
      >
        <!-- 双击提示 -->
        <view v-if="doubleTapAction" class="double-tap-hint">
          <text class="hint-icon">{{ doubleTapAction === 'play' ? '▶' : '⏸' }}</text>
        </view>
        
        <!-- 滑动提示 -->
        <view v-if="slideType" class="slide-hint" :class="slideType">
          <text class="slide-icon">{{ slideIcon }}</text>
          <text class="slide-value">{{ slideValue }}</text>
        </view>
      </view>
      
      <!-- 长按倍速提示 -->
      <view v-if="isLongPressing" class="long-press-hint">
        <text class="speed-text">{{ longPressSpeed }}x</text>
        <text class="speed-label">倍速播放中</text>
      </view>
      
      <!-- 控制栏 -->
      <view v-show="showControls" class="controls-overlay" :class="{ 'controls-visible': showControls }">
        <!-- 顶部栏 -->
        <view class="top-bar">
          <view class="top-left">
            <text class="video-title">{{ title }}</text>
          </view>
          <view class="top-right">
            <text class="episode-name">{{ episodeName }}</text>
          </view>
        </view>
        
        <!-- 中间播放按钮 -->
        <view class="center-controls">
          <view class="play-btn" @tap="togglePlay">
            <icon-svg :name="isPlaying ? 'pause' : 'play'" size="80rpx" color="#fff" />
          </view>
        </view>
        
        <!-- 底部栏 -->
        <view class="bottom-bar">
          <text class="time-text">{{ formatTime(currentTime) }}</text>
          
          <view class="progress-container">
            <slider
              :value="progress"
              :max="100"
              :block-size="12"
              backgroundColor="rgba(255,255,255,0.3)"
              activeColor="#ff6b6b"
              block-color="#ff6b6b"
              @change="handleSeek"
              @changing="handleSeeking"
            />
          </view>
          
          <text class="duration-text">{{ formatTime(duration) }}</text>
          
          <view class="control-btns">
            <view v-if="hasPrevEpisode" class="nav-btn" @tap="handlePrevEpisode">
              <icon-svg name="prev" size="40rpx" color="#fff" />
            </view>
            <view v-if="hasNextEpisode" class="nav-btn" @tap="handleNextEpisode">
              <icon-svg name="next" size="40rpx" color="#fff" />
            </view>
            <view class="speed-btn" @tap="showSpeedPicker = true">
              <text class="btn-text">{{ currentSpeed }}x</text>
            </view>
            <view class="fullscreen-btn" @tap="toggleFullscreen">
              <icon-svg :name="isFullscreen ? 'exit-fullscreen' : 'fullscreen'" size="40rpx" color="#fff" />
            </view>
          </view>
        </view>
      </view>
      
      <!-- 倍速选择器 -->
      <view v-if="showSpeedPicker" class="speed-picker-overlay" @tap="showSpeedPicker = false">
        <view class="speed-picker-panel" @tap.stop>
          <text class="picker-title">倍速播放</text>
          <view class="speed-options">
            <text
              v-for="speed in speedOptions"
              :key="speed"
              class="speed-option"
              :class="{ active: currentSpeed === speed }"
              @tap="handleSpeedSelect(speed)"
            >
              {{ speed }}x
            </text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import Hls from 'hls.js'
import IconSvg from './icon-svg.vue'

interface IProps {
  src: string
  title?: string
  episodeName?: string
  initialTime?: number
  autoplay?: boolean
  loop?: boolean
  muted?: boolean
  objectFit?: 'contain' | 'cover' | 'fill'
  poster?: string
  videoId?: string
  hasPrevEpisode?: boolean
  hasNextEpisode?: boolean
}

const props = withDefaults(defineProps<IProps>(), {
  initialTime: 0,
  autoplay: true,
  loop: false,
  muted: false,
  objectFit: 'contain',
  videoId: 'video-player',
  hasPrevEpisode: false,
  hasNextEpisode: false
})

const emit = defineEmits<{
  play: []
  pause: []
  ended: []
  timeupdate: [currentTime: number, duration: number]
  waiting: []
  error: [error: any]
  prevEpisode: []
  nextEpisode: []
  speedchange: [speed: number]
}>()

const videoRef = ref<HTMLVideoElement>()
const videoContainerRef = ref<HTMLElement>()
const videoContext = ref<UniApp.VideoContext>()
const hlsInstance = ref<Hls | null>(null)

const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const isFullscreen = ref(false)
const isLoading = ref(true)
const showControls = ref(true)
const controlsTimer = ref<number | null>(null)

const currentSpeed = ref(1)
const showSpeedPicker = ref(false)
const speedOptions = [0.5, 0.75, 1, 1.25, 1.5, 2, 3]

const isLongPressing = ref(false)
const longPressSpeed = 2
const longPressTimer = ref<number | null>(null)
const originalSpeed = ref(1)

const doubleTapAction = ref<'play' | 'pause' | null>(null)
const slideType = ref<'progress' | 'volume' | 'brightness' | null>(null)
const slideValue = ref('')
const slideIcon = computed(() => {
  switch (slideType.value) {
    case 'progress': return '⏩'
    case 'volume': return '🔊'
    case 'brightness': return '☀'
    default: return ''
  }
})

const gestureStartX = ref(0)
const gestureStartY = ref(0)
const gestureStartTime = ref(0)
const isSeeking = ref(false)

const progress = computed(() => {
  if (duration.value === 0) return 0
  return (currentTime.value / duration.value) * 100
})

const isHlsUrl = computed(() => {
  if (!props.src) return false
  return props.src.toLowerCase().includes('.m3u8')
})

const isSupportedUrl = computed(() => {
  if (!props.src) return false
  const url = props.src.toLowerCase()
  const supportedFormats = ['.mp4', '.webm', '.ogg', '.m3u8', 'http://', 'https://']
  return supportedFormats.some(format => url.includes(format))
})

const errorMessage = computed(() => {
  if (!props.src) return '播放地址为空'
  const url = props.src.toLowerCase()
  if (url.includes('magnet:')) return '暂不支持磁力链接'
  if (url.includes('ed2k://')) return '暂不支持电驴链接'
  if (url.includes('thunder://')) return '暂不支持迅雷链接'
  return '不支持的播放格式'
})

const processedSrc = computed(() => {
  if (!props.src) return ''
  return props.src
})

function formatTime(seconds: number): string {
  if (!seconds || isNaN(seconds)) return '00:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  const hours = Math.floor(seconds / 3600)
  
  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

function createNativeVideoElement(): HTMLVideoElement | null {
  if (!videoContainerRef.value) return null
  
  const container = (videoContainerRef.value as any).$el || videoContainerRef.value
  if (!container || typeof container.appendChild !== 'function') return null
  
  const video = document.createElement('video')
  video.id = props.videoId
  video.className = 'video-element'
  video.style.width = '100%'
  video.style.height = '100%'
  video.style.objectFit = props.objectFit
  video.playsInline = true
  video.setAttribute('webkit-playsinline', 'true')
  video.setAttribute('x5-video-player-type', 'h5')
  video.setAttribute('x5-video-player-fullscreen', 'true')
  
  if (props.autoplay) video.autoplay = true
  if (props.loop) video.loop = true
  if (props.muted) video.muted = true
  if (props.poster) video.poster = props.poster
  
  video.addEventListener('play', handlePlay)
  video.addEventListener('pause', handlePause)
  video.addEventListener('ended', handleEnded)
  video.addEventListener('timeupdate', handleTimeUpdate)
  video.addEventListener('waiting', handleWaiting)
  video.addEventListener('error', handleError)
  video.addEventListener('loadedmetadata', handleLoadedMetadata)
  
  container.appendChild(video)
  return video
}

function destroyNativeVideoElement() {
  if (videoRef.value && videoContainerRef.value) {
    videoRef.value.removeEventListener('play', handlePlay)
    videoRef.value.removeEventListener('pause', handlePause)
    videoRef.value.removeEventListener('ended', handleEnded)
    videoRef.value.removeEventListener('timeupdate', handleTimeUpdate)
    videoRef.value.removeEventListener('waiting', handleWaiting)
    videoRef.value.removeEventListener('error', handleError)
    videoRef.value.removeEventListener('loadedmetadata', handleLoadedMetadata)
    
    const container = (videoContainerRef.value as any).$el || videoContainerRef.value
    if (container && typeof container.removeChild === 'function') {
      container.removeChild(videoRef.value)
    }
    videoRef.value = undefined
  }
}

function initHls() {
  if (!isHlsUrl.value) return
  
  // #ifdef H5
  if (!videoRef.value) {
    videoRef.value = createNativeVideoElement()
  }
  
  if (!videoRef.value) return
  
  const videoElement = videoRef.value
  
  if (Hls.isSupported()) {
    hlsInstance.value = new Hls({
      enableWorker: true,
      lowLatencyMode: false,
      backBufferLength: 90,
      maxBufferLength: 30,
      maxMaxBufferLength: 600,
      maxBufferSize: 60 * 1000 * 1000,
      maxBufferHole: 0.5,
      startLevel: -1,
      autoStartLoad: true,
      defaultAudioCodec: undefined,
      abrEwmaFastLive: 3,
      abrEwmaSlowLive: 9,
      abrEwmaFastVoD: 3,
      abrEwmaSlowVoD: 9,
      abrBandWidthFactor: 0.95,
      abrBandWidthUpFactor: 0.7,
      abrMaxWithRealBitrate: false,
      maxStarvationDelay: 4,
      maxLoadingDelay: 4,
      minAutoBitrate: 0
    })
    
    hlsInstance.value.loadSource(props.src)
    hlsInstance.value.attachMedia(videoElement)
    
    hlsInstance.value.on(Hls.Events.MANIFEST_PARSED, () => {
      console.log('[Video Player] HLS manifest parsed')
      if (props.autoplay && videoElement) {
        videoElement.play().catch(() => {})
      }
    })
    
    hlsInstance.value.on(Hls.Events.FRAG_LOADED, () => {
      isLoading.value = false
    })
    
    hlsInstance.value.on(Hls.Events.ERROR, (event, data) => {
      console.error('[Video Player] HLS error:', data)
      if (data.fatal) {
        switch (data.type) {
          case Hls.ErrorTypes.NETWORK_ERROR:
            console.log('[Video Player] Network error, retrying...')
            hlsInstance.value?.startLoad()
            break
          case Hls.ErrorTypes.MEDIA_ERROR:
            console.log('[Video Player] Media error, recovering...')
            hlsInstance.value?.recoverMediaError()
            break
          default:
            console.log('[Video Player] Fatal error, destroying...')
            destroyHls()
            break
        }
      }
    })
  } else if (videoElement.canPlayType('application/vnd.apple.mpegurl')) {
    videoElement.src = props.src
    if (props.autoplay) {
      videoElement.play().catch(() => {})
    }
  }
  // #endif
}

function destroyHls() {
  if (hlsInstance.value) {
    hlsInstance.value.destroy()
    hlsInstance.value = null
  }
  // #ifdef H5
  destroyNativeVideoElement()
  // #endif
}

function handlePlay() {
  isPlaying.value = true
  emit('play')
}

function handlePause() {
  isPlaying.value = false
  emit('pause')
}

function handleEnded() {
  isPlaying.value = false
  emit('ended')
  saveProgress()
}

function handleTimeUpdate(event: any) {
  const video = event.target || videoRef.value
  if (video) {
    currentTime.value = video.currentTime
    duration.value = video.duration || 0
    emit('timeupdate', currentTime.value, duration.value)
  }
}

function handleWaiting() {
  isLoading.value = true
  emit('waiting')
}

function handleError(event: any) {
  isLoading.value = false
  emit('error', event)
}

function handleLoadedMetadata() {
  isLoading.value = false
  if (props.initialTime > 0) {
    seek(props.initialTime)
  }
}

function handleSingleTap() {
  showControls.value = !showControls.value
  
  if (showControls.value) {
    hideControlsAfterDelay()
  }
}

function hideControlsAfterDelay() {
  if (controlsTimer.value) {
    clearTimeout(controlsTimer.value)
  }
  controlsTimer.value = setTimeout(() => {
    if (isPlaying.value) {
      showControls.value = false
    }
  }, 3000) as any
}

function handleGestureStart(event: any) {
  const touch = event.touches[0]
  gestureStartX.value = touch.clientX
  gestureStartY.value = touch.clientY
  gestureStartTime.value = Date.now()
  
  // 长按检测
  longPressTimer.value = setTimeout(() => {
    if (isPlaying.value) {
      isLongPressing.value = true
      originalSpeed.value = currentSpeed.value
      setPlaybackRate(longPressSpeed)
    }
  }, 500) as any
}

function handleGestureMove(event: any) {
  if (isLongPressing.value) return
  
  const touch = event.touches[0]
  const deltaX = touch.clientX - gestureStartX.value
  const deltaY = touch.clientY - gestureStartY.value
  
  if (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10) {
    if (longPressTimer.value) {
      clearTimeout(longPressTimer.value)
      longPressTimer.value = null
    }
    
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // 水平滑动 - 进度调节
      if (!slideType.value) {
        slideType.value = 'progress'
      }
      const seekTime = (deltaX / 200) * 60
      const newTime = Math.max(0, Math.min(duration.value, currentTime.value + seekTime))
      slideValue.value = formatTime(newTime)
    } else {
      // 垂直滑动
      const screenWidth = uni.getSystemInfoSync().windowWidth
      if (gestureStartX.value < screenWidth / 2) {
        // 左侧 - 亮度
        if (!slideType.value) {
          slideType.value = 'brightness'
        }
        slideValue.value = deltaY > 0 ? '降低' : '提高'
      } else {
        // 右侧 - 音量
        if (!slideType.value) {
          slideType.value = 'volume'
        }
        slideValue.value = deltaY > 0 ? '降低' : '提高'
      }
    }
  }
}

function handleGestureEnd(event: any) {
  if (longPressTimer.value) {
    clearTimeout(longPressTimer.value)
    longPressTimer.value = null
  }
  
  if (isLongPressing.value) {
    isLongPressing.value = false
    setPlaybackRate(originalSpeed.value)
    return
  }
  
  const gestureDuration = Date.now() - gestureStartTime.value
  
  if (slideType.value === 'progress') {
    const match = slideValue.value.match(/(\d+):(\d+)/)
    if (match) {
      const mins = parseInt(match[1])
      const secs = parseInt(match[2])
      const newTime = mins * 60 + secs
      seek(newTime)
    }
  }
  
  slideType.value = null
  slideValue.value = ''
  
  // 双击检测
  if (gestureDuration < 300 && Math.abs(event.changedTouches[0].clientX - gestureStartX.value) < 10) {
    doubleTapAction.value = isPlaying.value ? 'pause' : 'play'
    setTimeout(() => {
      doubleTapAction.value = null
    }, 500)
    
    togglePlay()
  }
}

function togglePlay() {
  if (isPlaying.value) {
    pause()
  } else {
    play()
  }
}

function handleSeek(event: any) {
  const value = event.detail.value
  const newTime = (value / 100) * duration.value
  seek(newTime)
}

function handleSeeking(event: any) {
  isSeeking.value = true
  const value = event.detail.value
  const newTime = (value / 100) * duration.value
  currentTime.value = newTime
}

function handleSpeedSelect(speed: number) {
  setPlaybackRate(speed)
  showSpeedPicker.value = false
}

function toggleFullscreen() {
  if (isFullscreen.value) {
    exitFullScreen()
  } else {
    requestFullScreen()
  }
  isFullscreen.value = !isFullscreen.value
}

function handlePrevEpisode() {
  emit('prevEpisode')
}

function handleNextEpisode() {
  emit('nextEpisode')
}

function handleRetry() {
  destroyHls()
  setTimeout(() => {
    initHls()
  }, 100)
}

function play() {
  // #ifdef H5
  if (videoRef.value) {
    videoRef.value.play()
  }
  // #endif
  
  if (videoContext.value) {
    videoContext.value.play()
  }
}

function pause() {
  // #ifdef H5
  if (videoRef.value) {
    videoRef.value.pause()
  }
  // #endif
  
  if (videoContext.value) {
    videoContext.value.pause()
  }
}

function seek(position: number) {
  // #ifdef H5
  if (videoRef.value) {
    videoRef.value.currentTime = position
  }
  // #endif
  
  if (videoContext.value) {
    videoContext.value.seek(position)
  }
}

function requestFullScreen() {
  // #ifdef H5
  if (videoRef.value) {
    videoRef.value.requestFullscreen()
  }
  // #endif
  
  if (videoContext.value) {
    videoContext.value.requestFullScreen()
  }
}

function exitFullScreen() {
  // #ifdef H5
  if (document.fullscreenElement) {
    document.exitFullscreen()
  }
  // #endif
  
  if (videoContext.value) {
    videoContext.value.exitFullScreen()
  }
}

function setPlaybackRate(rate: number) {
  currentSpeed.value = rate
  
  // #ifdef H5
  if (videoRef.value) {
    videoRef.value.playbackRate = rate
  }
  // #endif
  
  if (videoContext.value) {
    videoContext.value.playbackRate(rate)
  }
  
  emit('speedchange', rate)
}

function saveProgress() {
  if (currentTime.value > 0 && duration.value > 0) {
    uni.setStorageSync('video_progress', {
      time: currentTime.value,
      duration: duration.value,
      src: props.src
    })
  }
}

function handleKeyDown(event: KeyboardEvent) {
  if (!isHlsUrl.value && !videoRef.value) return
  
  switch (event.key) {
    case 'ArrowLeft':
      event.preventDefault()
      seek(Math.max(0, currentTime.value - 10))
      showControls.value = true
      hideControlsAfterDelay()
      break
    case 'ArrowRight':
      event.preventDefault()
      seek(Math.min(duration.value, currentTime.value + 10))
      showControls.value = true
      hideControlsAfterDelay()
      break
    case ' ':
      event.preventDefault()
      togglePlay()
      showControls.value = true
      hideControlsAfterDelay()
      break
    case 'ArrowUp':
      event.preventDefault()
      setPlaybackRate(Math.min(3, currentSpeed.value + 0.25))
      break
    case 'ArrowDown':
      event.preventDefault()
      setPlaybackRate(Math.max(0.5, currentSpeed.value - 0.25))
      break
  }
}

onMounted(() => {
  nextTick(() => {
    videoContext.value = uni.createVideoContext(props.videoId)
    
    // #ifdef H5
    if (isHlsUrl.value) {
      setTimeout(() => {
        initHls()
      }, 200)
    }
    
    // 添加键盘事件监听
    document.addEventListener('keydown', handleKeyDown)
    // #endif
    
    hideControlsAfterDelay()
  })
})

onUnmounted(() => {
  if (controlsTimer.value) {
    clearTimeout(controlsTimer.value)
  }
  if (longPressTimer.value) {
    clearTimeout(longPressTimer.value)
  }
  saveProgress()
  destroyHls()
  
  // #ifdef H5
  // 移除键盘事件监听
  document.removeEventListener('keydown', handleKeyDown)
  // #endif
})

watch(() => props.src, (newSrc, oldSrc) => {
  currentTime.value = 0
  duration.value = 0
  isPlaying.value = false
  isLoading.value = true
  
  if (oldSrc !== newSrc) {
    destroyHls()
    
    // #ifdef H5
    if (isHlsUrl.value) {
      setTimeout(() => {
        initHls()
      }, 200)
    }
    // #endif
  }
})

defineExpose({
  seek,
  play,
  pause,
  requestFullScreen,
  exitFullScreen,
  setPlaybackRate,
  videoContext
})
</script>

<style scoped>
.enhanced-video-player {
  position: relative;
  width: 100%;
  height: 100%;
  background: #000;
}

.player-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
}

.video-container,
.video-element {
  width: 100%;
  height: 100%;
}

.video-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background: #000;
  padding: 40rpx;
}

.error-text {
  font-size: 28rpx;
  color: #fff;
  margin-bottom: 20rpx;
  text-align: center;
}

.error-url {
  font-size: 24rpx;
  color: #999;
  word-break: break-all;
  text-align: center;
  max-width: 80%;
  margin-bottom: 20rpx;
}

.retry-btn {
  padding: 16rpx 40rpx;
  background: #ff6b6b;
  color: #fff;
  border-radius: 8rpx;
  font-size: 28rpx;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.5);
  z-index: 5;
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

.gesture-layer {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
}

.double-tap-hint,
.slide-hint,
.long-press-hint {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.6);
  padding: 40rpx;
  border-radius: 20rpx;
  z-index: 15;
}

.hint-icon,
.slide-icon,
.speed-text {
  font-size: 80rpx;
  color: #fff;
  margin-bottom: 10rpx;
}

.slide-value,
.speed-label,
.slide-hint .slide-value {
  font-size: 28rpx;
  color: #fff;
}

.controls-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, transparent 20%, transparent 80%, rgba(0,0,0,0.6) 100%);
  z-index: 20;
  opacity: 0;
  transition: opacity 0.3s;
}

.controls-overlay.controls-visible {
  opacity: 1;
}

.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 30rpx;
  padding-top: calc(20rpx + env(safe-area-inset-top));
}

.top-left {
  display: flex;
  align-items: center;
}

.video-title {
  font-size: 32rpx;
  color: #fff;
  font-weight: bold;
  max-width: 400rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.episode-name {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.8);
}

.center-controls {
  display: flex;
  align-items: center;
  justify-content: center;
}

.play-btn {
  width: 140rpx;
  height: 140rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(255, 107, 107, 0.9) 0%, rgba(255, 142, 83, 0.9) 100%);
  border-radius: 50%;
  box-shadow: 0 8rpx 24rpx rgba(255, 107, 107, 0.4);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.play-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.3) 0%, transparent 70%);
  opacity: 0;
  transition: opacity 0.3s;
}

.play-btn:active {
  transform: scale(0.9);
  box-shadow: 0 4rpx 12rpx rgba(255, 107, 107, 0.3);
}

.play-btn:active::before {
  opacity: 1;
}

.bottom-bar {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
}

.time-text,
.duration-text {
  font-size: 24rpx;
  color: #fff;
  min-width: 80rpx;
}

.progress-container {
  flex: 1;
}

.control-btns {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.nav-btn {
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  border-radius: 50%;
  border: 2rpx solid rgba(255, 255, 255, 0.3);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.2);
}

.nav-btn:active {
  transform: scale(0.85);
  background: rgba(255, 255, 255, 0.25);
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.3);
}

.speed-btn,
.fullscreen-btn {
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  border-radius: 50%;
  border: 2rpx solid rgba(255, 255, 255, 0.3);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.2);
}

.speed-btn:active,
.fullscreen-btn:active {
  transform: scale(0.85);
  background: rgba(255, 255, 255, 0.25);
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.3);
}

.btn-text {
  font-size: 24rpx;
  color: #fff;
  font-weight: 500;
}

.speed-picker-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.7);
  z-index: 30;
}

.speed-picker-panel {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20rpx;
  padding: 40rpx;
  min-width: 500rpx;
}

.picker-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 30rpx;
  text-align: center;
  display: block;
}

.speed-options {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  justify-content: center;
}

.speed-option {
  padding: 16rpx 32rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  font-size: 28rpx;
  color: #333;
}

.speed-option.active {
  background: #ff6b6b;
  color: #fff;
}
</style>
