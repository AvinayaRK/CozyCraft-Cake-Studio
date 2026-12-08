
const API_URL = "http://127.0.0.1:3000/api/admin";

const form = document.getElementById("adminForm");
const message = document.getElementById("message");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    message.textContent = "Please wait...";

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({ username, password })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Login failed.");
        }

        message.textContent = "Login successful!";

        setTimeout(function () {
           window.location.replace(
    "http://127.0.0.1:5500/CozyCraft-Cake-Studio/admin/dashboard.html"
);
        }, 1000);

    } catch (error) {
        message.textContent = error.message;
        console.error(error);
    }
});
