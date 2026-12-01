import { type Page, test } from '@playwright/test';
import path from 'node:path';

/** フルページのスクショを screenshots/ に保存し、レポートにも添付する */
export async function takeScreenshot(page: Page, name: string): Promise<void> {
  const filePath = path.join('screenshots', `${name}.png`);
  await page.screenshot({ path: filePath, fullPage: true });
  await test.info().attach(name, {
    path: filePath,
    contentType: 'image/png',
  });
}
