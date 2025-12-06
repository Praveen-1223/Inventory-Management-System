const API_BASE = "http://127.0.0.1:5000/api";

/* --------------------------------------------------
   Utility
-------------------------------------------------- */
function getQueryParam(name) {
    const url = new URL(window.location.href);
    return url.searchParams.get(name);
}

async function fetchJSON(url, options = {}) {
    const response = await fetch(url, {
        headers: { "Content-Type": "application/json" },
        ...options
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.message || "API request failed");
    }
    return data;
}

/* --------------------------------------------------
   Load Product Details
-------------------------------------------------- */
async function loadProductDetails(productId) {
    const container = document.getElementById("details-body");

    try {
        const product = await fetchJSON(`${API_BASE}/products/${productId}`);

        let badgeClass = "bg-success";
        if (product.stockStatus === "Low Stock") badgeClass = "bg-warning text-dark";
        if (product.stockStatus === "Out of Stock") badgeClass = "bg-danger";

        container.innerHTML = `
      <div class="row mb-3">
        <div class="col-md-8">
          <h4>${product.productName}</h4>
          <p class="text-muted">SKU: ${product.sku}</p>
        </div>
        <div class="col-md-4 text-md-end">
          <span class="badge ${badgeClass}">${product.stockStatus}</span>
        </div>
      </div>

      <p><strong>Description:</strong> ${product.description}</p>

      <div class="row mb-2">
        <div class="col-md-4"><strong>Category:</strong> ${product.category}</div>
        <div class="col-md-4"><strong>Supplier:</strong> ${product.supplier || "-"}</div>
        <div class="col-md-4"><strong>Location:</strong> ${product.location || "-"}</div>
      </div>

      <hr>

      <div class="row mb-2">
        <div class="col-md-3"><strong>Cost Price:</strong> ₹${product.costPrice.toFixed(2)}</div>
        <div class="col-md-3"><strong>Selling Price:</strong> ₹${product.sellingPrice.toFixed(2)}</div>
        <div class="col-md-3"><strong>Stock Quantity:</strong> ${product.stockQuantity}</div>
        <div class="col-md-3"><strong>Reorder Level:</strong> ${product.reorderLevel}</div>
      </div>

      <hr>

      <div class="row">
        <div class="col-md-4"><strong>Last Restocked:</strong> ${product.lastRestocked ? product.lastRestocked.substring(0, 10) : "-"}</div>
        <div class="col-md-4"><strong>Created At:</strong> ${product.createdAt.substring(0, 10)}</div>
        <div class="col-md-4"><strong>Updated At:</strong> ${product.updatedAt.substring(0, 10)}</div>
      </div>
    `;

        document.getElementById("btn-edit").href =
            `product_form.html?id=${product.id}`;

    } catch (error) {
        container.innerHTML = `
      <div class="text-danger text-center">
        ${error.message}
      </div>`;
        document.getElementById("btn-edit").style.display = "none";
        document.getElementById("btn-delete").style.display = "none";
    }
}

/* --------------------------------------------------
   Delete Product
-------------------------------------------------- */
async function deleteProduct(productId) {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
        await fetchJSON(`${API_BASE}/products/${productId}`, {
            method: "DELETE"
        });
        alert("Product deleted successfully.");
        window.location.href = "index.html";
    } catch (error) {
        alert(error.message);
    }
}

/* --------------------------------------------------
   Init
-------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
    const productId = getQueryParam("id");
    if (!productId) {
        document.getElementById("details-body").textContent =
            "Invalid product ID.";
        return;
    }

    loadProductDetails(productId);

    document.getElementById("btn-delete")
        .addEventListener("click", () => deleteProduct(productId));
});