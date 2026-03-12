// Update cart badge
function updateCartCount() {
    const cartCount = document.getElementById("cartCount");
    if (cartCount) {
        let cart = JSON.parse(localStorage.getItem("cart")) || [];
        let totalItems = 0;

        cart.forEach(item => {
            if (typeof item === 'object' && item !== null && item.quantity) {
                totalItems += item.quantity;
            } else {
                totalItems += 1;
            }
        });

        cartCount.textContent = totalItems;
    }
}

updateCartCount();

const cartItemsContainer = document.getElementById("cartItemsContainer");
const cartSummary = document.getElementById("cartSummary");
const cartTotalElement = document.getElementById("cartTotal");

async function loadCart() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div style="text-align: center; padding: 40px 0;">
                <p style="font-size: 18px; color: #666; margin-bottom: 20px;">Your cart is currently empty.</p>
                <a href="javascript:void(0)" onclick="window.smoothNavigate('index.html#products')" class="continue-btn">Continue Shopping</a>
            </div>
        `;
        cartSummary.style.display = "none";
        return;
    }

    cartItemsContainer.innerHTML = "<p>Loading your items...</p>";

    try {
        // Fetch all products first to get details
        const response = await fetch("https://fakestoreapi.com/products");
        const products = await response.json();

        cartItemsContainer.innerHTML = "";
        let total = 0;

        cart.forEach((cartItemObj, index) => {
            // Backwards compatibility for legacy IDs in cart
            let rawProductId = (typeof cartItemObj === 'object') ? cartItemObj.id : cartItemObj;
            let productId = parseInt(rawProductId, 10);
            let quantity = (typeof cartItemObj === 'object') ? (cartItemObj.quantity || 1) : 1;
            let size = (typeof cartItemObj === 'object') ? cartItemObj.size : 'Default';
            let color = (typeof cartItemObj === 'object') ? cartItemObj.color : 'Default';

            const product = products.find((p) => p.id === productId);
            if (product) {
                const basePriceRs = Math.round(product.price * 83);
                const lineTotalRs = basePriceRs * quantity;
                total += lineTotalRs;

                const itemDiv = document.createElement("div");
                itemDiv.className = "cart-item";
                itemDiv.innerHTML = `
          <img src="${product.image}" alt="${product.title}" loading="lazy">
          <div class="cart-item-details">
            <p class="cart-item-title">${product.title}</p>
            <p style="font-size: 14px; color: #666; margin-bottom: 5px;">
                Size: ${size} | Color: <span style="display:inline-block; width:12px; height:12px; border-radius:50%; background:${color}; vertical-align:middle;"></span>
            </p>
            <div class="quantity-controls">
                <button onclick="changeCartQuantity(${index}, -1)">-</button>
                <span>${quantity}</span>
                <button onclick="changeCartQuantity(${index}, 1)">+</button>
            </div>
            <p class="cart-item-price" style="margin-top: 10px;">₹ ${lineTotalRs} <span style="font-size:12px; font-weight:normal; color:#999;">(₹${basePriceRs} each)</span></p>
          </div>
          <button class="remove-btn" onclick="removeFromCart(${index})">Remove</button>
        `;
                cartItemsContainer.appendChild(itemDiv);
            }
        });

        cartTotalElement.textContent = total;
        cartSummary.style.display = "block";

    } catch (error) {
        cartItemsContainer.innerHTML = "<p>Failed to load cart items.</p>";
        console.error(error);
    }
}

function removeFromCart(index) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    loadCart(); // Refresh cart
}

function changeCartQuantity(index, delta) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    // Ensure item is an object (migrate legacy items on the fly if needed)
    if (typeof cart[index] !== 'object') {
        cart[index] = {
            id: cart[index],
            quantity: 1,
            size: 'Default',
            color: 'Default'
        };
    }

    cart[index].quantity += delta;

    // Enforce minimum of 1
    if (cart[index].quantity < 1) {
        cart[index].quantity = 1;
    }

    // Enforce maximum of 10 for sanity
    if (cart[index].quantity > 10) {
        cart[index].quantity = 10;
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    loadCart(); // Refresh cart UI entirely
}

if (cartItemsContainer) {
    loadCart();
}
