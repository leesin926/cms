<template>
  <view class="test-page">
    <view class="section">
      <text class="title">API 测试</text>
      
      <view class="test-item">
        <text class="label">测试 1: 直接请求资源站</text>
        <button @click="testDirectRequest" :disabled="loading1">
          { loading1 ? '测试中...' : '开始测试' }}
        </button>
        <text class="result" v-if="result1">{ result1 }}</text>
      </view>
      
      <view class="test-item">
        <text class="label">测试 2: 通过代理请求</text>
        <button @click="testProxyRequest" :disabled="loading2">
          { loading2 ? '测试中...' : '开始测试' }}
        </button>
        <text class="result" v-if="result2">{ result2 }}</text>
      </view>
      
      <view class="test-item">
        <text class="label">测试 3: 检查环境</text>
        <button @click="checkEnvironment">检查环境</button>
        <text class="result" v-if="result3">{ result3 }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const loading1 = ref(false)
const loading2 = ref(false)
const result1 = ref('')
const result2 = ref('')
const result3 = ref('')

function isH5(): boolean {
  return typeof window !== 'undefined' && typeof uni !== 'undefined' && uni.getSystemInfoSync().uniPlatform === 'web'
}

function isDev(): boolean {
  try {
    return (import.meta as any).env?.DEV === true
  } catch {
    return false
  }
}

async function testDirectRequest() {
  loading1.value = true
  result1.value = ''
  
  try {
    const testUrl = 'https://api.guangsuapi.com/api.php/provide/vod/?ac=list&t=' + Date.now()
    console.log('[Test 1] Direct request to:', testUrl)
    
    const res = await new Promise((resolve, reject) => {
      uni.request({
        url: testUrl,
        method: 'GET',
        timeout: 10000,
        success: (res) => resolve(res),
        fail: (error) => reject(error)
      })
    })
    
    console.log('[Test 1] Response:', res)
    result1.value = `成功！状态码: ${(res as any).statusCode}`
  } catch (error: any) {
    console.error('[Test 1] Error:', error)
    result1.value = `失败: ${error.errMsg || error.message || JSON.stringify(error)}`
  } finally {
    loading1.value = false
  }
}

async function testProxyRequest() {
  loading2.value = true
  result2.value = ''
  
  try {
    const targetUrl = 'https://api.guangsuapi.com'
    const apiPath = '/api.php/provide/vod/'
    const query = `ac=list&t=${Date.now()}`
    
    const proxyUrl = `/cms-api?target=${encodeURIComponent(targetUrl)}&path=${encodeURIComponent(apiPath)}&query=${encodeURIComponent(query)}`
    
    console.log('[Test 2] Proxy request to:', proxyUrl)
    
    const res = await new Promise((resolve, reject) => {
      uni.request({
        url: proxyUrl,
        method: 'GET',
        timeout: 10000,
        success: (res) => resolve(res),
        fail: (error) => reject(error)
      })
    })
    
    console.log('[Test 2] Response:', res)
    result2.value = `成功！状态码: ${(res as any).statusCode}`
  } catch (error: any) {
    console.error('[Test 2] Error:', error)
    result2.value = `失败: ${error.errMsg || error.message || JSON.stringify(error)}`
  } finally {
    loading2.value = false
  }
}

function checkEnvironment() {
  const env = {
    isH5: isH5(),
    isDev: isDev(),
    platform: typeof uni !== 'undefined' ? uni.getSystemInfoSync().platform : 'unknown',
    uniPlatform: typeof uni !== 'undefined' ? uni.getSystemInfoSync().uniPlatform : 'unknown',
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'N/A',
    currentUrl: typeof window !== 'undefined' ? window.location.href : 'N/A'
  }
  
  console.log('[Test 3] Environment:', env)
  result3.value = JSON.stringify(env, null, 2)
}
</script>

<style  scoped>
.test-page {
  padding: 20rpx;
  background: #f5f5f5;
  min-height: 100vh;
}

.section {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 30rpx;
  display: block;
}

.test-item {
  margin-bottom: 30rpx;
  padding: 20rpx;
  background: #f9f9f9;
  border-radius: 8rpx;
}

.label {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 16rpx;
  display: block;
}

button {
  width: 100%;
  height: 80rpx;
  background: #007AFF;
  color: #fff;
  border: none;
  border-radius: 8rpx;
  font-size: 28rpx;
}

button[disabled] {
  background: #ccc;
}

.result {
  margin-top: 16rpx;
  padding: 16rpx;
  background: #fff;
  border-radius: 8rpx;
  font-size: 24rpx;
  color: #333;
  word-break: break-all;
  white-space: pre-wrap;
}
</style>
