import { defineConfig, loadEnv } from 'vite'
import tailwind from '@tailwindcss/vite'

export default defineConfig(({mode}) => ({
  plugins: [tailwind()],
  server: {proxy: {'/api': 'http://127.0.0.1:' + (loadEnv(mode, '.', 'PORT').PORT || 3001)}}
}))
