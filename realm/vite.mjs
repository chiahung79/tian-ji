import base from '../vite.config.ts'
import { assemble } from './assemble.mjs'
export default {
  ...base,
  plugins: [
    ...base.plugins,
    {
      name: 'tian-ji-realm',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const path = req.url?.split('?')[0]
          if (path === '/duchuan/') {
            req.url = '/index.html'
            return next()
          }
          if (path !== '/' && path !== '/index.html') return next()
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.setHeader('Cache-Control', 'no-store')
          res.end(assemble('./duchuan/', '/realm/'))
        })
      },
    },
  ],
}
