const { chromium } = require('playwright');
(async () => {
    const browser = await chromium.launch();
    // Use an incognito context so no old service workers are present
    const context = await browser.newContext();
    const page = await context.newPage();
    page.on('console', msg => console.log('LOG:', msg.text()));
    page.on('pageerror', err => console.log('ERR:', err.toString()));

    console.log("Navigating directly to product.html?id=1 with fresh profile...");
    await page.goto('http://127.0.0.1:8080/product.html?id=1');
    await page.waitForTimeout(2000);

    console.log("URL is now:", page.url());
    let html = await page.content();
    console.log("HTML length:", html.length);
    if (html.includes("productDetail") && !html.includes("basePriceRs") && html.includes("<!-- Product will load dynamically -->")) {
        console.log("BLANK PAGE DETECTED ON product.html?id=1!");
    } else {
        console.log("Page rendered something! Check text:", html.substring(0, 100));
    }

    await browser.close();
})();
