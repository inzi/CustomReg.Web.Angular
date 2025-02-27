import { test, expect, type Page } from '@playwright/test';

test.use({
  viewport: {
    height: 1080,
    width: 1920,
  },
});

test.describe('Member Registration', () => {
  test('should be able to register using member link', async ({ page }) => {});
});
