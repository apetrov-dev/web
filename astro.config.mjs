import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://apetrov.dev',
  build: {
    inlineStylesheets: 'never',
  },
});
