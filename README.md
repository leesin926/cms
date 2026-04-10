# CMS采集信息展示应用

基于 Vue 3 + TypeScript + uni-app 开发的多端 CMS 资源采集信息展示应用。

## 技术栈

- **框架**: Vue 3 + TypeScript
- **跨平台**: uni-app
- **状态管理**: Pinia
- **样式**: SCSS
- **构建工具**: Vite

## 功能特性

- ✅ 多端支持（H5、微信小程序、App）
- ✅ CMS 资源采集（支持 json/xml 接口）
- ✅ 影片分类浏览
- ✅ 影片搜索
- ✅ 影片详情展示
- ✅ 视频播放
- ✅ 收藏功能
- ✅ 观看历史
- ✅ 播放进度记录

## 项目结构

```
cms/
├── src/
│   ├── api/              # API 接口
│   ├── components/       # 公共组件
│   ├── pages/            # 页面
│   │   ├── index/        # 首页
│   │   ├── category/     # 分类
│   │   ├── search/       # 搜索
│   │   ├── detail/       # 详情
│   │   ├── play/         # 播放
│   │   └── mine/         # 我的
│   ├── stores/           # Pinia 状态管理
│   ├── styles/           # 样式文件
│   ├── types/            # TypeScript 类型定义
│   ├── utils/            # 工具函数
│   ├── App.vue           # 应用入口
│   ├── main.ts           # 主入口
│   ├── manifest.json     # 应用配置
│   └── pages.json        # 页面配置
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发运行

```bash
# H5
npm run dev:h5

# 微信小程序
npm run dev:mp-weixin

# App
npm run dev:app
```

### 生产构建

```bash
# H5
npm run build:h5

# 微信小程序
npm run build:mp-weixin

# App
npm run build:app
```

## 配置说明

### 修改资源站地址

在 `src/utils/constants.ts` 中修改 `CMS_SOURCES` 配置：

```typescript
export const CMS_SOURCES: ICmsSource[] = [
  {
    name: '资源站名称',
    url: 'https://your-cms-api.com/api.php/provide/vod',
    type: 'cms',
    isActive: true
  }
]
```

### CMS API 接口说明

应用支持标准的 CMS 资源站 API，接口格式：

- 分类列表: `?ac=list`
- 视频列表: `?ac=list&t=分类ID&pg=页码`
- 视频详情: `?ac=detail&ids=视频ID`
- 搜索: `?ac=list&wd=关键词`

## 注意事项

1. 微信小程序需要在 `manifest.json` 中配置合法域名
2. App 端需要配置网络权限
3. 视频播放功能依赖原生 video 组件支持

## 开发规范

- 使用 Composition API + `<script setup>` 语法
- 优先使用 `interface` 定义类型
- 使用函数式编程，避免使用 Class
- 遵循 TypeScript 严格模式

## License

MIT
