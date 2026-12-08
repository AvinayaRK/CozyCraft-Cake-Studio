
const API = "http://127.0.0.1:3000";
const user = JSON.parse(
    sessionStorage.getItem("storeUser") || "null"
);
const cart = JSON.parse(localStorage.getItem("cozycraftCart")) || [];
const form = document.getElementById("checkoutForm");
const message = document.getElementById("message");

const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity), 0
);

document.getElementById("checkoutTotal").textContent =
    "Total: ₹" + total.toFixed(2);

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!user || !user.id) {
        message.textContent = "Please login before placing an order.";
        return;
    }

    const formData = new FormData(form);
    const store_type = formData.get("store_type");

    if (cart.some(item => item.store_type !== store_type)) {
        message.textContent =
            "Please order products from one store at a time.";
        return;
    }

    const order = {
        user_id: Number(user.id),
        customer_name: formData.get("customer_name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        address: formData.get("address"),
        store_type,
        items: cart.map(item => ({
            product_id: Number(item.id),
            quantity: Number(item.quantity)
        }))
    };
    try {
        const response = await fetch(`${API}/api/orders`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(order)
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Order failed");
        }

        localStorage.removeItem("cozycraftCart");
        localStorage.removeItem("checkoutCart");

        message.textContent =
            "Order placed successfully! Order ID: " +
            (data.orderId || data.order_id || "");

        form.reset();

    } catch (error) {
        message.textContent = error.message;
    }
});
