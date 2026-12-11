import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

const DEFAULT_USER = process.env.SAUCE_USER ?? 'standard_user';
const DEFAULT_PASS = process.env.SAUCE_PASS ?? 'secret_sauce';

test.describe('Swag Labs – Bộ Smoke Test (8 ca chuẩn POM)', () => {
  test('1. Đăng nhập thành công', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.loginAs(DEFAULT_USER, DEFAULT_PASS);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('2. Tài khoản bị khóa bị từ chối', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.loginAs('locked_out_user', DEFAULT_PASS);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Sorry, this user has been locked out.');
  });

  test('3. Sai mật khẩu bị từ chối', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.loginAs(DEFAULT_USER, 'wrong_password');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Username and password do not match');
  });

  test('4. Sắp xếp giá thấp -> cao (danh sách giá tăng dần)', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.loginAs(DEFAULT_USER, DEFAULT_PASS);

    await inventoryPage.sortBy('lohi');
    const prices = await inventoryPage.getPrices();
    const sorted = [...prices].sort((a, b) => a - b);

    expect(prices.length).toBeGreaterThan(0);
    expect(prices).toEqual(sorted);
  });

  test('5. Thêm 2 sản phẩm vào giỏ, biểu tượng giỏ hiện 2', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.loginAs(DEFAULT_USER, DEFAULT_PASS);

    await inventoryPage.addProductBySlug('sauce-labs-backpack');
    await inventoryPage.addProductBySlug('sauce-labs-bike-light');

    await expect(inventoryPage.cartBadge).toHaveText('2');
  });

  test('6. Xóa sản phẩm khỏi giỏ', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.loginAs(DEFAULT_USER, DEFAULT_PASS);

    await inventoryPage.addProductBySlug('sauce-labs-backpack');
    await inventoryPage.addProductBySlug('sauce-labs-bike-light');
    await expect(inventoryPage.cartBadge).toHaveText('2');

    await inventoryPage.removeProductBySlug('sauce-labs-backpack');
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });

  test('7. Thanh toán thiếu Postal Code báo lỗi', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.goto();
    await loginPage.loginAs(DEFAULT_USER, DEFAULT_PASS);

    await inventoryPage.addProductBySlug('sauce-labs-backpack');
    await inventoryPage.openCart();
    await cartPage.proceedToCheckout();

    await checkoutPage.fillCustomerInfo('Tin', 'Dang', '');
    await checkoutPage.clickContinue();

    await expect(checkoutPage.errorMessage).toBeVisible();
    await expect(checkoutPage.errorMessage).toContainText('Error: Postal Code is required');
  });

  test('8. Mua hàng đầu–cuối (Backpack + Bike Light) và kiểm tra tổng tiền', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.goto();
    await loginPage.loginAs(DEFAULT_USER, DEFAULT_PASS);

    await inventoryPage.addProductBySlug('sauce-labs-backpack');
    await inventoryPage.addProductBySlug('sauce-labs-bike-light');
    await inventoryPage.openCart();
    await expect(cartPage.cartItems).toHaveCount(2);

    await cartPage.proceedToCheckout();
    await checkoutPage.fillCustomerInfo('Tin', 'Dang', '700000');
    await checkoutPage.clickContinue();

    await expect(checkoutPage.subtotalLabel).toHaveText('Item total: $39.98');
    await expect(checkoutPage.taxLabel).toHaveText('Tax: $3.20');
    await expect(checkoutPage.totalLabel).toHaveText('Total: $43.18');

    await checkoutPage.clickFinish();
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  });
});
