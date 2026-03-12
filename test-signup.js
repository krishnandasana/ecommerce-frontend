const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: true });
    // Use an incognito context to avoid service worker caches
    const context = await browser.newContext();
    const page = await context.newPage();

    page.on('console', msg => console.log(`[Browser Console] ${msg.type()}: ${msg.text()}`));
    page.on('pageerror', err => console.error(`[Browser Error]: ${err.toString()}`));

    console.log("Navigating to login.html...");
    await page.goto('http://127.0.0.1:8080/login.html');

    console.log("Nuking service workers...");
    await page.evaluate(async () => {
        const regs = await navigator.serviceWorker.getRegistrations();
        for (let reg of regs) { await reg.unregister(); }
    });
    await page.reload();

    console.log("Switching to Sign Up tab...");
    await page.click('#btnShowSignup');
    await page.waitForTimeout(500);

    const testEmail = `test_${Date.now()}@test.com`;
    console.log(`Filling signup form with ${testEmail}...`);

    // Fill the signup form
    await page.fill('#signupName', 'Playwright Tester');
    await page.fill('#signupEmail', testEmail);
    await page.fill('#signupPassword', 'Password123!');
    await page.fill('#signupConfirm', 'Password123!');

    console.log("Clicking Sign Up...");
    await page.click('#signupForm button[type="submit"]');

    // Wait for smoothNavigate redirect
    await page.waitForNavigation({ url: '**/index.html*', timeout: 10000 }).catch(e => console.log("Navigation timeout"));

    console.log("Current URL after signup attempt:", page.url());

    if (page.url().includes("index.html")) {
        console.log(`[SUCCESS] Signup redirected to ${page.url()}`);
        console.log("Testing Login with the new account...");

        // Go back to login
        await page.goto('http://127.0.0.1:8080/login.html');
        await page.fill('#loginEmail', testEmail);
        await page.fill('#loginPassword', 'Password123!');
        await page.click('#loginForm button[type="submit"]');

        await page.waitForNavigation({ url: '**/index.html*', timeout: 5000 }).catch(e => console.log("Navigation timeout"));
        console.log("Current URL after login attempt:", page.url());

        if (page.url().includes("index.html")) {
            console.log(`[SUCCESS] Login works and redirects perfectly!`);
        } else {
            console.log(`[FAILED] Login did not redirect.`);
        }
    }

    await browser.close();
})();
