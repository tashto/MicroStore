import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        // This configures the dev server
        port: 5173, // This is the default Vite port
        open: true // Automatically open the app in the browser on `npm run dev`
    }
})
