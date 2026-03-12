const { chromium } = require('playwright');
(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    page.on('console', msg => console.log('PAGE LOG:', msg.text()));
    page.on('pageerror', err => console.log('PAGE ERROR:', err.toString()));

    await page.goto('http://localhost:8080/index.html');
    await page.waitForTimeout(1000);
    console.log("Adding product from index");
    await page.click('.bento-btn');
    await page.waitForTimeout(1000);

    await page.goto('http://localhost:8080/product.html?id=1');
    await page.waitForTimeout(1000);
    console.log("Adding product from product page");
    await page.click('#addToCartBtn');
    await page.waitForTimeout(1000);

    await page.goto('http://localhost:8080/cart.html');
    await page.waitForTimeout(2000);
    console.log("Checking cart page");
    const cartContent = await page.content();
    if (cartContent.includes("Loading your items...")) {
        console.log("CART IS STUCK LOADING");
    }

    await browser.close();
})();
