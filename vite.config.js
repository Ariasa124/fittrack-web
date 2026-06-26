import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react' // <--- DIUBAH KE PLUGIN STANDAR VITE
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
})