import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      // Em dev, encaminha /api/* para a API .NET e remove o prefixo /api,
      // já que as rotas do backend são /auth/login, /campanhas, etc.
      '/api': {
        target: 'http://localhost:5050',
        changeOrigin: true,
        rewrite: (caminho) => caminho.replace(/^\/api/, ''),
      },
    },
  },
})
