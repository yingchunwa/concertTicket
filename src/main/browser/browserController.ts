import { chromium, type BrowserContext, type Page } from 'playwright';

export interface BrowserController {
  open(url: string): Promise<Page>;
  close(): Promise<void>;
}

export function createBrowserController(userDataDir: string): BrowserController {
  let context: BrowserContext | undefined;

  return {
    async open(url: string) {
      context ??= await chromium.launchPersistentContext(userDataDir, {
        headless: false,
        viewport: { width: 1366, height: 860 },
      });
      const page = context.pages()[0] ?? (await context.newPage());
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      return page;
    },
    async close() {
      await context?.close();
      context = undefined;
    },
  };
}
