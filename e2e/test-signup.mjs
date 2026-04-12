import { chromium } from 'playwright';

const BASE = 'http://localhost:5173';

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();

  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  try {
    console.log('1. Go to signup page...');
    await page.goto(BASE + '/signup', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const body = await page.textContent('body');
    console.log('   Has signup form:', body.includes('إنشاء حساب') || body.includes('Signup'));
    console.log('   Has email field:', (await page.$('input[type="email"], input[name="email"]')) !== null);

    // Fill signup form
    console.log('2. Filling signup form...');
    const emailInput = await page.$('input[type="email"], input[name="email"]');
    if (emailInput) {
      await emailInput.fill('test@example.com');
      console.log('   Filled email');

      // Submit
      const submitBtn = await page.$('button[type="submit"]');
      if (submitBtn) {
        await submitBtn.click();
        await page.waitForTimeout(3000);
        console.log('   Submitted');
      }
    }

    const afterBody = await page.textContent('body');
    console.log('   After submit preview:', afterBody.slice(0, 300));

    console.log('\nConsole errors:', errors.length > 0 ? errors : 'none');

  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    await browser.close();
  }
}

run();