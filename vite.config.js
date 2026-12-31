import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // GitHub Pages publica este repositório em /snippy-beta/.
  base: '/snippy-beta/',
});
