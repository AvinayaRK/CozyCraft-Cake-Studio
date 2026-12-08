
let cart = JSON.parse(localStorage.getItem("cozycraftCart")) || [];

function saveCart() {
    localStorage.setItem("cozycraftCart", JSON.stringify(cart));
}

function displayCart() {
    const tbody = document.getElementById("cartItems");
    let total = 0;

    if (cart.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7">Your cart is empty!</td></tr>`;
        document.getElementById("grandTotal").textContent = "Grand Total: ₹0.00";
        return;
    }

    tbody.innerHTML = cart.map((item, index) => {
        const subtotal = Number(item.price) * Number(item.quantity);
        total += subtotal;

        return `
        <tr>
            <td>
                <img src="${escapeHTML(item.image_url || "")}"
                width="65" height="65" style="object-fit:cover">
            </td>
            <td>${escapeHTML(item.product_name)}</td>
            <td>${escapeHTML(item.store_type)}</td>
            <td>₹${Number(item.price).toFixed(2)}</td>
            <td>
                <button class="btn btn-sm btn-secondary"
                onclick="changeQuantity(${index}, -1)">-</button>

                ${item.quantity}

                <button class="btn btn-sm btn-secondary"
                onclick="changeQuantity(${index}, 1)">+</button>
            </td>
            <td>₹${subtotal.toFixed(2)}</td>
            <td>
                <button class="btn btn-danger btn-sm"
                onclick="removeItem(${index})">Remove</button>
            </td>
        </tr>`;
    }).join("");

    document.getElementById("grandTotal").textContent =
        "Grand Total: ₹" + total.toFixed(2);
}

function changeQuantity(index, amount) {
    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    saveCart();
    displayCart();
}

function removeItem(index) {
    cart.splice(index, 1);
    saveCart();
    displayCart();
}

function clearCart() {
    cart = [];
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
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

displayCart();
