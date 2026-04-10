# 播放器功能说明

## 功能特性

### 1. 记忆播放
- 自动记录播放进度
- 下次打开自动跳转到上次播放位置
- 每 10 秒自动保存一次进度
- 暂停和结束时也会保存进度

### 2. 倍速播放
- 支持 0.5x、0.75x、1.0x、1.25x、1.5x、2.0x、3.0x 倍速
- 非全屏状态下可通过右下角倍速按钮调节
- 全屏状态下可通过长按屏幕右半部分快速切换

### 3. 长按倍速播放
- **触发条件**: 全屏播放时，长按屏幕右半部分
- **触发时间**: 长按 0.5 秒后生效
- **默认倍速**: 2 倍速
- **松开恢复**: 松开手指后自动恢复到原来的播放速度

### 4. 全屏播放
- 点击全屏按钮进入全屏模式
- 全屏时隐藏倍速选择器，使用长按倍速功能
- 支持横竖屏自适应

## 使用方法

### 基本播放
```vue
<enhanced-video-player
  :src="videoUrl"
  :initial-time="startTime"
  :autoplay="true"
  @timeupdate="handleTimeUpdate"
  @ended="handleEnded"
/>
```

### 倍速控制
```vue
<enhanced-video-player
  :src="videoUrl"
  :show-speed-control="true"
  :long-press-speed="2"
  @speedchange="handleSpeedChange"
/>
```

### 编程控制
```typescript
const playerRef = ref()

// 跳转到指定位置
playerRef.value.seek(60)

// 播放/暂停
playerRef.value.play()
playerRef.value.pause()

// 设置倍速
playerRef.value.setPlaybackRate(2)

// 全屏控制
playerRef.value.requestFullScreen()
playerRef.value.exitFullScreen()
```

## 组件属性

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| src | string | - | 视频地址 |
| initialTime | number | 0 | 初始播放位置（秒） |
| autoplay | boolean | true | 是否自动播放 |
| loop | boolean | false | 是否循环播放 |
| muted | boolean | false | 是否静音 |
| showControls | boolean | true | 是否显示控制栏 |
| showCenterPlayBtn | boolean | true | 是否显示中间播放按钮 |
| enableProgressGesture | boolean | true | 是否启用进度手势 |
| objectFit | string | 'contain' | 视频填充模式 |
| poster | string | - | 视频封面 |
| videoId | string | 'video-player' | 视频ID |
| showSpeedControl | boolean | true | 是否显示倍速控制 |
| longPressSpeed | number | 2 | 长按倍速值 |

## 事件

| 事件名 | 参数 | 说明 |
|--------|------|------|
| play | - | 开始播放 |
| pause | - | 暂停播放 |
| ended | - | 播放结束 |
| timeupdate | (currentTime, duration) | 播放进度更新 |
| waiting | - | 加载中 |
| error | (error) | 播放错误 |
| fullscreenchange | (isFullscreen) | 全屏状态变化 |
| speedchange | (speed) | 倍速变化 |

## 注意事项

1. **长按倍速功能仅在移动端有效**
2. **全屏时倍速选择器会自动隐藏**
3. **播放进度会自动保存到本地存储**
4. **建议在 WiFi 环境下使用高清视频**

## 性能优化

- 使用防抖保存播放进度，避免频繁写入
- 自动清理定时器，防止内存泄漏
- 支持视频预加载和懒加载
- 优化全屏切换动画
