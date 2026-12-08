
const API = "http://127.0.0.1:3000";

const params = new URLSearchParams(window.location.search);
const selectedStore = params.get("store");

const container = document.getElementById("productContainer");
const searchInput = document.getElementById("searchInput");
const title = document.getElementById("storeTitle");
const description = document.getElementById("storeDescription");

const loginLink = document.getElementById("loginLink");
const registerLink = document.getElementById("registerLink");

let allProducts = [];

if (loginLink && registerLink) {
    if (selectedStore === "crochet") {
        loginLink.href = "/crochet/login.html";
        registerLink.href = "/crochet/register.html";
    } 
    else if (selectedStore === "cakes") {
        loginLink.href = "/cakes/login.html";
        registerLink.href = "/cakes/register.html";
    }
}
async function loadProducts() {
    try {
        const response = await fetch(
            `${API}/api/products?store=${selectedStore || ""}`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load products");
        }

        allProducts = data.products || [];
        displayProducts();

    } catch (error) {
        container.innerHTML =
            `<p class="text-danger text-center">${escapeHTML(error.message)}</p>`;
    }
}

function displayProducts() {
    const search = searchInput.value.toLowerCase().trim();

    const filtered = allProducts.filter(product =>
        String(product.name || "").toLowerCase().includes(search)
    );

    if (filtered.length === 0) {
        container.innerHTML =
            '<p class="text-center">No products found.</p>';
        return;
    }

    container.innerHTML = filtered.map(product => {

        // Correct image path
        const imagePath = product.image
    ? new URL(product.image.replace(/^\/+/, ""), window.location.href).href
    : "https://placehold.co/400x300?text=Product";
        return `
                    <div class="col-md-4 col-lg-3 mb-4">
                <div class="card h-100 shadow-sm">

                    <img
                        src="${escapeHTML(imagePath)}"
                        class="card-img-top"
                        style="height:220px; object-fit:cover;"
                        alt="${escapeHTML(product.name)}"
                        onerror="this.onerror=null; this.src='https://placehold.co/400x300?text=Image+Unavailable';">

                    <div class="card-body">
                        <h5 class="card-title">
                            ${escapeHTML(product.name)}
                        </h5>

                        <p>${escapeHTML(product.description || "")}</p>

                        <h5>₹${Number(product.price).toFixed(2)}</h5>

                        <button
                            class="btn btn-dark w-100"
                            onclick="addToCart(${Number(product.id)})">
                            Add to Cart
                        </button>
                    </div>

                </div>
            </div>
        `;
    }).join("");
}

function addToCart(id) {
    const product = allProducts.find(p => Number(p.id) === id);

    if (!product) return;

    let cart = JSON.parse(
        localStorage.getItem("cozycraftCart") || "[]"
    );

    const existing = cart.find(item => Number(item.id) === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            image: product.image,
            store_type: product.store_type,
            quantity: 1
        });
    }

    localStorage.setItem("cozycraftCart", JSON.stringify(cart));

    alert("Product added to cart!");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

searchInput.addEventListener("input", displayProducts);

loadProducts();
