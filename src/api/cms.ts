import type { ISearchResult, IDetailResult, ICategoryItem } from '@/types'

interface IRequestOptions {
  url: string
  method?: 'GET' | 'POST'
  data?: Record<string, any>
  timeout?: number
  header?: Record<string, string>
}

const BASE_TIMEOUT = 30000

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

function getProxyUrl(baseUrl: string): string {
  if (!isH5() || !isDev()) {
    return baseUrl
  }
  
  return '/cms-api'
}

function request<T>(options: IRequestOptions): Promise<T> {
  return new Promise((resolve, reject) => {
    console.log('[API Request] Starting request to:', options.url)
    console.log('[API Request] Is H5:', isH5())
    console.log('[API Request] Is Dev:', isDev())
    
    const timestamp = Date.now()
    const url = options.url.includes('?') 
      ? `${options.url}&t=${timestamp}`
      : `${options.url}?t=${timestamp}`
    
    console.log('[API Request] Final URL:', url)
    
    const timeout = options.timeout || BASE_TIMEOUT
    console.log('[API Request] Timeout:', timeout, 'ms')
    
    uni.request({
      url,
      method: options.method || 'GET',
      data: options.data,
      timeout,
      header: {
        ...options.header,
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      },
      success: (res) => {
        console.log('[API Response]', options.url, res)
        console.log('[API Status Code]', res.statusCode)
        console.log('[API Response Type]', typeof res.data)
        
        if (res.statusCode === 200) {
          const data = res.data
          
          if (typeof data === 'string') {
            if (data.includes('<!DOCTYPE') || data.includes('<html')) {
              console.error('[API Error] Received HTML instead of JSON')
              console.error('[API HTML Response]', data.substring(0, 500))
              reject(new Error('接口返回了 HTML 页面，可能是资源站地址错误或资源站已失效'))
              return
            }
            
            try {
              const parsed = JSON.parse(data)
              console.log('[API Parsed Data]', JSON.stringify(parsed, null, 2))
              resolve(parsed as T)
            } catch (parseError) {
              console.error('[API Parse Error]', parseError)
              console.error('[API Raw Data]', data.substring(0, 500))
              reject(new Error('接口返回的数据格式错误，无法解析为 JSON'))
            }
          } else {
            console.log('[API Response Data]', JSON.stringify(data, null, 2))
            resolve(data as T)
          }
        } else if (res.statusCode === 304) {
          console.warn('[API 304] Using cached response, please refresh')
          reject(new Error('请刷新页面重试'))
        } else {
          console.error('[API HTTP Error]', res.statusCode)
          reject(new Error(`HTTP Error: ${res.statusCode}`))
        }
      },
      fail: (error: any) => {
        console.error('[API Error]', options.url, error)
        console.error('[API Error] Error details:', JSON.stringify(error, null, 2))
        
        const errorMsg = error?.errMsg || error?.message || '请求失败'
        if (errorMsg.includes('timeout') || errorMsg.includes('超时')) {
          reject(new Error('请求超时，请检查网络连接或资源站是否可访问'))
        } else if (errorMsg.includes('fail')) {
          reject(new Error(`请求失败: ${errorMsg}`))
        } else {
          reject(new Error(errorMsg))
        }
      }
    })
  })
}

export interface ICmsApi {
  getCategories(): Promise<ICategoryItem[]>
  getList(params: { ac?: string; t?: string | number; pg?: number; wd?: string }): Promise<ISearchResult>
  getDetail(params: { ids: string | number }): Promise<IDetailResult>
  search(keyword: string, page?: number): Promise<ISearchResult>
}

export function createCmsApi(baseUrl: string): ICmsApi {
  const proxyUrl = getProxyUrl(baseUrl)
  
  const buildUrl = (params: Record<string, any>) => {
    const query = Object.entries(params)
      .filter(([_, value]) => value !== undefined && value !== '')
      .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`)
      .join('&')
    
    if (isH5() && isDev()) {
      try {
        const url = new URL(baseUrl)
        const proxyQuery = new URLSearchParams({
          target: url.origin,
          path: url.pathname,
          query: query
        })
        return `${proxyUrl}?${proxyQuery.toString()}`
      } catch {
        return `${baseUrl}?${query}`
      }
    }
    
    return `${baseUrl}?${query}`
  }

  return {
    async getCategories(): Promise<ICategoryItem[]> {
      const url = buildUrl({ ac: 'list' })
      const result = await request<ISearchResult>({ url })
      
      if (result.code !== 1) {
        throw new Error(result.msg || '获取分类失败')
      }
      
      return result.class || []
    },

    async getList(params): Promise<ISearchResult> {
      const url = buildUrl({ ac: params.ac || 'list', ...params })
      const result = await request<ISearchResult>({ url })
      
      if (result.code !== 1) {
        throw new Error(result.msg || '获取列表失败')
      }
      
      return result
    },

    async getDetail(params): Promise<IDetailResult> {
      const url = buildUrl({ ac: 'detail', ...params })
      const result = await request<IDetailResult>({ url })
      
      if (result.code !== 1) {
        throw new Error(result.msg || '获取详情失败')
      }
      
      return result
    },

    async search(keyword: string, page: number = 1): Promise<ISearchResult> {
      const url = buildUrl({ ac: 'videolist', wd: keyword, pg: page })
      const result = await request<ISearchResult>({ url })
      
      if (result.code !== 1) {
        throw new Error(result.msg || '搜索失败')
      }
      
      return result
    }
  }
}

let currentApi: ICmsApi | null = null
let currentBaseUrl: string = ''

export function getCurrentApi(): ICmsApi {
  const baseUrl = uni.getStorageSync('cms_base_url') || 'https://example.com/api.php/provide/vod'
  
  if (!currentApi || currentBaseUrl !== baseUrl) {
    currentApi = createCmsApi(baseUrl)
    currentBaseUrl = baseUrl
  }
  
  return currentApi
}

export function setCurrentApi(baseUrl: string): void {
  currentApi = createCmsApi(baseUrl)
  currentBaseUrl = baseUrl
  uni.setStorageSync('cms_base_url', baseUrl)
}
