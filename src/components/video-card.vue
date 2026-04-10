<template>
  <view class="video-card" @click="handleClick">
    <view class="video-cover-wrapper">
      <image 
        class="video-cover" 
        :class="{ 'cover-loaded': imageStatus === 'loaded' }"
        :src="imageSrc" 
        mode="aspectFill"
        lazy-load
        :fade-in="true"
        @error="handleImageError"
        @load="handleImageLoad"
      />
      
      <view class="video-cover-placeholder" v-if="imageStatus === 'loading'">
        <view class="placeholder-content">
          <view class="loading-pulse"></view>
          <text class="placeholder-icon">🎬</text>
          <text class="placeholder-text">加载中...</text>
        </view>
      </view>
      
      <view class="video-cover-error" v-else-if="imageStatus === 'error'">
        <view class="error-content">
          <text class="error-icon">🖼️</text>
          <text class="error-text">图片加载失败</text>
          <text class="retry-text" @click.stop="handleRetry">点击重试</text>
        </view>
      </view>
      
      <view class="video-remarks-tag" v-if="video.vod_remarks && imageStatus === 'loaded'">
        <text>{{ video.vod_remarks }}</text>
      </view>
    </view>
    
    <view class="video-info">
      <text class="video-name">{{ video.vod_name }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { IVideoItem } from '@/types'

interface IProps {
  video: IVideoItem
}

const props = defineProps<IProps>()

const emit = defineEmits<{
  click: [video: IVideoItem]
}>()

type ImageStatus = 'loading' | 'loaded' | 'error'

const imageStatus = ref<ImageStatus>('loading')
const retryCount = ref(0)
const MAX_RETRY = 3

const defaultCover = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSI0MCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuWbvueJh+WKoOi9veWwgemdojwvdGV4dD48L3N2Zz4='

const imageSrc = computed(() => {
  if (!props.video.vod_pic) {
    return defaultCover
  }
  
  if (props.video.vod_pic.startsWith('//')) {
    return 'https:' + props.video.vod_pic
  }
  
  if (!props.video.vod_pic.startsWith('http')) {
    return defaultCover
  }
  
  return props.video.vod_pic
})

function handleClick() {
  emit('click', props.video)
}

function handleImageLoad() {
  imageStatus.value = 'loaded'
  retryCount.value = 0
}

function handleImageError() {
  console.warn('[VideoCard] Image load failed:', props.video.vod_pic)
  
  if (retryCount.value < MAX_RETRY) {
    retryCount.value++
    console.log(`[VideoCard] Retrying... (${retryCount.value}/${MAX_RETRY})`)
    
    setTimeout(() => {
      imageStatus.value = 'loading'
    }, 500)
  } else {
    imageStatus.value = 'error'
  }
}

function handleRetry() {
  imageStatus.value = 'loading'
  retryCount.value = 0
}
</script>

<style scoped>
.video-card {
  width: 100%;
  background: #fff;
  border-radius: 12rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.08);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.video-card:active {
  transform: scale(0.96);
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.15);
}

.video-cover-wrapper {
  position: relative;
  width: 100%;
  height: 320rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  overflow: hidden;
}

.video-cover {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.5s ease-in-out;
}

.video-cover.cover-loaded {
  opacity: 1;
}

.video-cover-placeholder,
.video-cover-error {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.8;
  }
}

.placeholder-content,
.error-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.loading-pulse {
  position: absolute;
  width: 120rpx;
  height: 120rpx;
  border: 4rpx solid rgba(255, 255, 255, 0.3);
  border-top-color: rgba(255, 255, 255, 0.8);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.placeholder-icon,
.error-icon {
  font-size: 64rpx;
  margin-bottom: 16rpx;
  opacity: 0.9;
  animation: fadeIn 0.5s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 0.9;
    transform: scale(1);
  }
}

.placeholder-text,
.error-text {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 8rpx;
}

.retry-text {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.9);
  padding: 8rpx 24rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20rpx;
  margin-top: 8rpx;
  transition: all 0.3s;
}

.retry-text:active {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(0.95);
}

.video-remarks-tag {
  position: absolute;
  bottom: 12rpx;
  right: 12rpx;
  padding: 6rpx 16rpx;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(10px);
  border-radius: 8rpx;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(10rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.video-remarks-tag text {
  font-size: 22rpx;
  color: #fff;
}

.video-info {
  padding: 20rpx 16rpx;
}

.video-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.4;
}
</style>
