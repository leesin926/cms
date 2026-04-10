<template>
  <view class="mine-page">
    <view class="user-header">
      <view class="user-avatar">👤</view>
      <text class="user-name">用户</text>
    </view>

    <view class="stats-section">
      <view class="stat-item">
        <text class="stat-count">{{ favoriteCount }}</text>
        <text class="stat-label">收藏</text>
      </view>
      <view class="stat-item">
        <text class="stat-count">{{ historyCount }}</text>
        <text class="stat-label">历史</text>
      </view>
    </view>

    <view class="menu-section">
      <view class="menu-item" @click="handleSourceManage">
        <text class="menu-icon">📡</text>
        <text class="menu-text">资源站管理</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="handleNavigate('favorite')">
        <text class="menu-icon">❤️</text>
        <text class="menu-text">我的收藏</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="handleNavigate('history')">
        <text class="menu-icon">🕐</text>
        <text class="menu-text">观看历史</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="handleClearHistory">
        <text class="menu-icon">🗑️</text>
        <text class="menu-text">清空历史</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="handleAbout">
        <text class="menu-icon">ℹ️</text>
        <text class="menu-text">关于</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="handleTest">
        <text class="menu-icon">🔧</text>
        <text class="menu-text">API测试</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useUserStore } from '@/stores'
import { storeToRefs } from 'pinia'

const userStore = useUserStore()
const { favorites, history } = storeToRefs(userStore)

const favoriteCount = computed(() => favorites.value.length)
const historyCount = computed(() => history.value.length)

onMounted(() => {
  userStore.initUserData()
})

function handleSourceManage() {
  uni.navigateTo({ url: '/pages/source/source' })
}

function handleNavigate(type: string) {
  uni.showToast({ 
    title: `${type === 'favorite' ? '收藏' : '历史'}功能开发中`, 
    icon: 'none' 
  })
}

function handleClearHistory() {
  uni.showModal({
    title: '提示',
    content: '确定要清空观看历史吗？',
    success: (res) => {
      if (res.confirm) {
        userStore.clearHistory()
      }
    }
  })
}

function handleAbout() {
  uni.showModal({
    title: '关于',
    content: 'CMS采集信息展示应用 v1.0.0\n\n基于 Vue 3 + TypeScript + uni-app 开发\n支持多端运行',
    showCancel: false
  })
}

function handleTest() {
  uni.navigateTo({ url: '/pages/test/test' })
}
</script>

<style scoped>
.mine-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.user-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60rpx 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.user-avatar {
  width: 120rpx;
  height: 120rpx;
  background: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 60rpx;
  margin-bottom: 20rpx;
}

.user-name {
  font-size: 32rpx;
  color: #fff;
  font-weight: bold;
}

.stats-section {
  display: flex;
  background: #fff;
  margin: 20rpx;
  border-radius: 16rpx;
  padding: 30rpx 0;
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-count {
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 8rpx;
}

.stat-label {
  font-size: 24rpx;
  color: #999;
}

.menu-section {
  background: #fff;
  margin: 20rpx;
  border-radius: 16rpx;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-icon {
  font-size: 40rpx;
  margin-right: 20rpx;
}

.menu-text {
  flex: 1;
  font-size: 30rpx;
  color: #333;
}

.menu-arrow {
  font-size: 36rpx;
  color: #ccc;
}
</style>
