<template>
  <view class="source-page">
    <view class="current-source" v-if="activeSource">
      <text class="label">当前资源站</text>
      <view class="source-info">
        <text class="source-name">{{ activeSource.name }}</text>
        <text class="source-url">{{ activeSource.api }}</text>
      </view>
    </view>

    <view class="source-list">
      <view class="list-header">
        <text class="title">资源站列表</text>
        <text class="add-btn" @click="handleAddSource">+ 添加</text>
      </view>

      <view 
        v-for="(source, index) in sources" 
        :key="index"
        class="source-item"
        :class="{ active: source.isActive }"
      >
        <view class="source-content" @click="handleSwitchSource(source)">
          <view class="source-main">
            <text class="source-name">{{ source.name }}</text>
            <text class="source-type">{{ getTypeName(source.type) }}</text>
          </view>
          <text class="source-url">{{ source.api }}</text>
        </view>
        <view class="source-actions">
          <text class="action-btn" @click="handleEditSource(source)">编辑</text>
          <text class="action-btn delete" @click="handleDeleteSource(source)">删除</text>
        </view>
      </view>

      <view class="empty-tip" v-if="sources.length === 0">
        <text>暂无资源站，请添加</text>
      </view>
    </view>

    <view class="add-source-modal" v-if="showModal">
      <view class="modal-mask" @click="showModal = false"></view>
      <view class="modal-content">
        <view class="modal-header">
          <text class="modal-title">{{ editMode ? '编辑资源站' : '添加资源站' }}</text>
          <text class="modal-close" @click="showModal = false">×</text>
        </view>
        
        <scroll-view scroll-y class="modal-body">
          <view class="form-item">
            <text class="form-label">名称 *</text>
            <input 
              v-model="formData.name"
              class="form-input"
              placeholder="请输入资源站名称"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">API 地址 *</text>
            <input 
              v-model="formData.api"
              class="form-input"
              placeholder="https://example.com/api.php/provide/vod/"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">类型</text>
            <picker 
              :value="typeIndex" 
              :range="sourceTypes" 
              range-key="label"
              @change="handleTypeChange"
            >
              <view class="form-picker">
                {{ sourceTypes[typeIndex].label }}
              </view>
            </picker>
          </view>
          
          <view class="form-item">
            <text class="form-label">分组</text>
            <input 
              v-model="formData.group"
              class="form-input"
              placeholder="默认"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">分类过滤</text>
            <input 
              v-model="formData.categories"
              class="form-input"
              placeholder="电影,电视剧,综艺"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">解析地址</text>
            <input 
              v-model="formData.playUrl"
              class="form-input"
              placeholder="https://jx.example.com/?url="
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">扩展参数</text>
            <input 
              v-model="formData.ext"
              class="form-input"
              placeholder="扩展参数（JSON 格式）"
            />
          </view>
          
          <view class="form-item">
            <view class="form-checkbox" @click="formData.search = !formData.search">
              <text class="checkbox-icon">{{ formData.search ? '☑' : '☐' }}</text>
              <text class="checkbox-label">支持搜索</text>
            </view>
          </view>
        </scroll-view>
        
        <view class="modal-footer">
          <view class="btn btn-cancel" @click="showModal = false">取消</view>
          <view class="btn btn-confirm" @click="handleConfirm">确定</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useSourceStore } from '@/stores'
import { storeToRefs } from 'pinia'
import type { ICmsSource, SourceType } from '@/types'
import { SOURCE_TYPES } from '@/utils/constants'

const sourceStore = useSourceStore()
const { sources, activeSource } = storeToRefs(sourceStore)

const showModal = ref(false)
const editMode = ref(false)
const editingApi = ref('')
const typeIndex = ref(0)

const sourceTypes = [
  { value: SOURCE_TYPES.T0_XML, label: 'XML' },
  { value: SOURCE_TYPES.T1_JSON, label: 'JSON (CMS)' },
  { value: SOURCE_TYPES.T4_DRPYS, label: 'DRPYS' },
  { value: SOURCE_TYPES.T3_DRPY, label: 'DRPY' },
  { value: SOURCE_TYPES.T4_CATVOD, label: 'CATVOD' },
  { value: SOURCE_TYPES.T3_XBPQ, label: 'XBPQ' },
  { value: SOURCE_TYPES.T3_XYQ, label: 'XYQ' },
  { value: SOURCE_TYPES.T3_APPYSV2, label: 'APPYSV2' },
  { value: SOURCE_TYPES.T3_PY, label: 'PY' },
  { value: SOURCE_TYPES.T3_ALIST, label: 'ALIST' }
]

const formData = ref<Partial<ICmsSource>>({
  name: '',
  api: '',
  type: SOURCE_TYPES.T1_JSON,
  group: '默认',
  categories: '',
  playUrl: '',
  ext: '',
  search: true,
  isActive: false
})

function getTypeName(type: SourceType): string {
  const found = sourceTypes.find(s => s.value === type)
  return found ? found.label : '未知'
}

function handleAddSource() {
  editMode.value = false
  editingApi.value = ''
  formData.value = {
    name: '',
    api: '',
    type: SOURCE_TYPES.T1_JSON,
    group: '默认',
    categories: '',
    playUrl: '',
    ext: '',
    search: true,
    isActive: false
  }
  typeIndex.value = 1
  showModal.value = true
}

function handleEditSource(source: ICmsSource) {
  editMode.value = true
  editingApi.value = source.api
  formData.value = { ...source }
  typeIndex.value = sourceTypes.findIndex(s => s.value === source.type)
  showModal.value = true
}

function handleDeleteSource(source: ICmsSource) {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除 ${source.name} 吗？`,
    success: (res) => {
      if (res.confirm) {
        sourceStore.removeSource(source.api)
      }
    }
  })
}

function handleSwitchSource(source: ICmsSource) {
  if (source.api === activeSource.value?.api) return
  sourceStore.switchSource(source)
}

function handleTypeChange(e: any) {
  typeIndex.value = e.detail.value
  formData.value.type = sourceTypes[e.detail.value].value
}

function handleConfirm() {
  if (!formData.value.name || !formData.value.api) {
    uni.showToast({ title: '请填写必填项', icon: 'none' })
    return
  }

  if (editMode.value) {
    sourceStore.updateSource(editingApi.value, formData.value)
    uni.showToast({ title: '更新成功', icon: 'success' })
  } else {
    const success = sourceStore.addSource(formData.value as ICmsSource)
    if (!success) return
  }
  
  showModal.value = false
}

onMounted(() => {
  sourceStore.initSources()
})
</script>

<style scoped>
.source-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 20rpx;
}

.current-source {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  color: #fff;
}

.label {
  font-size: 24rpx;
  opacity: 0.8;
  margin-bottom: 16rpx;
  display: block;
}

.source-info {
  display: flex;
  flex-direction: column;
}

.source-name {
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 8rpx;
}

.source-url {
  font-size: 24rpx;
  opacity: 0.8;
  word-break: break-all;
}

.source-list {
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}

.add-btn {
  font-size: 28rpx;
  color: #007AFF;
}

.source-item {
  padding: 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.source-item:last-child {
  border-bottom: none;
}

.source-item.active {
  background: #f0f8ff;
}

.source-content {
  margin-bottom: 16rpx;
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
  margin-right: 16rpx;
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

.source-actions {
  display: flex;
  gap: 20rpx;
}

.action-btn {
  font-size: 26rpx;
  color: #007AFF;
}

.action-btn.delete {
  color: #ff3b30;
}

.empty-tip {
  padding: 60rpx;
  text-align: center;
  font-size: 28rpx;
  color: #999;
}

.add-source-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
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
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 600rpx;
  max-height: 80vh;
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  display: flex;
  flex-direction: column;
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
}

.modal-body {
  flex: 1;
  padding: 30rpx;
  max-height: 60vh;
}

.form-item {
  margin-bottom: 30rpx;
}

.form-item:last-child {
  margin-bottom: 0;
}

.form-label {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 16rpx;
  display: block;
}

.form-input {
  width: 100%;
  height: 80rpx;
  padding: 0 20rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  font-size: 28rpx;
}

.form-picker {
  height: 80rpx;
  padding: 0 20rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  font-size: 28rpx;
  color: #333;
  display: flex;
  align-items: center;
}

.form-checkbox {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
}

.checkbox-icon {
  font-size: 36rpx;
  margin-right: 12rpx;
}

.checkbox-label {
  font-size: 28rpx;
  color: #333;
}

.modal-footer {
  display: flex;
  border-top: 1rpx solid #f5f5f5;
}

.btn {
  flex: 1;
  height: 100rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
}

.btn-cancel {
  color: #666;
  border-right: 1rpx solid #f5f5f5;
}

.btn-confirm {
  color: #007AFF;
  font-weight: bold;
}
</style>
