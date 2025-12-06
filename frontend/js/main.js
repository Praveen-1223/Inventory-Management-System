const API_BASE = "http://127.0.0.1:5000/api";

/* --------------------------------------------------
   Utility
-------------------------------------------------- */
async function fetchJSON(url, options = {}) {
    const response = await fetch(url, options);
    if (!response.ok) {
        throw new Error("API request failed");
    }
    return response.json();
}

/* --------------------------------------------------
   Load Products (Search + Filters)
-------------------------------------------------- */
async function loadProducts() {
    const search = document.getElementById("search-input").value.trim();
    const category = document.getElementById("filter-category").value;
    const stockStatus = document.getElementById("filter-status").value;

    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (category) params.append("category", category);
    if (stockStatus) params.append("stockStatus", stockStatus);

    const products = await fetchJSON(`${API_BASE}/products?${params.toString()}`);
    renderProductsTable(products);
    updateDashboardMetrics(products);
}

/* --------------------------------------------------
   Render Product Table
-------------------------------------------------- */
function renderProductsTable(products) {
    const tbody = document.getElementById("products-table-body");
    tbody.innerHTML = "";

    if (products.length === 0) {
        tbody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center text-muted">
          No products found
        </td>
      </tr>`;
        return;
    }

    products.forEach(product => {
        const tr = document.createElement("tr");

        let badgeClass = "bg-success";
        if (product.stockStatus === "Low Stock") badgeClass = "bg-warning text-dark";
        if (product.stockStatus === "Out of Stock") badgeClass = "bg-danger";

        tr.innerHTML = `
      <td>${product.sku}</td>
      <td>${product.productName}</td>
      <td>${product.category}</td>
      <td>${product.supplier || "-"}</td>
      <td>${product.stockQuantity}</td>
      <td><span class="badge ${badgeClass}">${product.stockStatus}</span></td>
      <td>${product.location || "-"}</td>
      <td class="table-actions">
        <a href="product_details.html?id=${product.id}"
           class="btn btn-sm btn-outline-primary">View</a>
        <a href="product_form.html?id=${product.id}"
           class="btn btn-sm btn-outline-secondary">Edit</a>
      </td>
    `;
        tbody.appendChild(tr);
    });
}

/* --------------------------------------------------
   Dashboard Metrics
-------------------------------------------------- */
function updateDashboardMetrics(products) {
    let inStock = 0;
    let lowStock = 0;
    let totalValue = 0;

    products.forEach(p => {
        if (p.stockStatus === "In Stock") inStock++;
        if (p.stockStatus === "Low Stock" || p.stockStatus === "Out of Stock") {
            lowStock++;
        }
        totalValue += (p.sellingPrice || 0) * (p.stockQuantity || 0);
    });

    document.getElementById("metric-total").innerText = products.length;
    document.getElementById("metric-in-stock").innerText = inStock;
    document.getElementById("metric-low-stock").innerText = lowStock;
    document.getElementById("metric-value").innerText = `₹${totalValue.toFixed(2)}`;
}

/* --------------------------------------------------
   Low Stock Alerts
-------------------------------------------------- */
async function loadLowStockAlerts() {
    const alerts = await fetchJSON(`${API_BASE}/products/low-stock`);
    const ul = document.getElementById("low-stock-list");
    ul.innerHTML = "";

    if (alerts.length === 0) {
        ul.innerHTML = `
      <li class="list-group-item text-muted text-center">
        No low stock alerts
      </li>`;
        return;
    }

    alerts.forEach(p => {
        const li = document.createElement("li");
        li.className = "list-group-item d-flex justify-content-between align-items-center";
        li.innerHTML = `
      <span>
        ${p.productName} (${p.sku}) —
        <strong>${p.stockQuantity}</strong> left
      </span>
      <a href="product_details.html?id=${p.id}"
         class="btn btn-sm btn-outline-dark">View</a>
    `;
        ul.appendChild(li);
    });
}

/* --------------------------------------------------
   Event Bindings
-------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btn-filter").addEventListener("click", () => {
        loadProducts().catch(console.error);
    });

    // Initial load
    loadProducts().catch(console.error);
    loadLowStockAlerts().catch(console.error);
});