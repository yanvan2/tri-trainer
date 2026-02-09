import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // If building for mobile, use relative paths. 
  // If building for web, use /tri-trainer/
  const base = mode === 'mobile' ? './' : '/tri-trainer/';

  return {
    plugins: [react()],
    base: base,
    server: {
      proxy: {
        '/auth': 'http://localhost:3000',
        '/api': 'http://localhost:3000'
      }
    }
  }
})
