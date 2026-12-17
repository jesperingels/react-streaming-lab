import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests/browser', fullyParallel: false, workers: 1,
  use: { baseURL: 'http://127.0.0.1:3100', trace: 'retain-on-failure' },
  projects: [{name:'desktop',use:{...devices['Desktop Chrome']}},{name:'mobile',use:{...devices['iPhone 13'],defaultBrowserType:'chromium'}}],
  webServer: [
    {command:'node tests/mock-upstream.mjs',url:'http://127.0.0.1:3199/health',reuseExistingServer:false},
    {command:'node --import ./tests/mock-fetch.mjs node_modules/next/dist/bin/next start -p 3100',url:'http://127.0.0.1:3100',reuseExistingServer:false},
  ],
});
