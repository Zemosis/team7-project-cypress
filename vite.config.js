import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import istanbul from 'vite-plugin-istanbul'

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    // Only for `npm run test:coverage` (vite --mode coverage): instrument the
    // app's source so Cypress can measure which lines the tests executed.
    mode === 'coverage' && istanbul({ include: ['src/auth.js', 'src/LoginPage.jsx'], extension: ['.js', '.jsx'] }),
  ],
  server: {
    port: 5173,
    strictPort: true,
    // Don't reload the page when test reports are written.
    watch: { ignored: ['**/coverage/**', '**/results/**'] },
  },
}))
