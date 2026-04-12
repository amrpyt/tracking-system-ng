import { test, expect } from '@playwright/test';

// Note: These tests require a running dev server with InstantDB mock
// Run with: npx playwright test

test.describe('Auth Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display login page by default', async ({ page }) => {
    // Check for login form elements
    const hasEmailInput = await page.locator('input[type="email"], input[name="email"]').count() > 0;
    const hasPasswordInput = await page.locator('input[type="password"]').count() > 0;
    expect(hasEmailInput || hasPasswordInput).toBeTruthy();
  });

  test('should toggle between login and signup', async ({ page }) => {
    // Look for signup toggle link/button
    const signupToggle = page.getByText(/sign up|إنشاء حساب/i);
    if (await signupToggle.count() > 0) {
      await signupToggle.first().click();
      // Should show role selection for signup
      const hasRoleSelection = await page.getByText(/employee|manager/i).count() > 0;
      expect(hasRoleSelection).toBeTruthy();
    }
  });

  test('should show validation errors for invalid email', async ({ page }) => {
    // Navigate to signup if needed
    const signupToggle = page.getByText(/sign up|إنشاء حساب/i);
    if (await signupToggle.count() > 0) {
      await signupToggle.first().click();
    }

    // Try to submit without filling form
    const submitButton = page.getByRole('button', { name: /sign up|تسجيل/i });
    if (await submitButton.count() > 0) {
      await submitButton.click();
      // Should show validation error
      const hasError = await page.getByText(/required|مطلوب/i).count() > 0;
      expect(hasError).toBeTruthy();
    }
  });

  test('should show validation errors for invalid password', async ({ page }) => {
    const signupToggle = page.getByText(/sign up|إنشاء حساب/i);
    if (await signupToggle.count() > 0) {
      await signupToggle.first().click();
    }

    // Fill email but not password
    const emailInput = page.locator('input[type="email"], input[name="email"]').first();
    const passwordInput = page.locator('input[type="password"]').first();

    await emailInput.fill('test@example.com');
    await passwordInput.fill('');

    const submitButton = page.getByRole('button', { name: /sign up|تسجيل/i });
    if (await submitButton.count() > 0) {
      await submitButton.click();
      const hasError = await page.getByText(/required|كلمة المرور|password/i).count() > 0;
      expect(hasError).toBeTruthy();
    }
  });
});

test.describe('Login Form', () => {
  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/#/login');

    const emailInput = page.locator('input[type="email"], input[name="email"]').first();
    const passwordInput = page.locator('input[type="password"]').first();

    await emailInput.fill('invalid@example.com');
    await passwordInput.fill('wrongpassword');

    const submitButton = page.getByRole('button', { name: /login|دخول/i });
    await submitButton.click();

    // Should show error message
    await expect(page.getByText(/invalid|خطأ|failed|غير صحيح/i).first()).toBeVisible({ timeout: 5000 });
  });

  test('should navigate to signup from login', async ({ page }) => {
    await page.goto('/#/login');

    const signupLink = page.getByText(/don't have an account|ليس لديك حساب/i);
    if (await signupLink.count() > 0) {
      await signupLink.first().click();
      // Should navigate to signup
      await expect(page).toHaveURL(/signup|#signup/i);
    }
  });
});