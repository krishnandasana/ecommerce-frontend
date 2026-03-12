const productDetail = document.getElementById("productDetail");
const cartCount = document.getElementById("cartCount");

// Get product ID from URL
const params = new URLSearchParams(window.location.search);
let productId = parseInt(params.get("id"), 10);

// Fallback if server routing stripped the query params from the URL!
if (!productId || isNaN(productId)) {
  productId = parseInt(localStorage.getItem('currentProductId'), 10);
}

// Fetch single product
async function fetchProduct() {
  try {
    const response = await fetch(`https://fakestoreapi.com/products/${productId}`);
    const product = await response.json();

    displayProduct(product);
  } catch (error) {
    if (productDetail) {
      productDetail.innerHTML = "<p>Failed to load product.</p>";
    }
  }
}

let currentSelectedSize = 'Small';
let currentSelectedColor = '#333';
let currentQuantity = 1;
let basePriceRs = 0;

function displayProduct(product) {
  if (!productDetail) return;
  basePriceRs = Math.round(product.price * 83);

  productDetail.innerHTML = `
    <!-- Dynamic Breadcrumb -->
    <div class="breadcrumb" style="font-size: 14px; font-weight: 500; color: var(--clr-text-muted); margin-bottom: 30px; letter-spacing: 0.5px;">
        <span style="opacity: 0.7; cursor:pointer;" onclick="window.smoothNavigate('index.html')">Home</span>
        <span style="margin: 0 8px; font-size: 10px;">▶</span>
        <span style="opacity: 0.7; cursor:pointer;" onclick="window.smoothNavigate('index.html#products')">Products</span>
        <span style="margin: 0 8px; font-size: 10px;">▶</span>
        <span style="color: var(--clr-primary); text-transform: capitalize;">${product.category}</span>
    </div>

    <div class="detail-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 60px; align-items: start;">
        
        <!-- Left Column: Bento Museum Image -->
        <div class="product-image-wrapper" id="zoomContainer" style="height: 500px; cursor: crosshair; padding: 40px; border-radius: var(--radius-lg); background: var(--clr-surface-dim); display: flex; align-items: center; justify-content: center; overflow: hidden; box-shadow: var(--shadow-sm);">
          <img src="${product.image}" alt="${product.title}" id="zoomImage" fetchpriority="high" style="max-height: 100%; transition: transform 0.3s ease; mix-blend-mode: multiply;">
        </div>

        <!-- Right Column: Specs & Logic -->
        <div class="product-info-detail" style="display: flex; flex-direction: column;">
          <h2 style="font-size: clamp(28px, 4vw, 42px); font-weight: 800; letter-spacing: -1px; margin-bottom: 16px; color: var(--clr-text-main); line-height: 1.2;">
            ${product.title}
          </h2>
          <p class="price" id="realTimePrice" style="font-size: 32px; font-weight: 800; background: var(--grad-brand); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin-bottom: 24px;">
            ₹ ${basePriceRs}
          </p>
          
          <div class="variations" style="margin: 20px 0; padding: 24px; background: var(--clr-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); border: 1px solid rgba(0,0,0,0.03);">
            
            <!-- Size Pills widget -->
            <label style="font-weight: 700; display: block; margin-bottom: 12px; color: var(--clr-text-main); font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Select Size</label>
            <div id="sizeSelector" style="display: flex; gap: 12px; margin-bottom: 24px;">
                <button class="size-pill active-pill" onclick="updateSize(this, 'Small')" style="padding: 10px 24px; border-radius: var(--radius-full); border: 1px solid rgba(0,0,0,0.1); background: var(--grad-brand); color: white; font-weight: 600; cursor: pointer; transition: var(--trans-smooth); font-family: var(--font-family);">S</button>
                <button class="size-pill" onclick="updateSize(this, 'Medium')" style="padding: 10px 24px; border-radius: var(--radius-full); border: 1px solid rgba(0,0,0,0.1); background: transparent; color: var(--clr-text-main); font-weight: 600; cursor: pointer; transition: var(--trans-smooth); font-family: var(--font-family);">M</button>
                <button class="size-pill" onclick="updateSize(this, 'Large')" style="padding: 10px 24px; border-radius: var(--radius-full); border: 1px solid rgba(0,0,0,0.1); background: transparent; color: var(--clr-text-main); font-weight: 600; cursor: pointer; transition: var(--trans-smooth); font-family: var(--font-family);">L</button>
            </div>
            
            <!-- Color Swatch widget -->
            <label style="font-weight: 700; display: block; margin-bottom: 12px; color: var(--clr-text-main); font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Color Finish</label>
            <div style="display: flex; gap: 16px; margin-bottom: 30px;">
                <div class="color-swatch" onclick="updateColor(this, '#1e1e24')" style="width: 36px; height: 36px; background: #1e1e24; border-radius: 50%; cursor: pointer; border: 3px solid var(--clr-primary); box-shadow: 0 4px 10px rgba(0,0,0,0.1);"></div>
                <div class="color-swatch" onclick="updateColor(this, '#e9ecef')" style="width: 36px; height: 36px; background: #e9ecef; border-radius: 50%; cursor: pointer; border: 3px solid transparent; box-shadow: 0 4px 10px rgba(0,0,0,0.1);"></div>
                <div class="color-swatch" onclick="updateColor(this, '#8d99ae')" style="width: 36px; height: 36px; background: #8d99ae; border-radius: 50%; cursor: pointer; border: 3px solid transparent; box-shadow: 0 4px 10px rgba(0,0,0,0.1);"></div>
            </div>

            <!-- Quantity Counter widget -->
            <label style="font-weight: 700; display: block; margin-bottom: 12px; color: var(--clr-text-main); font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Quantity</label>
            <div style="display: inline-flex; align-items: center; background: var(--clr-surface-dim); border-radius: var(--radius-full); padding: 4px; margin-bottom: 10px;">
               <button onclick="changeQuantity(-1)" style="width: 40px; height: 40px; border-radius: 50%; border: none; background: transparent; font-size: 20px; font-weight: 600; cursor: pointer; transition: var(--trans-smooth); color: var(--clr-text-main);">&minus;</button>
               <span id="quantityDisplay" style="width: 40px; text-align: center; font-size: 18px; font-weight: 700; color: var(--clr-text-main);">1</span>
               <button onclick="changeQuantity(1)" style="width: 40px; height: 40px; border-radius: 50%; border: none; background: #fff; font-size: 18px; font-weight: 600; cursor: pointer; box-shadow: var(--shadow-sm); transition: var(--trans-smooth); color: var(--clr-text-main);">+</button>
            </div>
          </div>

          <p class="description" style="font-size: 16px; line-height: 1.8; color: var(--clr-text-muted); margin-bottom: 40px;">${product.description}</p>
          
          <button id="addToCartBtn" onclick="addToCartDetail(${product.id})" style="width: 100%; padding: 18px; font-size: 18px; font-weight: 700; border: none; border-radius: var(--radius-full); background: var(--grad-brand); color: white; cursor: pointer; box-shadow: 0 10px 25px rgba(255, 59, 59, 0.3); transition: var(--trans-spring); transform-origin: center;">Add to Cart &mdash; ₹ ${basePriceRs}</button>
          
          <div style="min-height: 24px; margin-top: 16px; text-align: center;">
             <p id="successFeedback" style="color: #11998e; font-weight: 600; opacity: 0; transition: opacity 0.3s ease; margin: 0;">Item added to cart successfully!</p>
          </div>
        </div>
    </div>
  `;

  // Image Zoom Functionality
  const container = document.getElementById("zoomContainer");
  const img = document.getElementById("zoomImage");

  // Only apply zoom on desktop/hover environments mostly
  if (window.matchMedia("(pointer: fine)").matches) {
    container.addEventListener("mousemove", (e) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      img.style.transformOrigin = `${(x / rect.width) * 100}% ${(y / rect.height) * 100}%`;
      img.style.transform = "scale(2.5)";
    });

    container.addEventListener("mouseleave", () => {
      img.style.transformOrigin = "center center";
      img.style.transform = "scale(1)";
    });
  }
}

function updateSize(btn, size) {
  currentSelectedSize = size;

  // Update visual pill UI
  document.querySelectorAll(".size-pill").forEach(el => {
    el.style.background = "transparent";
    el.style.color = "var(--clr-text-main)";
    el.classList.remove("active-pill");
  });

  btn.style.background = "var(--grad-brand)";
  btn.style.color = "white";
  btn.classList.add("active-pill");
}

function updateColor(element, color) {
  currentSelectedColor = color;
  document.querySelectorAll(".color-swatch").forEach(el => el.style.border = "3px solid transparent");
  element.style.border = "3px solid var(--clr-primary)";
}

function changeQuantity(change) {
  currentQuantity += change;
  if (currentQuantity < 1) currentQuantity = 1;
  if (currentQuantity > 10) currentQuantity = 10; // Max limit 10

  document.getElementById("quantityDisplay").textContent = currentQuantity;

  // Update real-time price
  document.getElementById("realTimePrice").textContent = `₹ ${(basePriceRs * currentQuantity)}`;
}

// Add to Cart Detail Page specific Logic
function addToCartDetail(id) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  // Strictly enforce integer ID
  const numericId = parseInt(id, 10);

  // Format the new object payload
  const cartItem = {
    id: numericId,
    quantity: currentQuantity,
    size: currentSelectedSize,
    color: currentSelectedColor
  };

  const existingItemIndex = cart.findIndex(item =>
    (typeof item === 'object') && item.id === numericId && item.size === currentSelectedSize && item.color === currentSelectedColor
  );

  if (existingItemIndex > -1) {
    cart[existingItemIndex].quantity += currentQuantity;
  } else {
    cart.push(cartItem);
  }

  localStorage.setItem("cart", JSON.stringify(cart));

  // Update badge dynamically via auth.js or local
  if (typeof updateCartCount === "function") {
    updateCartCount();
  }

  // Animation Feedback
  const btn = document.getElementById("addToCartBtn");
  const feedback = document.getElementById("successFeedback");
  const originalHtml = btn.innerHTML;

  btn.textContent = "Added!";
  btn.style.background = "#11998e"; // success green
  feedback.style.opacity = 1;

  setTimeout(() => {
    btn.innerHTML = originalHtml;
    btn.style.background = ""; // revert to css gradient
    feedback.style.opacity = 0;
  }, 2000);
}

// Update cart badge
function updateCartCount() {
  const cartCountElem = document.getElementById("cartCount");
  if (cartCountElem) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let totalItems = 0;
    cart.forEach(item => {
      if (typeof item === 'object' && item !== null && item.quantity) {
        totalItems += item.quantity;
      } else {
        totalItems += 1;
      }
    });
    cartCountElem.textContent = totalItems;
  }
}

updateCartCount();
if (productId) {
  fetchProduct();
}