const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    // Log all console messages
    page.on('console', msg => console.log(`[Browser Console] ${msg.type()}: ${msg.text()}`));
    page.on('pageerror', error => console.error(`[Browser Error]: ${error}`));

    console.log("Navigating to login.html...");
    await page.goto('http://localhost:8080/login.html');

    console.log("Filling login form...");
    await page.fill('#loginEmail', 'test@test.com');
    await page.fill('#loginPassword', 'password123');

    console.log("Clicking Sign In...");
    await page.click('#loginForm button[type="submit"]');

    console.log("Waiting to see what happens...");
    // Wait a little bit to see if navigation or errors occur
    await page.waitForTimeout(3000);

    console.log("Current URL after click:", page.url());

    await browser.close();
})();
