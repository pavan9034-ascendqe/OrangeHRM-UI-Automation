import { expect, type Locator, type Page } from '@playwright/test';
import { DIALOG } from '../constants/messages';

/** Green/blue toast messages in the bottom-left corner. */
export class Toast {
  readonly root: Locator;

  constructor(page: Page) {
    this.root = page.locator('.oxd-toast');
  }

  async expect(message: string): Promise<void> {
    await expect(this.root.filter({ hasText: message }).first()).toBeVisible();
  }
}

/** The "Are you Sure?" confirmation dialog and other oxd dialogs. */
export class ConfirmDialog {
  readonly root: Locator;

  constructor(page: Page) {
    this.root = page.locator('.oxd-dialog-sheet');
  }

  async expectDeleteConfirmation(text: string = DIALOG.deleteRecord): Promise<void> {
    await expect(this.root).toBeVisible();
    await expect(this.root).toContainText(DIALOG.title);
    await expect(this.root).toContainText(text);
    await expect(this.root.getByRole('button', { name: DIALOG.noCancel })).toBeVisible();
    await expect(this.root.getByRole('button', { name: DIALOG.yesDelete })).toBeVisible();
  }

  async confirm(name: string = DIALOG.yesDelete): Promise<void> {
    await this.root.getByRole('button', { name }).click();
    await expect(this.root).toHaveCount(0);
  }

  async cancel(name: string = DIALOG.noCancel): Promise<void> {
    await this.root.getByRole('button', { name }).click();
    await expect(this.root).toHaveCount(0);
  }
}
