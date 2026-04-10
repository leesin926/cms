export const STORAGE_KEYS = {
  FAVORITES: 'cms_favorites',
  HISTORY: 'cms_history',
  SOURCES: 'cms_sources',
  CURRENT_SOURCE: 'cms_current_source',
  PARSE_SOURCES: 'cms_parse_sources',
  IPTV_SOURCES: 'cms_iptv_sources'
}

export const DEFAULT_SOURCES = [
  {
    id: 'default-source-1',
    key: 'default-source-1',
    name: '光速资源',
    api: 'https://api.guangsuapi.com/api.php/provide/vod/',
    playUrl: '',
    search: true,
    group: '默认',
    type: 1 as const,
    ext: '',
    categories: '',
    isActive: true,
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'default-source-2',
    key: 'default-source-2',
    name: '无尽资源',
    api: 'https://api.wujinapi.me/api.php/provide/vod/',
    playUrl: '',
    search: true,
    group: '默认',
    type: 1 as const,
    ext: '',
    categories: '',
    isActive: false,
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'default-source-3',
    key: 'default-source-3',
    name: '快播资源',
    api: 'https://www.kuaibozy.com/api.php/provide/vod/',
    playUrl: '',
    search: true,
    group: '默认',
    type: 1 as const,
    ext: '',
    categories: '',
    isActive: false,
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: 'default-source-4',
    key: 'default-source-4',
    name: '天空资源',
    api: 'https://api.tiankongapi.com/api.php/provide/vod/',
    playUrl: '',
    search: true,
    group: '默认',
    type: 1 as const,
    ext: '',
    categories: '',
    isActive: false,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
]

export const DEFAULT_PARSE_SOURCES = [
  {
    id: 'default-parse-1',
    key: 'default-parse-1',
    name: '解析示例',
    api: 'https://jx.example.com/?url=',
    type: 1 as const,
    flag: ['qiyi', 'youku', 'mgtv'],
    headers: {},
    script: '',
    isActive: true,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
]

export const SOURCE_TYPES = {
  T0_XML: 0,
  T1_JSON: 1,
  T4_DRPYS: 6,
  T3_DRPY: 7,
  T4_CATVOD: 8,
  T3_XBPQ: 9,
  T3_XYQ: 10,
  T3_APPYSV2: 11,
  T3_PY: 12,
  T3_ALIST: 13
} as const

export const PARSE_TYPES = {
  WEB: 1,
  JSON: 2
} as const

export const IPTV_TYPES = {
  REMOTE: 1,
  LOCAL: 2,
  TEXT: 3
} as const
