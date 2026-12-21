import { defineConfig } from 'vite'
import dappfence from '@dappfence/vite'

export default defineConfig({
  plugins: [
    dappfence()
  ]
})
