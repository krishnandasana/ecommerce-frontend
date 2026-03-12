const { chromium } = require('playwright');

(async () => {
    // We must launch a clean browser context with bypassCSP and a new storage state
    // so the rogue ServiceWorker doesn't break the auth network requests.
    const browser = await chromium.launch({ headless: false, slowMo: 500 });
    const context = await browser.newContext();
    const page = await context.newPage();

    let authError = null;

    page.on('console', msg => console.log(`[Browser Console] ${msg.type()}: ${msg.text()}`));
    page.on('pageerror', err => {
        console.error(`[Browser Error]: ${err.toString()}`);
        authError = err.toString();
    });

    // Intercept network to see what firebase is doing
    page.on('requestfailed', request => {
        if (request.url().includes('identitytoolkit')) {
            console.log(`[Network Error] Firebase Auth failed: ${request.failure().errorText}`);
            authError = request.failure().errorText;
        }
    });

    console.log("Navigating to login.html...");
    await page.goto('http://127.0.0.1:8080/login.html', { waitUntil: 'networkidle' });

    console.log("Nuking any active service workers just in case...");
    await page.evaluate(async () => {
        const regs = await navigator.serviceWorker.getRegistrations();
        for (let reg of regs) {
            await reg.unregister();
        }
    });

    // Reload safely after nuke
    await page.reload({ waitUntil: 'networkidle' });

    console.log("Filling login form...");
    await page.fill('#loginEmail', 'test@test.com');
    await page.fill('#loginPassword', 'password123');

    console.log("Clicking Sign In...");
    await page.click('#loginForm button[type="submit"]');

    // Wait for either success navigation or error text to appear
    await Promise.race([
        page.waitForNavigation({ url: '**/index.html*' }),
        page.waitForSelector('#loginEmailErr[style*="display: block"]', { timeout: 3000 }).catch(() => { })
    ]);

    console.log("Current URL after attempt:", page.url());

    const errText = await page.evaluate(() => {
        const errEl = document.getElementById('loginEmailErr');
        return (errEl && errEl.style.display !== 'none') ? errEl.innerText : null;
    });

    if (errText) {
        console.log(`[UI Error Message Visible]: ${errText}`);
    } else if (page.url().includes("index.html")) {
        console.log(`[SUCCESS] Login redirected flawlessly to ${page.url()}`);
    }

    await browser.close();
})();
