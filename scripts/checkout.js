// checkout.js - Handles fetching order total and placing dummy orders

document.addEventListener("DOMContentLoaded", () => {

    // 1. Calculate & Render Summary
    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart.length === 0) {
        window.smoothNavigate("index.html");
        return;
    }

    // Since we only have IDs, and the FakeStoreAPI doesn't have a bulk endpoint, 
    // we fetch them to calculate the total accurately like in cart.js
    let subtotal = 0;

    // We map over cart objects and extract the ID to fetch, then multiply by quantity
    const fetchPromises = cart.map(item => {
        let id = (typeof item === 'object') ? item.id : item;
        let pQuantity = (typeof item === 'object') ? (item.quantity || 1) : 1;

        return fetch(`https://fakestoreapi.com/products/${id}`)
            .then(res => res.json())
            .then(product => {
                subtotal += (product.price * 83) * pQuantity; // Add to subtotal here
            });
    });

    Promise.all(fetchPromises).then(() => {
        // 2. Update UI
        const tax = subtotal * 0.18;
        const shipping = 150;
        const total = subtotal + tax + shipping;

        document.getElementById("summaryItems").textContent = `₹ ${subtotal.toFixed(0)}`;
        document.getElementById("summaryTax").textContent = `₹ ${tax.toFixed(0)}`;
        document.getElementById("summaryFinal").textContent = `₹ ${total.toFixed(0)}`;
    }).catch(err => {
        console.error("Error fetching cart items for checkout", err);
    });


    // 3. Handle Form Submission
    const form = document.getElementById("checkoutForm");
    const modal = document.getElementById("successModal");

    form.addEventListener("submit", (e) => {
        e.preventDefault(); // Prevent actual submission

        // Generate Random Order ID
        const orderId = Math.floor(Math.random() * 900000) + 100000;
        document.getElementById("orderIdTarget").textContent = orderId;

        // Clear Cart
        localStorage.removeItem("cart");

        // Update Header Badge via Auth Script's logic
        if (typeof updateCartCount === "function") updateCartCount();
        else {
            const badge = document.getElementById("cartCount");
            if (badge) badge.textContent = "0";
        }

        // Show Success Modal
        modal.style.display = "flex";
    });

});
