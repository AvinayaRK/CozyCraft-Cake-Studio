
const API = "http://127.0.0.1:3000/api/auth";

const form = document.getElementById("authForm");
const message = document.getElementById("message");

if (form) {
    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const store = document.body.dataset.store;
        const action = form.dataset.action;

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const nameInput = document.getElementById("name");

        const body = {
            store: store,
            email: email,
            password: password
        };

        if (action === "register" && nameInput) {
            body.name = nameInput.value.trim();
        }

        message.textContent = "Please wait...";

        try {
            const response = await fetch(`${API}/${action}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            });

            const result = await response.json();

            console.log("Server response:", result);

            if (!response.ok) {
                throw new Error(
                    result.message || "Something went wrong."
                );
            }

            message.textContent = result.message;

            // CUSTOMER LOGIN
            if (action === "login") {

                if (!result.user || !result.user.id) {
                    throw new Error(
                        "User details missing from backend."
                    );
                }

                // Save customer details
                sessionStorage.setItem(
                    "storeUser",
                    JSON.stringify(result.user)
                );

                // Redirect to the correct store
                setTimeout(() => {

                    if (store === "crochet") {
                        window.location.href =
                            "/crochet/products.html?store=crochet";
                    }

                    else if (store === "cakes") {
                        window.location.href =
                            "/products.html?store=cakes";
                    }

                    else {
                        message.textContent =
                            "Invalid store. Please check the login page.";
                    }

                }, 1000);
            }

            // CUSTOMER REGISTRATION
            else if (action === "register") {
                setTimeout(() => {
                    window.location.href = "login.html";
                }, 1000);
            }

        } catch (error) {
            console.error("Authentication error:", error);
            message.textContent = error.message;
        }
    });
}
