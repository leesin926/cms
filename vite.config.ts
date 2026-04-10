import { defineConfig, Plugin } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
import { resolve } from 'path'
import http from 'http'
import https from 'https'

// CMS API 代理插件
const cmsProxyPlugin: Plugin = {
  name: 'cms-proxy',
  configureServer(server) {
    server.middlewares.use(async (req: any, res: any, next) => {
      const url = req.url || ''

      // 只处理 /cms-api 请求
      if (!url.startsWith('/cms-api')) {
        return next()
      }

      try {
        const parsedUrl = new URL(url, 'http://localhost:3000')
        const target = parsedUrl.searchParams.get('target')
        const apiPath = parsedUrl.searchParams.get('path') || '/api.php/provide/vod'
        const query = parsedUrl.searchParams.get('query') || ''

        if (!target) {
          res.statusCode = 400
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ code: 0, msg: 'Missing target parameter' }))
          return
        }

        const targetUrl = new URL(target)
        const fullPath = apiPath + (query ? `?${query}` : '')

        console.log(`[CMS Proxy] ${req.method} ${target}${fullPath}`)

        // 转发请求到目标服务器
        const options = {
          hostname: targetUrl.hostname,
          port: targetUrl.port || (targetUrl.protocol === 'https:' ? 443 : 80),
          path: fullPath,
          method: req.method || 'GET',
          headers: {
            ...req.headers,
            host: targetUrl.host,
            origin: target,
            referer: target + '/',
            'Accept-Encoding': 'gzip, deflate' // 接受压缩响应
          }
        }

        const protocol = targetUrl.protocol === 'https:' ? https : http

        const proxyReq = protocol.request(options, (proxyRes) => {
          // 设置 CORS 头
          res.setHeader('Access-Control-Allow-Origin', '*')
          res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
          res.setHeader('Access-Control-Allow-Headers', '*')

          // 如果是 OPTIONS 请求，直接返回
          if (req.method === 'OPTIONS') {
            res.statusCode = 200
            res.end()
            return
          }

          res.statusCode = proxyRes.statusCode || 200
          
          Object.keys(proxyRes.headers).forEach(key => {
            if (key.toLowerCase() !== 'transfer-encoding') {
              res.setHeader(key, proxyRes.headers[key] as string)
            }
          })
          
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          
          proxyRes.pipe(res)

          proxyRes.on('error', (err: Error) => {
            console.error('[CMS Proxy Response Error]', err.message)
            res.statusCode = 502
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ code: 0, msg: err.message }))
          })
        })

        proxyReq.on('error', (err) => {
          console.error('[CMS Proxy Error]', err.message)
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ code: 0, msg: 'Proxy error: ' + err.message }))
        })

        proxyReq.end()

      } catch (error: any) {
        console.error('[CMS Proxy Parse Error]', error.message)
        res.statusCode = 500
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ code: 0, msg: error.message }))
      }
    })
  }
}

export default defineConfig({
  plugins: [uni(), cmsProxyPlugin],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    port: 3000,
    host: '0.0.0.0'
  }
})
