// browser-manager.ts
import { chromium, Browser, Page } from '@playwright/test';

export class BrowserManager {
    private static instance: BrowserManager;
    private browser: Browser | undefined;
    private page: Page | undefined;

    private constructor() {}

    public static getInstance(): BrowserManager {
        if (!BrowserManager.instance) {
            BrowserManager.instance = new BrowserManager();
        }
        return BrowserManager.instance;
    }

    public async launchBrowser(): Promise<void> {
        if (!this.browser) {
            this.browser = await chromium.launch();
            this.page = await this.browser.newPage();
        }
    }

    public async getBrowser(): Promise<Browser> {
        if (!this.browser) {
           await this.launchBrowser();
        }
        return this.browser!;
    }

    public async getPage(): Promise<Page> {
        if (!this.page) {
            if (!this.browser) {
                await this.launchBrowser();
            }
        }
        return this.page!;
    }
}
