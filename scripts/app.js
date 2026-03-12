const hamburger = document.getElementById("hamburger");
const navMenu = document.getElementById("navMenu");
const productGrid = document.getElementById("productGrid");
const loadingSkeletons = document.getElementById("loadingSkeletons");
const errorText = document.getElementById("errorText");

let allProducts = [];

// Update cart badge
function updateCartCount() {
  const cartCount = document.getElementById("cartCount");
  if (cartCount) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let totalItems = 0;

    cart.forEach(item => {
      // Handle new object format vs legacy string/number format
      if (typeof item === 'object' && item !== null && item.quantity) {
        totalItems += item.quantity;
      } else {
        totalItems += 1;
      }
    });

    cartCount.textContent = totalItems;
  }
}

// Add to Cart
function addToCart(event, id) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const cartItem = {
    id: id,
    quantity: 1,
    size: 'Default',
    color: 'Default'
  };

  const existingItemIndex = cart.findIndex(item =>
    (typeof item === 'object') && item.id === id && item.size === 'Default' && item.color === 'Default'
  );

  if (existingItemIndex > -1) {
    cart[existingItemIndex].quantity += 1;
  } else {
    cart.push(cartItem);
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();

  const product = allProducts.find(p => p.id === id);
  const productName = product ? product.title.substring(0, 20) + "..." : "Item";
  showToast(`Added ${productName} to cart`);

  if (event && event.target) {
    const btn = event.target;
    const originalText = btn.textContent;
    btn.textContent = "Added!";
    btn.style.background = "#11998e"; // success green
    btn.style.color = "white";
    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = "";
      btn.style.color = "";
    }, 1500);
  }
}

function showToast(message) {
  const toastContainer = document.getElementById("toastContainer");
  if (!toastContainer) return;

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `✅ ${message}`;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("fade-out");
    toast.addEventListener("animationend", () => {
      toast.remove();
    });
  }, 3000);
}

updateCartCount();

// Fetch products from API
async function fetchProducts() {
  try {
    if (loadingSkeletons) loadingSkeletons.style.display = "grid";
    errorText.textContent = "";

    const cachedProducts = sessionStorage.getItem("allProducts");
    if (cachedProducts) {
      allProducts = JSON.parse(cachedProducts);
      if (loadingSkeletons) loadingSkeletons.style.display = "none";
      displayProducts(allProducts);
      return;
    }

    const response = await fetch("https://fakestoreapi.com/products");

    if (!response.ok) {
      throw new Error("Failed to fetch products");
    }
    allProducts = await response.json();
    sessionStorage.setItem("allProducts", JSON.stringify(allProducts));

    if (loadingSkeletons) loadingSkeletons.style.display = "none";
    displayProducts(allProducts);
  } catch (error) {
    if (loadingSkeletons) loadingSkeletons.style.display = "none";
    errorText.textContent = "❌ Unable to load products. Please try again later.";
    console.error(error);
  }
}

// Display products dynamically
function displayProducts(products) {
  productGrid.innerHTML = "";

  if (products.length === 0) {
    productGrid.innerHTML = "<p style='grid-column: 1/-1; text-align: center;'>No products found.</p>";
    return;
  }

  products.forEach((product, index) => {
    const productCard = document.createElement("div");
    productCard.classList.add("product-card");

    productCard.innerHTML = `
      <a href="product.html?id=${product.id}" class="product-image-wrapper" onclick="localStorage.setItem('currentProductId', '${product.id}')">
        <img src="${product.image}" alt="${product.title}" loading="lazy">
      </a>
      <div class="product-info">
        <h3 style="cursor: pointer;" onclick="localStorage.setItem('currentProductId', '${product.id}'); window.smoothNavigate('product.html?id=${product.id}')">${product.title}</h3>
        <div class="product-card-footer">
            <p class="product-price">₹ ${(product.price * 83).toFixed(0)}</p>
            <button class="bento-btn" onclick="addToCart(event, ${product.id})">Add to Cart</button>
        </div>
      </div>
    `;

    productGrid.appendChild(productCard);

    // Staggered Waterfall Animation
    setTimeout(() => {
      productCard.classList.add("reveal");
    }, index * 100); // 100ms delay per card
  });
}

// Fetch categories
async function fetchCategories() {
  try {
    const response = await fetch("https://fakestoreapi.com/products/categories");
    const categories = await response.json();
    displayCategories(categories);
  } catch (error) {
    console.error("Failed to load categories", error);
  }
}

// Render Category Buttons
function displayCategories(categories) {
  const container = document.getElementById("categoryContainer");
  if (!container) return;

  const allBtn = document.createElement("button");
  allBtn.textContent = "Explore All";
  allBtn.dataset.category = "all";
  allBtn.className = "category-btn active";
  allBtn.addEventListener("click", handleCategoryClick);
  container.appendChild(allBtn);

  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
    btn.dataset.category = cat;
    btn.className = "category-btn";
    btn.addEventListener("click", handleCategoryClick);
    container.appendChild(btn);
  });
}

function handleCategoryClick(e) {
  document.querySelectorAll(".category-btn").forEach((b) => b.classList.remove("active"));
  e.target.classList.add("active");
  filterProducts(e.target.dataset.category);
}

// Advanced Filter Logic (Handles sort, search & categories)
let currentCategory = "all";
let currentSearch = "";
let currentSort = "default";

const sortDropdown = document.getElementById("sortDropdown");
if (sortDropdown) {
  sortDropdown.addEventListener("change", (e) => {
    currentSort = e.target.value;
    filterProducts();
  });
}

function filterProducts(category) {
  if (category !== undefined) currentCategory = category;

  let filtered = [...allProducts];

  if (currentCategory !== "all") {
    filtered = filtered.filter((p) => p.category === currentCategory);
  }
  if (currentSearch.trim() !== "") {
    filtered = filtered.filter((p) => p.title.toLowerCase().includes(currentSearch));
  }

  if (currentSort === "price-low") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (currentSort === "price-high") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (currentSort === "name-a-z") {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  }

  displayProducts(filtered);
}

// Debounced Search Functionality
function debounce(func, delay) {
  let timeoutId;
  return function (...args) {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(null, args);
    }, delay);
  };
}

const searchInput = document.getElementById("searchInput");
if (searchInput) {
  searchInput.addEventListener("input", debounce((e) => {
    currentSearch = e.target.value.toLowerCase();
    filterProducts();
  }, 300));
}

// Call functions
fetchProducts();
fetchCategories();


hamburger.addEventListener("click", () => {
  if (navMenu.style.display === "flex") {
    navMenu.style.display = "none";
  } else {
    navMenu.style.display = "flex";
  }
});