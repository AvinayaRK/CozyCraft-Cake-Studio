
const API = "http://127.0.0.1:3000";

const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

const form = document.getElementById("editProductForm");
const message = document.getElementById("message");

function showMessage(text, success = false) {
    message.textContent = text;
    message.className = success ? "text-success mt-3" : "text-danger mt-3";
}

async function loadProduct() {
    if (!productId || !/^\d+$/.test(productId)) {
        showMessage("Invalid product ID.");
        form.hidden = true;
        return;
    }

    try {
        const response = await fetch(`${API}/api/admin/products/${productId}`, {
            credentials: "include"
        });

        if (response.status === 401) {
            location.href = "login.html";
            return;
        }

        const data = await response.json();

        if (!response.ok || !data.success || !data.product) {
            throw new Error(data.message || "Product not found.");
        }

        const p = data.product;

        document.getElementById("store_type").value = p.store_type;
        document.getElementById("product_name").value = p.product_name;
        document.getElementById("price").value = p.price;
        document.getElementById("description").value = p.description || "";
        document.getElementById("image_url").value = p.image_url || "";

    } catch (error) {
        showMessage(error.message);
    }
}

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const product = {
        store_type: document.getElementById("store_type").value,
        product_name: document.getElementById("product_name").value.trim(),
        price: Number(document.getElementById("price").value),
        description: document.getElementById("description").value.trim(),
        image_url: document.getElementById("image_url").value.trim()
    };

    if (!product.product_name || !product.description ||
        !Number.isFinite(product.price) || product.price <= 0) {
        showMessage("Enter valid product details.");
        return;
    }

    try {
        const response = await fetch(`${API}/api/admin/products/${productId}`, {
            method: "PUT",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(product)
        });

        const data = await response.json();

        if (response.status === 401) {
            location.href = "login.html";
            return;
        }

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Update failed.");
        }

        showMessage("Product updated successfully!", true);

    } catch (error) {
        showMessage(error.message);
    }
});

loadProduct();
