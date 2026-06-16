import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { execFile } from 'child_process'
import { promisify } from 'util'

const execFileAsync = promisify(execFile)
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'

interface CacheEntry { body: string; ts: number }
const cache = new Map<string, CacheEntry>()
const CACHE_TTL = 10 * 60 * 1000  // 10分

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'yahoo-finance-proxy',
      configureServer(server) {
        server.middlewares.use('/api/yahoo', (req, res) => {
          const reqUrl = req.url ?? ''
          const targetUrl = `https://query2.finance.yahoo.com${reqUrl}`

          ;(async () => {
            const cached = cache.get(reqUrl)
            if (cached && Date.now() - cached.ts < CACHE_TTL) {
              res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'X-Cache': 'HIT' })
              res.end(cached.body)
              return
            }

            try {
              const { stdout } = await execFileAsync('curl', [
                '-s', '--max-time', '20', '--compressed',
                '-H', `User-Agent: ${UA}`,
                '-H', 'Accept: */*',
                '-H', 'Referer: https://finance.yahoo.com/',
                targetUrl,
              ], { maxBuffer: 10 * 1024 * 1024 })

              if (stdout.startsWith('{') && !stdout.includes('"Too Many')) {
                cache.set(reqUrl, { body: stdout, ts: Date.now() })
              }

              res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
              res.end(stdout)
            } catch (e) {
              res.writeHead(500, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
              res.end(JSON.stringify({ error: String(e) }))
            }
          })()
        })
      },
    },
  ],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
})
