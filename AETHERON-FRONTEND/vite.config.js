import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Disable source maps to hide source code
    sourcemap: false,
    // Minify the code
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.log in production
        drop_debugger: true, // Remove debugger statements
      },
      mangle: {
        // Mangle variable names to make code unreadable
        toplevel: true,
      },
      format: {
        comments: false, // Remove all comments
      },
    },
    // Optimize chunks
    rollupOptions: {
      output: {
        // Obfuscate file names
        entryFileNames: 'assets/[hash].js',
        chunkFileNames: 'assets/[hash].js',
        assetFileNames: 'assets/[hash].[ext]',
        // Optimize chunk splitting
        manualChunks: undefined,
      },
    },
  },
  // Development server settings
  server: {
    // Hide source in dev mode too
    sourcemapIgnoreList: () => true,
    proxy: {
      '/groq': {
        target: 'https://api.groq.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/groq/, ''),
        secure: false
      }
    }
  },
})
