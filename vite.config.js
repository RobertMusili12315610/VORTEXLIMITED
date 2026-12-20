import { defineConfig } from 'vite'

export default defineConfig({
  // Automatic JSX runtime: no need to `import React` in every file
  esbuild: { jsx: 'automatic' },
  build: {
    target: 'es2019',
    cssCodeSplit: false,
    sourcemap: false,
  },
})
