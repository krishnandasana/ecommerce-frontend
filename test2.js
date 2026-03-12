const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage();

    page.on('console', msg => console.log('LOG:', msg.text()));
    page.on('pageerror', err => console.log('ERR:', err.toString()));

    // Test the redirected URL
    await page.goto('http://127.0.0.1:8080/index.html');
    await page.waitForTimeout(1000);

    console.log("clicking product...");
    await page.evaluate(() => {
        localStorage.clear();
    });

    await page.click('.product-image-wrapper');
    await page.waitForTimeout(2000);

    console.log("URL is now:", page.url());
    const html = await page.content();
    console.log("HTML length:", html.length);
    if (html.includes("productDetail") && !html.includes("basePriceRs") && html.includes("<!-- Product will load dynamically -->")) {
        console.log("BLANK PAGE DETECTED!");
    }

    await browser.close();
})();
