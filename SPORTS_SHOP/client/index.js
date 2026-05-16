const API_URL = window.location.port === "5000" ? "/api" : "http://localhost:5000/api";

let products = [];
let cart = [];
let selectedCategory = "all";
let searchText = "";
let currentUser = JSON.parse(localStorage.getItem("sportsUser")) || null;
let authToken = localStorage.getItem("sportsToken") || "";

const productGrid = document.getElementById("productGrid");
const productCount = document.getElementById("productCount");
const cartCount = document.getElementById("cartCount");
const cartDrawer = document.getElementById("cartDrawer");
const cartItems = document.getElementById("cartItems");
const cartTitle = document.getElementById("cartTitle");
const cartSubtotal = document.getElementById("cartSubtotal");
const cartDiscount = document.getElementById("cartDiscount");
const cartDelivery = document.getElementById("cartDelivery");
const cartTotal = document.getElementById("cartTotal");
const overlay = document.getElementById("overlay");
const toast = document.getElementById("toast");
const searchInput = document.getElementById("searchInput");
const authOpenBtn = document.getElementById("authOpenBtn");
const authCloseBtn = document.getElementById("authCloseBtn");
const authModal = document.getElementById("authModal");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const ordersBtn = document.getElementById("ordersBtn");
const ordersModal = document.getElementById("ordersModal");
const ordersCloseBtn = document.getElementById("ordersCloseBtn");
const ordersList = document.getElementById("ordersList");

function formatMoney(amount) {
  return `Rs. ${amount.toLocaleString("en-IN")}`;
}

function getDiscount(product) {
  return Math.max(product.mrp - product.price, 0);
}

function getFilteredProducts() {
  return products.filter((product) => {
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchText) ||
      product.category.toLowerCase().includes(searchText);

    return matchesCategory && matchesSearch;
  });
}

function renderProducts() {
  const filteredProducts = getFilteredProducts();
  productCount.textContent = `${filteredProducts.length} items`;

  if (filteredProducts.length === 0) {
    productGrid.innerHTML = `<p class="empty-cart">No product found. Try another search.</p>`;
    return;
  }

  productGrid.innerHTML = filteredProducts.map((product) => {
    const discountPercent = Math.round((getDiscount(product) / product.mrp) * 100);

    return `
      <article class="product-card">
        <img src="${product.image}" alt="${product.name}">
        <div class="product-info">
          <div class="product-meta">
            <span class="category-pill">${product.category}</span>
            <span class="rating">${product.rating} star</span>
          </div>
          <h3>${product.name}</h3>
          <p>${product.description}</p>
          <div class="price-row">
            <span class="price">${formatMoney(product.price)}</span>
            <span class="mrp">${formatMoney(product.mrp)}</span>
            <span class="discount">${discountPercent}% off</span>
          </div>
          <button class="add-btn" type="button" data-id="${product.id}">Add to Cart</button>
        </div>
      </article>
    `;
  }).join("");
}

async function loadProducts() {
  productGrid.innerHTML = `<p class="empty-cart">Loading products...</p>`;

  try {
    const data = await apiRequest("/products");
    products = data.products.map((product) => ({
      ...product,
      id: product._id
    }));
    renderProducts();
  } catch (error) {
    productGrid.innerHTML = `<p class="empty-cart">${error.message}</p>`;
  }
}

function renderCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.mrp * item.quantity, 0);
  const discount = cart.reduce((sum, item) => sum + getDiscount(item) * item.quantity, 0);
  const payable = subtotal - discount;

  cartCount.textContent = totalItems;
  cartTitle.textContent = `${totalItems} ${totalItems === 1 ? "item" : "items"}`;
  cartSubtotal.textContent = formatMoney(subtotal);
  cartDiscount.textContent = `- ${formatMoney(discount)}`;
  cartDelivery.textContent = totalItems > 0 ? "Free" : "Rs. 0";
  cartTotal.textContent = formatMoney(payable);

  if (cart.length === 0) {
    cartItems.innerHTML = `<p class="empty-cart">Your cart is empty. Add products to start shopping.</p>`;
    return;
  }

  cartItems.innerHTML = cart.map((item) => `
    <article class="cart-item">
      <img src="${item.image}" alt="${item.name}">
      <div>
        <h3>${item.name}</h3>
        <p>${formatMoney(item.price)} x ${item.quantity}</p>
        <div class="cart-actions">
          <div class="qty-control">
            <button type="button" data-action="decrease" data-id="${item.id}">-</button>
            <strong>${item.quantity}</strong>
            <button type="button" data-action="increase" data-id="${item.id}">+</button>
          </div>
          <button class="remove-btn" type="button" data-action="remove" data-id="${item.id}">Remove</button>
        </div>
      </div>
    </article>
  `).join("");
}

function renderAuthState() {
  authOpenBtn.textContent = currentUser ? `Hi, ${currentUser.name.split(" ")[0]}` : "Login";
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 1500);
}

async function apiRequest(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
      },
      ...options
    });
  } catch (error) {
    throw new Error("Backend server start karo: http://localhost:5000");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);

  if (!product) {
    showToast("Product not found");
    return;
  }

  const existingItem = cart.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  renderCart();
  openCart();
  showToast(`${product.name} added to cart`);
}

function updateCart(productId, action) {
  const item = cart.find((cartItem) => cartItem.id === productId);

  if (!item) {
    return;
  }

  if (action === "increase") {
    item.quantity += 1;
  }

  if (action === "decrease") {
    item.quantity -= 1;
  }

  if (action === "remove" || item.quantity <= 0) {
    cart = cart.filter((cartItem) => cartItem.id !== productId);
  }

  renderCart();
}

function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.add("show");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  if (!authModal.classList.contains("open") && !ordersModal.classList.contains("open")) {
    overlay.classList.remove("show");
  }
  cartDrawer.setAttribute("aria-hidden", "true");
}

function openAuthModal() {
  authModal.classList.add("open");
  overlay.classList.add("show");
  authModal.setAttribute("aria-hidden", "false");
}

function closeAuthModal() {
  authModal.classList.remove("open");
  if (!cartDrawer.classList.contains("open") && !ordersModal.classList.contains("open")) {
    overlay.classList.remove("show");
  }
  authModal.setAttribute("aria-hidden", "true");
}

function openOrdersModal() {
  ordersModal.classList.add("open");
  overlay.classList.add("show");
  ordersModal.setAttribute("aria-hidden", "false");
}

function closeOrdersModal() {
  ordersModal.classList.remove("open");
  if (!cartDrawer.classList.contains("open") && !authModal.classList.contains("open")) {
    overlay.classList.remove("show");
  }
  ordersModal.setAttribute("aria-hidden", "true");
}

function saveAuth(data) {
  authToken = data.token;
  currentUser = data.user;
  localStorage.setItem("sportsToken", authToken);
  localStorage.setItem("sportsUser", JSON.stringify(currentUser));
  renderAuthState();
}

productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest(".add-btn");

  if (!addButton) {
    return;
  }

  addToCart(addButton.dataset.id);
});

cartItems.addEventListener("click", (event) => {
  const actionButton = event.target.closest("[data-action]");

  if (!actionButton) {
    return;
  }

  updateCart(actionButton.dataset.id, actionButton.dataset.action);
});

document.querySelectorAll(".filter-btn").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".filter-btn.active").classList.remove("active");
    button.classList.add("active");
    selectedCategory = button.dataset.category;
    renderProducts();
  });
});

document.getElementById("searchBtn").addEventListener("click", () => {
  searchText = searchInput.value.trim().toLowerCase();
  renderProducts();
});

searchInput.addEventListener("input", () => {
  searchText = searchInput.value.trim().toLowerCase();
  renderProducts();
});

document.getElementById("cartOpenBtn").addEventListener("click", openCart);
document.getElementById("cartCloseBtn").addEventListener("click", closeCart);
overlay.addEventListener("click", () => {
  closeCart();
  closeAuthModal();
  closeOrdersModal();
});

authOpenBtn.addEventListener("click", () => {
  if (currentUser) {
    localStorage.removeItem("sportsToken");
    localStorage.removeItem("sportsUser");
    authToken = "";
    currentUser = null;
    renderAuthState();
    showToast("Logged out");
    return;
  }

  openAuthModal();
});

authCloseBtn.addEventListener("click", closeAuthModal);
ordersCloseBtn.addEventListener("click", closeOrdersModal);

ordersBtn.addEventListener("click", async () => {
  if (!currentUser) {
    showToast("Orders dekhne ke liye login karo");
    openAuthModal();
    return;
  }

  ordersList.innerHTML = `<p class="empty-cart">Loading orders...</p>`;
  openOrdersModal();

  try {
    const data = await apiRequest("/orders/my-orders");

    if (!data.orders.length) {
      ordersList.innerHTML = `<p class="empty-cart">Abhi koi order nahi hai.</p>`;
      return;
    }

    ordersList.innerHTML = data.orders.map((order) => {
      const itemNames = order.items.map((item) => `${item.name} x ${item.quantity}`).join(", ");
      const date = new Date(order.createdAt).toLocaleString("en-IN");
      const customer = order.customer || currentUser;

      return `
        <article class="order-card">
          <h3>Order #${order._id.slice(-6).toUpperCase()} - ${order.status}</h3>
          <p>Customer: <strong>${customer.name}</strong></p>
          <p>Mobile: <strong>${customer.phone}</strong> | Email: <strong>${customer.email}</strong></p>
          <p>${itemNames}</p>
          <p>Total: <strong>${formatMoney(order.total)}</strong></p>
          <p>${date}</p>
        </article>
      `;
    }).join("");
  } catch (error) {
    ordersList.innerHTML = `<p class="empty-cart">${error.message}</p>`;
  }
});

document.querySelectorAll(".auth-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelector(".auth-tab.active").classList.remove("active");
    tab.classList.add("active");
    document.querySelector(".auth-form.active").classList.remove("active");
    document.getElementById(`${tab.dataset.authTab}Form`).classList.add("active");
  });
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        identifier: document.getElementById("loginIdentifier").value.trim(),
        password: document.getElementById("loginPassword").value
      })
    });

    saveAuth(data);
    closeAuthModal();
    showToast("Login successful");
    loginForm.reset();
  } catch (error) {
    showToast(error.message);
  }
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    const data = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: document.getElementById("registerName").value.trim(),
        email: document.getElementById("registerEmail").value.trim(),
        phone: document.getElementById("registerPhone").value.trim(),
        password: document.getElementById("registerPassword").value
      })
    });

    saveAuth(data);
    closeAuthModal();
    showToast("Account created");
    registerForm.reset();
  } catch (error) {
    showToast(error.message);
  }
});

document.getElementById("checkoutBtn").addEventListener("click", async () => {
  if (cart.length === 0) {
    showToast("Cart empty hai bhai");
    return;
  }

  if (!currentUser) {
    showToast("Order ke liye pehle login karo");
    closeCart();
    openAuthModal();
    return;
  }

  try {
    const data = await apiRequest("/orders", {
      method: "POST",
      body: JSON.stringify({ items: cart })
    });

    showToast(`Order placed: #${data.order._id.slice(-6).toUpperCase()}`);
    cart = [];
    renderCart();
    closeCart();
  } catch (error) {
    showToast(error.message);
  }
});

loadProducts();
renderCart();
renderAuthState();
