import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function helpHaloApiPlugin() {
  return {
    name: 'helphalo-api-middleware',
    async configureServer(server) {
      const [{ createDatabase }, { createRequestHandler }] = await Promise.all([
        import('./server/db.js'),
        import('./server/app.js'),
      ])
      const db = createDatabase()
      const apiHandler = createRequestHandler(db)

      server.middlewares.use((req, res, next) => {
        if (req.url && req.url.startsWith('/api')) {
          apiHandler(req, res)
          return
        }
        next()
      })

      server.httpServer?.once('close', () => {
        db.close()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), helpHaloApiPlugin()],
  preview: {
    proxy: {
      '/api': 'http://127.0.0.1:4000',
    },
  },
})
