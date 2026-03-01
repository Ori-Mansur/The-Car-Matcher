import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // output: 'static' is now the default and handles hybrid naturally
  integrations: [vue()],
  vite: {
    plugins: [tailwindcss()],
  },
});