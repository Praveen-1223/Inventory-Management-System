const API_BASE = "http://127.0.0.1:5000/api";

/* --------------------------------------------------
   Utilities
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
   Load Product for Edit
-------------------------------------------------- */
async function loadProduct(productId) {
    const product = await fetchJSON(`${API_BASE}/products/${productId}`);

    document.getElementById("sku").value = product.sku;
    document.getElementById("productName").value = product.productName;
    document.getElementById("description").value = product.description;
    document.getElementById("category").value = product.category;
    document.getElementById("supplier").value = product.supplier || "";
    document.getElementById("costPrice").value = product.costPrice;
    document.getElementById("sellingPrice").value = product.sellingPrice;
    document.getElementById("stockQuantity").value = product.stockQuantity;
    document.getElementById("reorderLevel").value = product.reorderLevel;
    document.getElementById("location").value = product.location || "";

    if (product.lastRestocked) {
        document.getElementById("lastRestocked").value =
            product.lastRestocked.substring(0, 10);
    }

    document.getElementById("form-title").textContent = "Edit Product";
}

/* --------------------------------------------------
   Submit Handler
-------------------------------------------------- */
async function handleSubmit(event) {
    event.preventDefault();

    const errorMsg = document.getElementById("error-msg");
    const successMsg = document.getElementById("success-msg");
    errorMsg.textContent = "";
    successMsg.textContent = "";

    const payload = {
        sku: document.getElementById("sku").value.trim(),
        productName: document.getElementById("productName").value.trim(),
        description: document.getElementById("description").value.trim(),
        category: document.getElementById("category").value,
        supplier: document.getElementById("supplier").value.trim(),
        costPrice: parseFloat(document.getElementById("costPrice").value || 0),
        sellingPrice: parseFloat(document.getElementById("sellingPrice").value || 0),
        stockQuantity: parseInt(document.getElementById("stockQuantity").value || 0),
        reorderLevel: parseInt(document.getElementById("reorderLevel").value || 0),
        location: document.getElementById("location").value.trim(),
        lastRestocked: document.getElementById("lastRestocked").value || null
    };

    // Basic required-field check (UI-level safety)
    if (!payload.sku || !payload.productName || !payload.description || !payload.category) {
        errorMsg.textContent = "Please fill all required fields.";
        return;
    }

    const productId = getQueryParam("id");

    try {
        if (productId) {
            await fetchJSON(`${API_BASE}/products/${productId}`, {
                method: "PUT",
                body: JSON.stringify(payload)
            });
            successMsg.textContent = "✅ Product updated successfully.";
        } else {
            await fetchJSON(`${API_BASE}/products`, {
                method: "POST",
                body: JSON.stringify(payload)
            });
            successMsg.textContent = "✅ Product created successfully.";
            document.getElementById("product-form").reset();
        }
    } catch (error) {
        errorMsg.textContent = error.message;
    }
}

/* --------------------------------------------------
   Init
-------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
    const productId = getQueryParam("id");

    if (productId) {
        loadProduct(productId).catch(err => {
            document.getElementById("error-msg").textContent = err.message;
        });
    }

    document.getElementById("product-form")
        .addEventListener("submit", handleSubmit);
});