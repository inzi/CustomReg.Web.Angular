import { test as setup, expect } from '@playwright/test';
import { TestConfig } from '../shared/test-config';
const fs = require('fs');

const authFile = 'playwright/.auth/user.json';

setup.use({
  viewport: {
    height: 1080,
    width: 1920,
  },
});

setup('authenticate', async ({ page }) => {
  let config: TestConfig = new TestConfig();
  if (fs.existsSync('test-config.json')) {
    let rawdata = fs.readFileSync('test-config.json');
    config = JSON.parse(rawdata);
  } else {
    config.userName = 'admin';
    config.password = '123QWEabc';
    let data = JSON.stringify(config);
    fs.writeFileSync('test-config.json', data);
  }
  //console.log(config);
  // log in as CRI Admin
  await page.goto('/account/login');
  await page.getByPlaceholder('User name or email *').click();
  await page.getByPlaceholder('User name or email *').fill(config.userName);
  await page.getByPlaceholder('User name or email *').press('Tab');
  await page.getByPlaceholder('Password *').fill(config.password);
  await page.getByRole('button', { name: 'Log in' }).click();

  // impersenate the Giant Admin
  await page.getByRole('link', { name: ' Clients' }).click();
  await page.getByRole('row', { name: ' Actions Giant The Giant' }).getByTestId('dropdownButton').click();
  await page.getByRole('link', { name: 'Login as this client' }).click();
  await page.getByRole('row', { name: 'Select admin admin (' }).getByRole('button').click();

  await expect(page).toHaveURL(/.*events/);
  // await page.getByLabel('dismiss cookie message').click();
  await page.waitForTimeout(500);

  await page.context().storageState({ path: authFile });
  // End of authentication steps.
});
