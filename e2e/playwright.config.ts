import { defineConfig, devices } from '@playwright/test';

/**
 * 画面 E2E。
 * - Dev Container 内: PLAYWRIGHT_BASE_URL=http://frontend:4444（.devcontainer で設定）
 * - ホスト側: 未設定なら http://localhost:4444
 * 前提: frontend / backend が起動していること。
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  timeout: 30_000,
  expect: {
    timeout: 10_000,
  },
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:4444',
    trace: 'on-first-retry',
    // 成功・失敗どちらでも終了時スクショを HTML レポートに添付
    screenshot: 'on',
    // コンテナ内は通常ヘッドレス。headed が必要な場合は xvfb-run などを利用
    headless: true,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
