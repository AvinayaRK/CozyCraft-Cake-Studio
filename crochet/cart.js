const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const emptyMessage = document.getElementById("emptyMessage");

let cart = JSON.parse(localStorage.getItem("cozycraftCart")) || [];

function saveCart() {
    localStorage.setItem("cozycraftCart", JSON.stringify(cart));
}

function displayCart() {

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        emptyMessage.style.display = "block";
        cartTotal.textContent = "0.00";
        return;
    }

    emptyMessage.style.display = "none";

    let total = 0;

    cart.forEach((product, index) => {

        const price = Number(product.price) || 0;
        const quantity = Math.max(1, Number(product.quantity) || 1);
        const subtotal = price * quantity;

        total += subtotal;

        cartItems.innerHTML += `
            <tr>
                <td>
                    <img
                        src="${escapeHTML(product.image_url || "")}"
                        class="product-img"
                        alt="Product"
                        onerror="this.style.display='none'"
                    >
                </td>

                <td>${escapeHTML(product.product_name)}</td>

                <td>₹${price.toFixed(2)}</td>

                <td>
                    <button class="quantity-btn"
                        onclick="changeQuantity(${index}, -1)">
                        -
                    </button>

                    <span class="mx-2">${quantity}</span>

                    <button class="quantity-btn"
                        onclick="changeQuantity(${index}, 1)">
                        +
                    </button>
                </td>

                <td>₹${subtotal.toFixed(2)}</td>

                <td>
                    <button class="remove-btn"
                        onclick="removeProduct(${index})">
                        Remove
                    </button>
                </td>
            </tr>
        `;
    });

    cartTotal.textContent = total.toFixed(2);
}

function changeQuantity(index, change) {

    if (!cart[index]) return;

    cart[index].quantity =
        Math.max(1, Number(cart[index].quantity || 1) + change);

    saveCart();
    displayCart();
}

function removeProduct(index) {

    cart.splice(index, 1);

    saveCart();
    displayCart();
}

function checkout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    localStorage.setItem("checkoutCart", JSON.stringify(cart));

    window.location.href = "checkout.html";
}



function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

displayCart();