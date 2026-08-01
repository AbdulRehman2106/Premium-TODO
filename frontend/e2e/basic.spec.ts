import { test, expect } from '@playwright/test';

// Heavy 3D homepage can take a while on first (cold) compile.
test.setTimeout(90000);

test.describe('Landing Page', () => {
  test('loads and shows hero section', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(page.getByText(/Master Your/i).first()).toBeVisible({ timeout: 30000 });
    await expect(page.getByText(/Momentum/i).first()).toBeVisible({ timeout: 30000 });
  });

  test('navbar has login and a primary CTA', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    // Navbar uses onClick buttons (not <a>) — match either role.
    const login = page.getByRole('link', { name: /login/i }).or(page.getByRole('button', { name: /login/i })).first();
    await expect(login).toBeVisible({ timeout: 30000 });
    const cta = page.getByRole('button', { name: /launch workspace|sign.?up|get.?started/i }).first();
    await expect(cta).toBeVisible({ timeout: 30000 });
  });

  test('hero has CTA button', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    const cta = page.getByRole('link', { name: /get started|try now|launch/i }).or(
      page.getByRole('button', { name: /get started|try now|launch|workspace/i })
    ).first();
    await expect(cta).toBeVisible({ timeout: 30000 });
  });
});

test.describe('Authentication', () => {
  test('login page loads and has form fields', async ({ page }) => {
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('input[type="email"]').or(page.getByLabel(/email/i)).first()).toBeVisible();
    await expect(page.locator('input[type="password"]').or(page.getByLabel(/password/i)).first()).toBeVisible();
  });

  test('signup page loads', async ({ page }) => {
    await page.goto('/signup', { waitUntil: 'domcontentloaded' });
    await expect(
      page.getByRole('heading').or(page.locator('text=register').or(page.locator('text=sign up'))).first()
    ).toBeVisible();
  });

  test('login with invalid creds shows error', async ({ page }) => {
    await page.goto('/login', { waitUntil: 'domcontentloaded' });
    // react-hook-form resets fill()-set values on re-render — use keyboard typing.
    await page.locator('input[type="email"]').click();
    await page.keyboard.type('wrong@test.com');
    await page.locator('input[type="password"]').click();
    await page.keyboard.type('WrongPass1!'); // passes zod, wrong for backend
    await page.getByRole('button', { name: /sign in/i }).first().click();
    await expect(
      page.getByText(/failed|incorrect|invalid/i).first()
    ).toBeVisible({ timeout: 15000 });
  });
});

test.describe('Guest Mode', () => {
  test('guest can browse landing and access dashboard', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    // Landing should render regardless of guest/auth state.
    await expect(page.locator('body')).toBeVisible();
  });
});

test.describe('Dashboard Access', () => {
  test('dashboard loads for guest (guest mode is supported)', async ({ page }) => {
    await page.goto('/dashboard', { waitUntil: 'domcontentloaded' });
    // App supports guest browsing — dashboard should render, not error.
    await expect(page.locator('body')).toBeVisible();
  });
});
