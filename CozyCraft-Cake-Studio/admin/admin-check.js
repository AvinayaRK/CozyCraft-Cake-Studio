
const API = "http://127.0.0.1:3000";

async function checkAdminLogin() {
    try {
        const response = await fetch(`${API}/api/admin/orders`, {
            method: "GET",
            credentials: "include"
        });

        if (response.status === 401) {
            alert("Please login as admin.");
            window.location.replace("login.html");
            return false;
        }

        return response.ok;

    } catch (error) {
        console.error("Admin session check failed:", error);
        alert("Cannot connect to the server.");
        window.location.replace("login.html");
        return false;
    }
}
