// Run with Node.js and Playwright available via NODE_PATH.
// All wishes requests are intercepted; no test data reaches the live service.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const { chromium, webkit } = require('playwright');

const root = path.resolve(__dirname, '../..');
const output = path.resolve(process.argv[2] || path.join(root, '../invitation-checks'));
const prefix = '/cuoi/duclong-anhnguyet/';
const wishes = Array.from({ length: 65 }, (_, i) => ({
 n: `Khách ${i + 1}`,
 a: i % 4 === 0 ? 'Chắc chắn sẽ đến' : '',
 m: i === 0 ? 'Chúc hạnh phúc! '.repeat(30) : i === 7 ? '<img src=x onerror="window.injected=1"> & lời chúc' : 'Chúc hai bạn hạnh phúc!'
}));
const checks = [];
let mockedWrites = 0;
let blockedWrites = 0;
const mime = { '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4' };
const server = http.createServer(async (req, res) => {
 try {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const relative = pathname.startsWith(prefix) ? pathname.slice(prefix.length) : pathname.slice(1);
  let file = path.resolve(root, relative || '.');
  if (file !== root && !file.startsWith(root + path.sep)) throw new Error('Invalid path');
  if ((await fs.stat(file)).isDirectory()) file = path.join(file, 'index.html');
  res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
  res.end(await fs.readFile(file));
 } catch (error) { res.writeHead(404); res.end('Not found'); }
});

function record(name, details = {}) { checks.push({ name, ...details }); console.log('PASS', name); }

async function contextFor(browser, viewport, options = {}) {
 const context = await browser.newContext({ viewport, isMobile: viewport.width < 700, hasTouch: viewport.width < 700, deviceScaleFactor: 1 });
 await context.route('**/*', async route => {
  const request = route.request();
  const url = new URL(request.url());
  if (url.pathname === '/wishes') {
   if (request.method() !== 'GET') mockedWrites++;
   return route.fulfill({ status: options.offline ? 503 : 200, json: options.offline ? {} : wishes });
  }
  if (!['GET', 'HEAD'].includes(request.method())) { blockedWrites++; return route.abort(); }
  if (url.hostname === '127.0.0.1' || ['fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname)) return route.continue();
  return route.abort();
 });
 if (options.offline) await context.addInitScript(items => {
  if (!localStorage.getItem('dl-an-wishes-trai')) localStorage.setItem('dl-an-wishes-trai', JSON.stringify(items));
 }, wishes);
 return context;
}

async function openPage(context, url) {
 const page = await context.newPage();
 const errors = [];
 page.on('pageerror', error => errors.push(error.message));
 await page.goto(url);
 await page.evaluate(() => document.fonts.ready);
 return { page, errors };
}

async function scrollCheck(page, label) {
 await page.waitForFunction(() => document.body.classList.contains('ready'));
 assert.equal(await page.locator('#autos .bars').innerText(), 'DỪNG');
 assert.equal(await page.locator('#autos').getAttribute('aria-pressed'), 'true');
 const first = await page.evaluate(() => scrollY);
 await page.waitForTimeout(1100);
 const later = await page.evaluate(() => scrollY);
 assert(later > first + 8, `Auto-scroll did not move (${first} -> ${later})`);
 await page.locator('#autos').click();
 assert.equal(await page.locator('#autos .bars').innerText(), 'TIẾP TỤC');
 const stopped = await page.evaluate(() => scrollY);
 await page.waitForTimeout(4400);
 assert.equal(await page.evaluate(() => scrollY), stopped, 'Explicit stop resumed on its own');
 await page.locator('#autos').click();
 const resumed = await page.evaluate(() => scrollY);
 await page.waitForTimeout(1000);
 assert((await page.evaluate(() => scrollY)) > resumed + 8);
 await page.locator('#autos').click();
 // Rapid stop/start must not accumulate requestAnimationFrame loops.
 await page.evaluate(() => { for (let i = 0; i < 20; i++) document.getElementById('autos').click(); });
 const stable = await page.evaluate(() => scrollY);
 await page.waitForTimeout(250);
 assert.equal(await page.evaluate(() => scrollY), stable);
 await page.evaluate(() => { scrollTo(0, document.documentElement.scrollHeight); document.getElementById('autos').click(); });
 await page.waitForFunction(() => document.getElementById('autos').getAttribute('aria-pressed') === 'false');
 record(label + ': auto-scroll, stop >4s, resume, rapid toggle, bottom stop');
}

async function wishesCheck(page, label) {
 await page.locator('#wl').scrollIntoViewIfNeeded();
 await page.locator('#wl').focus();
 await page.waitForTimeout(600);
 assert.equal(await page.locator('#wl > div').count(), 65);
 assert.equal(await page.locator('#wl img').count(), 0);
 const measure = () => {
  const list = document.getElementById('wl');
  const r = list.getBoundingClientRect();
  return { count: list.children.length, visible: [...list.children].filter(el => {
   const item = el.getBoundingClientRect(); return item.top < r.bottom - .1 && item.bottom > r.top + .1;
  }).length, height: list.clientHeight, total: list.scrollHeight, width: list.clientWidth, contentWidth: list.scrollWidth };
 };
 const first = await page.evaluate(measure);
 assert(first.visible <= 5);
 assert(first.total > first.height);
 assert(first.contentWidth <= first.width + 1);
 assert.equal(await page.locator('#autos .bars').innerText(), 'TIẾP TỤC');
 await page.screenshot({ path: path.join(output, label + '-wishes.png') });
 const pageY = await page.evaluate(() => scrollY);
 await page.evaluate(() => { const list = document.getElementById('wl'); list.scrollTop = list.scrollHeight; });
 const last = await page.evaluate(measure);
 assert(last.visible <= 5);
 assert.equal(await page.evaluate(() => scrollY), pageY);
 const reachable = await page.evaluate(() => {
  const list = document.getElementById('wl');
  return Math.abs(list.lastElementChild.getBoundingClientRect().bottom - list.getBoundingClientRect().bottom) < 2;
 });
 assert(reachable, 'Final wish is unreachable');
 await page.waitForTimeout(4200);
 assert.equal(await page.evaluate(() => scrollY), pageY, 'Reading wishes should keep page paused');
 const maxVisible = await page.evaluate(() => {
  const list = document.getElementById('wl');let max = 0;
  for (let y = 0; y <= list.scrollHeight; y += 13) {
   list.scrollTop = y;const bounds = list.getBoundingClientRect();
   max = Math.max(max, [...list.children].filter(el => {
    const r = el.getBoundingClientRect();return r.top < bounds.bottom - .1 && r.bottom > bounds.top + .1;
   }).length);
  }
  return max;
 });
 assert(maxVisible <= 5, 'More than five wishes appear during scrolling');
 record(label + ': all 65 wishes retained, <=5 visible including partial cards, last reachable, inner scroll', { first, last, maxVisible });
}

async function invitationCheck(browser, base, label, viewport, route, natural = false) {
 const context = await contextFor(browser, viewport);
 const { page, errors } = await openPage(context, base + route);
 assert.equal(await page.locator('#gname').innerText(), 'Quý khách');
 await page.screenshot({ path: path.join(output, label + '-cover.png') });
 await page.locator('#openBtn').click();
 await page.waitForFunction(() => document.getElementById('story').classList.contains('on'));
 assert.equal(await page.evaluate(() => document.body.classList.contains('locked')), true);
 assert.equal(await page.evaluate(() => scrollY), 0);
 if (natural) {
  // Run the real timing (about 75 seconds) to verify the last scene exits unaided.
  await page.waitForFunction(() => document.body.classList.contains('ready'), null, { timeout: 105000 });
  record(label + ': entire short film finishes automatically');
 } else {
  await page.locator('#skip').click();
 }
 await scrollCheck(page, label);
 await wishesCheck(page, label);
 assert.deepEqual(errors, []);
 assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
 record(label + ': no JavaScript errors or horizontal overflow');
 await context.close();
}

async function generatorCheck(browser, base, label, viewport) {
 const context = await contextFor(browser, viewport);
 await context.grantPermissions(['clipboard-read', 'clipboard-write']);
 const { page, errors } = await openPage(context, base + 'moi/index.html');
 const special = 'Ông Bà & Gia đình + # ? / " <img src=x onerror=alert(1)> 💌';
 const names = ['  Nguyễn  Ánh Nguyệt  ', 'NGUYỄN ÁNH NGUYỆT', 'Nguyễn Ánh Nguyệt'.normalize('NFD'), '', special, 'Anh Long'];
 await page.locator('#names').fill(names.join('\n'));
 await page.locator('#generate').click();
 assert.equal(await page.locator('#results li').count(), 3);
 assert.match(await page.locator('#status').innerText(), /bỏ 2 tên trùng/);
 assert.equal(await page.locator('#results img').count(), 0);
 let links = await page.locator('#results a').evaluateAll(nodes => nodes.map(node => node.href));
 assert.equal(new URL(links[0]).origin, new URL(base).origin);
 assert.equal(new URL(links[0]).pathname, new URL(base).pathname);
 assert.equal(new URL(links[0]).searchParams.get('khach'), 'Nguyễn Ánh Nguyệt');
 assert.equal(new URL(links[1]).searchParams.get('khach'), special);
 await page.locator('#results button').nth(1).click();
 assert.equal(await page.evaluate(() => navigator.clipboard.readText()), links[1]);
 await page.locator('#copyAll').click();
 const copied = await page.evaluate(() => navigator.clipboard.readText());
 assert.equal(copied.split('\n').length, 3);
 assert(copied.includes(special + ': ' + links[1]));
 await page.locator('[name="side"][value="nha-gai/"]').check();
 links = await page.locator('#results a').evaluateAll(nodes => nodes.map(node => node.href));
 assert.equal(new URL(links[1]).pathname, new URL(base).pathname + 'nha-gai/');
 await page.screenshot({ path: path.join(output, label + '-generator.png') });
 assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
 const direct = await openPage(context, links[1]);
 assert.equal(await direct.page.locator('#gname').innerText(), special);
 assert.equal(await direct.page.locator('#gname img').count(), 0);
 assert.equal(await direct.page.locator('#guest .gi').innerText(), 'Trân trọng kính mời');
 await direct.page.screenshot({ path: path.join(output, label + '-personalized.png') });
 assert.deepEqual(direct.errors, []);
 await direct.page.close();
 // Copy all must use the current input even if Generate was not pressed again.
 await page.locator('#names').fill('Tên mới chưa bấm tạo');
 await page.locator('#copyAll').click();
 assert.match(await page.evaluate(() => navigator.clipboard.readText()), /^Tên mới chưa bấm tạo: /);
 await page.locator('#names').fill(' \n ');
 await page.locator('#generate').click();
 assert.equal(await page.locator('#results li').count(), 0);
 assert.match(await page.locator('#status').innerText(), /ít nhất một tên/);
 const prior = await page.evaluate(() => navigator.clipboard.readText());
 await page.locator('#copyAll').click();
 assert.equal(await page.evaluate(() => navigator.clipboard.readText()), prior);
 // Verify fallback copy and honest failure feedback without changing OS permissions.
 await page.locator('#names').fill('Gia đình Đức Long');
 await page.locator('#generate').click();
 await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('Denied')) } }));
 await page.locator('#results button').click();
 await page.waitForFunction(() => document.getElementById('status').textContent === 'Đã sao chép.');
 await page.evaluate(() => { document.execCommand = () => false; });
 await page.locator('#copyAll').click();
 await page.waitForFunction(() => !document.getElementById('manualCopy').hidden);
 assert.match(await page.locator('#status').innerText(), /chưa cho phép/);
 assert.match(await page.locator('#copyText').inputValue(), /Gia đình Đức Long/);
 assert.deepEqual(errors, []);
 record(label + ': guest dedup, Unicode/XSS, both sides, clipboard single/all/fallback/failure, empty input');
 await context.close();
}

async function offlineCheck(browser, base) {
 const context = await contextFor(browser, { width: 390, height: 844 }, { offline: true });
 const { page, errors } = await openPage(context, base + '#skip');
 await page.waitForFunction(() => document.querySelectorAll('#wl > div').length === 65);
 await page.locator('#wn').fill('Khách kiểm thử cục bộ');
 await page.locator('#wm').fill('Chỉ lưu trong trình duyệt kiểm thử.');
 await page.locator('#wf button[type="submit"], #wf > button').click();
 await page.waitForFunction(() => document.querySelectorAll('#wl > div').length === 66);
 assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('dl-an-wishes-trai')).length), 66);
 await page.reload();
 await page.waitForFunction(() => document.querySelectorAll('#wl > div').length === 66);
 assert.deepEqual(errors, []);
 record('Offline storage: 65 existing + one intercepted test wish retained after reload');
 await context.close();
}

(async () => {
 await fs.mkdir(output, { recursive: true });
 await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
 const origin = `http://127.0.0.1:${server.address().port}/`;
 const base = origin + prefix.slice(1);
 const browser = await chromium.launch({ headless: true });
 try {
  await generatorCheck(browser, base, 'desktop', { width: 1440, height: 1000 });
  await generatorCheck(browser, origin, 'mobile', { width: 390, height: 844 });
  await invitationCheck(browser, base, 'desktop', { width: 1440, height: 1000 }, '', true);
  await invitationCheck(browser, base, 'mobile', { width: 390, height: 844 }, 'nha-gai/');
  await invitationCheck(browser, base, 'nha-trai', { width: 360, height: 740 }, 'nha-trai/');
  await offlineCheck(browser, base);
 } finally { await browser.close(); }
 const safari = await webkit.launch({ headless: true });
 try {
  await invitationCheck(safari, base, 'webkit-mobile', { width: 390, height: 844 }, 'nha-gai/');
 } finally { await safari.close(); }
 assert.equal(blockedWrites, 0);
 assert.equal(mockedWrites, 1);
 await fs.writeFile(path.join(output, 'results.json'), JSON.stringify({ checks, mockedWrites, blockedWrites, liveServiceWrites: 0 }, null, 2));
 console.log(`Verified ${checks.length} checks; live service writes: 0.`);
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => server.close());
