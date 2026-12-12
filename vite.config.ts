import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // caminhos relativos: o site pode ser servido fora da raiz do domínio
  base: './',
  plugins: [react(), tailwindcss()],
});
