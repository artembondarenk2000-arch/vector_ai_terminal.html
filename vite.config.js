import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // ⚠️ IMPORTANT: replace with your repo name if deploying to username.github.io/repo
  base: '/REPO_NAME/'
})
