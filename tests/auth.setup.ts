import { test as setup } from '@playwright/test';
import { ADMIN_STATE, requireCredentials } from '../config/environments';
import { LoginPage } from '../src/pages/auth/LoginPage';

setup('log in as Admin and save the session', async ({ page }) => {
  const { username, password } = requireCredentials();
  const login = new LoginPage(page);
  await login.open();
  await login.login(username, password);
  await page.context().storageState({ path: ADMIN_STATE });
});
