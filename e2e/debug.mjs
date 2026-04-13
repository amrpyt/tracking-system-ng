import { chromium } from 'playwright';

const BASE = 'http://localhost:5183';

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext();
  const page = await ctx.newPage();

  const logs = [];
  page.on('console', msg => logs.push(msg.type() + ': ' + msg.text()));
  page.on('pageerror', e => logs.push('PAGE ERROR: ' + e.message));

  try {
    console.log('1. Navigate...');
    await page.goto(BASE, { waitUntil: 'networkidle', timeout: 20000 });
    await page.waitForTimeout(3000);

    // Get root content
    const root = await page.$('#root');
    const inner = root ? await root.innerHTML() : 'NO #root';
    console.log('Root innerHTML length:', inner.length);
    console.log('Root innerHTML preview:', inner.slice(0, 500));

    console.log('\nConsole logs:', logs.slice(0, 10));

  } catch (e) {
    console.error('Error:', e.message);
    console.log('Logs so far:', logs);
  } finally {
    await browser.close();
  }
}

run();