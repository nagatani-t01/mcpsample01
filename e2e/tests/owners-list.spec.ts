import { expect, test } from '@playwright/test';

import { takeScreenshot } from './helpers';

test.describe('飼い主一覧', () => {
  test('検索結果に飼い主が表示される', async ({ page }) => {
    await page.goto('/owners/list?lastName=');

    await expect(page.getByRole('heading', { name: '飼い主を探す' })).toBeVisible();
    // API 取得後は 0 件以外になる（CORS や API 不通だと 0 件のまま）
    await expect(page.getByRole('heading', { name: /^[1-9]\d* 件の飼い主が見つかりました$/ })).toBeVisible({
      timeout: 15_000,
    });

    // ヘッダ列（「ペット」は「ペットの種類」にも含まれるため exact）
    await expect(page.getByRole('columnheader', { name: '氏名' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'ペット', exact: true })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'ペットの種類', exact: true })).toBeVisible();

    // サンプルデータの飼い主リンク
    await expect(page.getByRole('link', { name: '山田 太郎' })).toBeVisible();

    await takeScreenshot(page, 'owners-list');
  });

  test('ホームから飼い主検索へ遷移できる', async ({ page }) => {
    await page.goto('/');
    await takeScreenshot(page, 'home');

    await page.getByRole('link', { name: '飼い主' }).click();
    await expect(page).toHaveURL(/\/owners/);
    await expect(page.getByRole('heading', { name: '飼い主を探す' })).toBeVisible();

    await takeScreenshot(page, 'owners-find');
  });

  test('姓「伊藤」で検索できる', async ({ page }) => {
    await page.goto('/owners/list');

    await expect(page.getByRole('heading', { name: '飼い主を探す' })).toBeVisible();
    await page.locator('input[name="filter"]').fill('伊藤');
    await page.getByRole('button', { name: '検索' }).click();

    await expect(page).toHaveURL(/lastName=%E4%BC%8A%E8%97%A4|lastName=伊藤/);
    await expect(page.getByRole('heading', { name: '1 件の飼い主が見つかりました' })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByRole('link', { name: '伊藤 健太' })).toBeVisible();

    await takeScreenshot(page, 'owners-search-ito');
  });
});

