import { chromium } from 'playwright';

const BASE = 'http://localhost:5173';

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();

  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push('[ERROR] ' + msg.text());
  });

  try {
    console.log('1. Navigate to app...');
    await page.goto(BASE, { waitUntil: 'networkidle', timeout: 15000 });

    // Click signup tab
    console.log('2. Click signup tab...');
    const signupTab = await page.$('button:has-text("إنشاء حساب")');
    if (signupTab) await signupTab.click();
    await page.waitForTimeout(300);

    // Fill email and submit
    console.log('3. Fill and submit email...');
    await page.fill('input[type="email"]', 'playwright-test@test.com');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);

    // Enter magic code (6 digits)
    console.log('4. Enter magic code...');
    const codeInput = await page.$('#code');
    if (codeInput) {
      await codeInput.fill('123456');
      await page.click('button[type="submit"]:has-text("تحقق")');
      await page.waitForTimeout(3000);
    } else {
      console.log('   No code input found - might be already logged in or different flow');
      console.log('   URL:', page.url());
      console.log('   Body:', (await page.textContent('body')).slice(0, 400));
    }

    // Check if logged in
    console.log('\nCurrent URL:', page.url());
    const body = await page.textContent('body');

    if (body.includes('لوحة') || body.includes('dashboard') || page.url() !== BASE + '/') {
      console.log('✓ Logged in successfully');

      // Navigate to permits
      const permitsLink = await page.$('a[href="/permits"]');
      if (permitsLink) {
        console.log('\n5. Click permits link...');
        await permitsLink.click();
        await page.waitForTimeout(2000);

        console.log('   URL:', page.url());
        const permitBody = await page.textContent('body');
        console.log('   Has تصاريح:', permitBody.includes('تصاريح'));
        console.log('   Has جدول/table:', permitBody.includes('جدول') || permitBody.includes('جدول'));

        // Find permit detail links
        const links = await page.$$('a[href*="/permits/device/"], a[href*="/permits/excavation/"]');
        console.log('   Permit detail links:', links.length);

        if (links.length > 0) {
          console.log('\n6. Click first permit detail...');
          await links[0].click();
          await page.waitForTimeout(3000);

          console.log('   URL:', page.url());
          const detailBody = await page.textContent('body');
          console.log('   Has تعديل button:', detailBody.includes('تعديل'));
          console.log('   Has التأمين section:', detailBody.includes('التأمين'));
          console.log('   Has المياه section:', detailBody.includes('المياه') || detailBody.includes('المياه'));
          console.log('   Has الإشراف section:', detailBody.includes('الإشراف'));
          console.log('   Has checkpoint تم:', detailBody.includes('تم'));
          console.log('   Has ملف section:', detailBody.includes('ملف') || detailBody.includes('مرفق'));
          console.log('   Has سجل activity:', detailBody.includes('سجل') || detailBody.includes('النشاط'));

          // Test edit mode
          const editBtn = await page.$('button:has-text("تعديل"), a:has-text("تعديل")');
          if (editBtn) {
            console.log('\n7. Click edit button...');
            await editBtn.click();
            await page.waitForTimeout(1000);

            const editBody = await page.textContent('body');
            console.log('   Has حفظ button:', editBody.includes('حفظ'));
            console.log('   Has إلغاء button:', editBody.includes('إلغاء'));
          } else {
            console.log('\n7. No edit button found');
          }
        }
      }
    } else {
      console.log('Not logged in. URL:', page.url());
      console.log('Body preview:', body.slice(0, 500));
    }

    console.log('\nConsole errors:', errors.length > 0 ? errors : 'none');

  } catch (e) {
    console.error('Test error:', e.message);
  } finally {
    await browser.close();
  }
}

run();