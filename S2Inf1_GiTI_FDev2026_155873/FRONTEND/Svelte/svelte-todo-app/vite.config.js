import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

export default defineConfig({
  plugins: [svelte()],
  server: {
    port: 4000,         // <-- Tutaj wpisujesz swój nowy port
    strictPort: true    // Opcjonalnie: wymusza dokładnie ten port (jeśli zajęty, rzuci błędem, a nie poszuka kolejnego)
  }
})