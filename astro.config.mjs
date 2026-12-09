// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://bravix.work',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
