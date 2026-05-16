const API_URL = window.location.port === "5000" ? "/api" : "http://localhost:5000/api";

let adminToken = localStorage.getItem("sportsAdminToken") || "";

const loginView = document.getElementById("loginView");
const dashboardView = document.getElementById("dashboardView");
const adminLoginForm = document.getElementById("adminLoginForm");
const adminLogoutBtn = document.getElementById("adminLogoutBtn");
const adminToast = document.getElementById("adminToast");
const ordersTable = document.getElementById("ordersTable");
const adminProducts = document.getElementById("adminProducts");
const totalOrders = document.getElementById("totalOrders");
const totalSales = document.getElementById("totalSales");
const totalProducts = document.getElementById("totalProducts");
const productForm = document.getElementById("productForm");
const panelTitle = document.getElementById("panelTitle");

function formatMoney(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString("en-IN")}`;
}

function showToast(message) {
  adminToast.textContent = message;
  adminToast.classList.add("show");

  setTimeout(() => {
    adminToast.classList.remove("show");
  }, 1600);
}

async function apiRequest(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {})
      },
      ...options
    });
  } catch (error) {
    throw new Error("Backend server start karo");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

function showDashboard() {
  loginView.classList.add("hidden");
  dashboardView.classList.remove("hidden");
}

function showLogin() {
  dashboardView.classList.add("hidden");
  loginView.classList.remove("hidden");
}

async function loadOrders() {
  const data = await apiRequest("/admin/orders");
  const orders = data.orders;

  totalOrders.textContent = orders.length;
  totalSales.textContent = formatMoney(orders.reduce((sum, order) => sum + order.total, 0));

  if (!orders.length) {
    ordersTable.innerHTML = `<tr><td colspan="6">No orders yet.</td></tr>`;
    return;
  }

  ordersTable.innerHTML = orders.map((order) => {
    const customer = order.customer || {};
    const items = order.items.map((item) => `${item.name} x ${item.quantity}`).join(", ");
    const date = new Date(order.createdAt).toLocaleString("en-IN");

    return `
      <tr>
        <td>#${order._id.slice(-6).toUpperCase()}</td>
        <td>${customer.name || "Unknown"}<br>${customer.email || ""}</td>
        <td>${customer.phone || ""}</td>
        <td>${items}</td>
        <td><strong>${formatMoney(order.total)}</strong></td>
        <td>
          <select class="status-select" data-id="${order._id}">
            ${["Placed", "Packed", "Shipped", "Delivered", "Cancelled"].map((status) =>
              `<option value="${status}" ${order.status === status ? "selected" : ""}>${status}</option>`
            ).join("")}
          </select>
        </td>
        <td>${date}</td>
      </tr>
    `;
  }).join("");
}

async function loadProducts() {
  const data = await apiRequest("/admin/products");
  const products = data.products;

  totalProducts.textContent = products.length;

  if (!products.length) {
    adminProducts.innerHTML = `<p>No products found.</p>`;
    return;
  }

  adminProducts.innerHTML = products.map((product) => `
    <article class="product-card-admin">
      <img src="${product.image}" alt="${product.name}">
      <div>
        <h3>${product.name}</h3>
        <p>${product.category} | Stock: ${product.stock}</p>
        <p>${formatMoney(product.price)} <del>${formatMoney(product.mrp)}</del></p>
        <p>${product.isActive ? "Active" : "Hidden"}</p>
        <button class="remove-product" type="button" data-id="${product._id}">Hide Product</button>
      </div>
    </article>
  `).join("");
}

async function loadDashboard() {
  try {
    await Promise.all([loadOrders(), loadProducts()]);
  } catch (error) {
    showToast(error.message);
    if (error.message.toLowerCase().includes("login") || error.message.toLowerCase().includes("token")) {
      localStorage.removeItem("sportsAdminToken");
      adminToken = "";
      showLogin();
    }
  }
}

adminLoginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    const data = await apiRequest("/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email: document.getElementById("adminEmail").value.trim(),
        password: document.getElementById("adminPassword").value
      })
    });

    adminToken = data.token;
    localStorage.setItem("sportsAdminToken", adminToken);
    adminLoginForm.reset();
    showDashboard();
    showToast("Admin login successful");
    loadDashboard();
  } catch (error) {
    showToast(error.message);
  }
});

adminLogoutBtn.addEventListener("click", () => {
  localStorage.removeItem("sportsAdminToken");
  adminToken = "";
  showLogin();
});

document.querySelectorAll(".side-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelector(".side-tab.active").classList.remove("active");
    tab.classList.add("active");
    document.querySelector(".panel.active").classList.remove("active");
    document.getElementById(tab.dataset.panel).classList.add("active");
    panelTitle.textContent = tab.textContent;
  });
});

document.getElementById("refreshBtn").addEventListener("click", loadDashboard);

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    await apiRequest("/admin/products", {
      method: "POST",
      body: JSON.stringify({
        name: document.getElementById("productName").value.trim(),
        category: document.getElementById("productCategory").value.trim(),
        price: document.getElementById("productPrice").value,
        mrp: document.getElementById("productMrp").value,
        rating: document.getElementById("productRating").value,
        stock: document.getElementById("productStock").value,
        image: document.getElementById("productImage").value.trim(),
        description: document.getElementById("productDescription").value.trim()
      })
    });

    productForm.reset();
    document.getElementById("productRating").value = "4.2";
    document.getElementById("productStock").value = "10";
    showToast("Product added");
    loadDashboard();
  } catch (error) {
    showToast(error.message);
  }
});

adminProducts.addEventListener("click", async (event) => {
  const button = event.target.closest(".remove-product");

  if (!button) {
    return;
  }

  try {
    await apiRequest(`/admin/products/${button.dataset.id}`, {
      method: "DELETE"
    });
    showToast("Product hidden");
    loadDashboard();
  } catch (error) {
    showToast(error.message);
  }
});

ordersTable.addEventListener("change", async (event) => {
  const select = event.target.closest(".status-select");

  if (!select) {
    return;
  }

  try {
    await apiRequest(`/admin/orders/${select.dataset.id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: select.value })
    });
    showToast("Order status updated");
    loadOrders();
  } catch (error) {
    showToast(error.message);
  }
});

if (adminToken) {
  showDashboard();
  loadDashboard();
} else {
  showLogin();
}
