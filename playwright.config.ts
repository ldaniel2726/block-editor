import { defineConfig } from '@playwright/test';

const pages = process.env.GITHUB_PAGES === 'true';
const baseURL = pages ? 'http://127.0.0.1:3127/block-editor/' : 'http://127.0.0.1:3127/';
export default defineConfig({
  testDir: './tests',
  use: { baseURL, channel: process.env.PLAYWRIGHT_CHANNEL },
  webServer: {
    command: pages
      ? 'python3 -m http.server 3127 --bind 127.0.0.1 --directory .pages-test'
      : 'npm run start -- --hostname 127.0.0.1 --port 3127',
    url: baseURL,
  },
});
