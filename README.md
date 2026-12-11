# COMP1307 – Buổi 10: Smoke Test tự động Swag Labs (Playwright + TypeScript + POM)

- **Sinh viên:** Đặng Trung Tín
- **MSSV:** 50.01.104.161
- **Lớp:** COMP130702
- **Nhóm:** 3

## Cấu trúc Page Object Model (POM)
- `pages/LoginPage.ts`
- `pages/InventoryPage.ts`
- `pages/CartPage.ts`
- `pages/CheckoutPage.ts`
- `tests/swaglabs.smoke.spec.ts` (8 kiểm thử smoke, hỗ trợ biến môi trường `SAUCE_USER`)
- `.github/workflows/playwright.yml` (CI chạy trên Chromium, Firefox, WebKit + kiểm chứng `problem_user`)

## Cách chạy
```bash
npm install
npx playwright install
npx playwright test
# Mở rộng với problem_user:
SAUCE_USER=problem_user npx playwright test --project=chromium
```
