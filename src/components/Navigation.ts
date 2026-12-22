import { expect, type Locator, type Page } from '@playwright/test';
import { exact } from '../utils/text';

/** The left main menu (Admin, PIM, Leave, ...). */
export class SideMenu {
  constructor(private readonly page: Page) {}

  item(name: string): Locator {
    return this.page.locator('.oxd-main-menu a.oxd-main-menu-item').filter({ hasText: exact(name) });
  }

  async open(name: string): Promise<void> {
    await this.item(name).click();
    await expect(this.page.locator('.oxd-topbar-header-breadcrumb')).toContainText(name);
  }
}

/** The module top bar: direct tabs ("Employee List") and drop-down tabs ("Job" > "Job Titles"). */
export class TopBar {
  constructor(private readonly page: Page) {}

  tab(name: string): Locator {
    return this.page.locator('.oxd-topbar-body-nav-tab-item').filter({ hasText: exact(name) });
  }

  menu(): Locator {
    return this.page.locator('.oxd-topbar-body-nav .oxd-dropdown-menu');
  }

  menuItem(name: string): Locator {
    return this.menu().locator('.oxd-topbar-body-nav-tab-link').filter({ hasText: exact(name) });
  }

  /** Opens a drop-down tab and returns the texts of its items. */
  async openMenu(tab: string): Promise<string[]> {
    await this.tab(tab).click();
    await expect(this.menu()).toBeVisible();
    return (await this.menu().locator('.oxd-topbar-body-nav-tab-link').allInnerTexts()).map((t) => t.trim());
  }

  async open(tab: string, item?: string): Promise<void> {
    if (item) {
      if (!(await this.menu().isVisible())) await this.tab(tab).click();
      await this.menuItem(item).click();
    } else {
      await this.tab(tab).click();
    }
  }
}
