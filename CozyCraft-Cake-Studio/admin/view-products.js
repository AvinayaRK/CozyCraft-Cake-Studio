
const table = document.getElementById("productTable");
const filter = document.getElementById("storeFilter");

const API = "http://127.0.0.1:3000";

let allProducts = [];

// ESCAPE HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// LOAD PRODUCTS
async function loadProducts() {
    try {
        const response = await fetch(`${API}/api/admin/products`, {
            method: "GET",
            credentials: "include"
        });

        if (response.status === 401) {
            window.location.replace("login.html");
            return;
        }

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load products.");
        }

        allProducts = Array.isArray(data.products)
            ? data.products
            : [];

        displayProducts();

    } catch (error) {
        console.error(error);

        table.innerHTML = `
            <tr>
                <td colspan="7" class="text-danger text-center">
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;
    }
}

// DISPLAY PRODUCTS
function displayProducts() {
    const selectedStore = filter.value;

    const products = allProducts.filter(product =>
        selectedStore === "all" ||
        product.store_type === selectedStore
    );

    if (products.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">
                    No products found.
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = products.map(product => {

        const imagePath = product.image
            ? new URL(product.image, window.location.href).href
            : "";

        return `
            <tr>
                <td>${escapeHTML(product.id)}</td>

                <td>
                    ${imagePath
                        ? `<img src="${escapeHTML(imagePath)}"
                             width="65" height="65"
                             style="object-fit:cover"
                             alt="Product">`
                        : "No Image"}
                </td>

                <td>${escapeHTML(product.name)}</td>

                <td>${escapeHTML(product.store_type)}</td>

                <td>₹${Number(product.price).toFixed(2)}</td>

                <td>${escapeHTML(product.description || "")}</td>

                <td>
                    <a href="edit-product.html?id=${encodeURIComponent(product.id)}"
                       class="btn btn-warning btn-sm">
                       Edit
                    </a>

                    <button class="btn btn-danger btn-sm"
                        onclick="deleteProduct(${Number(product.id)})">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

// DELETE PRODUCT
async function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete this product?")) {
        return;
    }

    try {
        const response = await fetch(
            `${API}/api/admin/products/${id}`,
            {
                method: "DELETE",
                credentials: "include"
            }
        );

        if (response.status === 401) {
            window.location.replace("login.html");
            return;
        }

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to delete product.");
        }

        alert("Product deleted successfully!");

        await loadProducts();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

// FILTER
filter.addEventListener("change", displayProducts);

// START
loadProducts();
