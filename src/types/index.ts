export interface IVideoItem {
  vod_id: number | string
  vod_name: string
  vod_pic: string
  vod_remarks: string
  vod_year: string
  vod_area: string
  vod_director: string
  vod_actor: string
  vod_content: string
  vod_play_url: string
  vod_play_from: string
  type_name: string
  type_id: number | string
  vod_score: string
  vod_en?: string
  vod_time?: string
}

export interface ICategoryItem {
  type_id: number | string
  type_name: string
  type_pid?: number | string
}

export interface ISearchResult {
  code: number
  msg: string
  page: number | string
  pagecount: number
  limit: string
  total: number
  list: IVideoItem[]
  class?: ICategoryItem[]
}

export interface IDetailResult {
  code: number
  msg: string
  list: IVideoItem[]
}

export type SourceType = 0 | 1 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13

export interface ICmsSource {
  id?: string
  key?: string
  name: string
  api: string
  playUrl?: string
  search?: boolean | number
  group?: string
  type: SourceType
  ext?: string
  categories?: string
  isActive: boolean
  createdAt?: number
  updatedAt?: number
  url?: string
}

export type ParseType = 1 | 2

export interface IParseSource {
  id?: string
  key?: string
  name: string
  api: string
  type: ParseType
  flag?: string[]
  headers?: Record<string, string>
  script?: string
  isActive: boolean
  createdAt?: number
  updatedAt?: number
  url?: string
}

export type IptvType = 1 | 2 | 3

export interface IIptvSource {
  id?: string
  key?: string
  name: string
  api: string
  type: IptvType
  epg?: string
  logo?: string
  headers?: Record<string, string>
  isActive: boolean
  createdAt?: number
  updatedAt?: number
  url?: string
}

export interface IChannel {
  id?: string
  name: string
  api: string
  logo?: string
  playback?: string
  group?: string
  createdAt?: number
  updatedAt?: number
  url?: string
}

export interface IPlayInfo {
  url: string
  from: string
  title: string
}

export interface IFavoriteItem {
  vod_id: string | number
  vod_name: string
  vod_pic: string
  vod_remarks: string
  add_time: number
}

export interface IHistoryItem {
  vod_id: string | number
  vod_name: string
  vod_pic: string
  vod_remarks: string
  play_url: string
  play_index: number
  play_time: number
  add_time: number
}
