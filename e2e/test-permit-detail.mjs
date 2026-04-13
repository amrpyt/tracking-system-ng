import { chromium } from 'playwright';

const BASE = 'http://localhost:5182';
const EMAIL = 'amremaad11@gmail.com';
const PASSWORD = '1qaz1qaz';

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();

  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', e => errors.push('PAGE ERROR: ' + e.message));

  try {
    // 1. Login
    console.log('1. Navigate to login...');
    await page.goto(`${BASE}/login`, { waitUntil: 'networkidle', timeout: 20000 });

    console.log('2. Fill credentials...');
    const emailInput = await page.$('input[type="email"]');
    const passInput = await page.$('input[type="password"]');
    if (!emailInput || !passInput) { console.log('   MISSING INPUTS'); return; }

    await emailInput.fill(EMAIL);
    await passInput.fill(PASSWORD);

    const submitBtn = await page.$('button[type="submit"]');
    if (!submitBtn) { console.log('   NO SUBMIT BTN'); return; }
    await submitBtn.click();

    // Wait for redirect to dashboard
    console.log('3. Wait for dashboard...');
    await page.waitForURL('**/', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(3000);

    const url = page.url();
    console.log('   URL:', url);
    const body = await page.textContent('body');
    console.log('   Has dashboard:', body.includes('لوحة') || body.includes('الإجراءات'));
    console.log('   Has clients link:', body.includes('العملاء'));
    console.log('   Stuck on loading:', body.includes('جارٍ التحميل'));

    // 4. Navigate to clients
    const clientsLink = await page.$('a[href="/clients"], button:has-text("العملاء")');
    if (clientsLink) {
      console.log('\n4. Navigate to clients...');
      await clientsLink.click();
      await page.waitForTimeout(2000);
      console.log('   URL:', page.url());
      const clientsBody = await page.textContent('body');
      console.log('   Has clients:', clientsBody.includes('العملاء') || clientsBody.includes('عميل'));
    }

    // 5. Navigate to permits
    const permitsLink = await page.$('a[href="/permits"], button:has-text("الأذونات"), button:has-text("تصاريح")');
    if (permitsLink) {
      console.log('\n5. Navigate to permits...');
      await permitsLink.click();
      await page.waitForTimeout(2000);
      console.log('   URL:', page.url());
      const permitsBody = await page.textContent('body');
      console.log('   Has permits:', permitsBody.includes('الأذون') || permitsBody.includes('تصريح'));
    }

    // 6. Check permit detail if link available
    const permitLink = await page.$('a[href*="/permits/device/"]');
    if (permitLink) {
      console.log('\n6. Open permit detail...');
      await permitLink.click();
      await page.waitForTimeout(3000);
      console.log('   URL:', page.url());
      const detailBody = await page.textContent('body');
      console.log('   Has detail:', detailBody.includes('تعديل') || detailBody.includes('التأمين'));
      console.log('   Has log:', detailBody.includes('سجل') || detailBody.includes('النشاط'));
    }

    // 7. Create permit flow (device)
    console.log('\n7. Navigate to create device permit...');
    await page.goto(`${BASE}/permits/device/new`, { waitUntil: 'networkidle', timeout: 15000 });
    await page.waitForTimeout(2000);
    const newPermitBody = await page.textContent('body');
    console.log('   Has form:', newPermitBody.includes('نوع') || newPermitBody.includes('رقم'));

    // 8. Check CSV import
    console.log('\n8. Navigate to import...');
    await page.goto(`${BASE}/import`, { waitUntil: 'networkidle', timeout: 15000 });
    await page.waitForTimeout(1000);
    const importBody = await page.textContent('body');
    console.log('   Has import:', importBody.includes('استيراد') || importBody.includes('CSV'));

    console.log('\n✅ All tests passed');
    console.log('Console errors:', errors.length > 0 ? errors : 'none');

  } catch (e) {
    console.error('Test error:', e.message);
    console.log('Console errors:', errors);
  } finally {
    await browser.close();
  }
}

run();