import { Page, Locator } from '@playwright/test';

// หน้าตะกร้า 
export class CartPage {
  readonly page: Page;
  readonly items: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.items = page.getByTestId('inventory-item');
    this.checkoutButton = page.getByTestId('checkout');
  }

  // product เช่น 'sauce-labs-backpack'
  async removeItem(product: string) {
    await this.page.getByTestId(`remove-${product}`).click();
  }

  async checkout() {
    await this.checkoutButton.click();
  }
}