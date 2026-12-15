import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Porta fixa: a 5173 já é usada pelo container do Pindaíba, e o CORS do back
// libera exatamente esta origem (CORS_ALLOWED_ORIGINS).
export default defineConfig({
  plugins: [react()],
  server: { port: 5174, strictPort: true },
})
