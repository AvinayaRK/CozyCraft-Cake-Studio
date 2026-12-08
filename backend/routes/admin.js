
const { db } = require("../config/db");

async function handleAdminOrders(req, res) {
    try {
        const [orders] = await db.execute(`
            SELECT
                orders.id,
                orders.user_id,
                users.name AS customer_name,
                users.email,
                orders.total_amount,
                orders.status,
                orders.created_at
            FROM orders
            LEFT JOIN users ON orders.user_id = users.id
            ORDER BY orders.id DESC
        `);

        res.writeHead(200, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            success: true,
            orders: orders
        }));

    } catch (error) {
        console.log("Admin Orders Error:", error.message);

        res.writeHead(500, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            success: false,
            message: "Unable to load orders."
        }));
    }
}

module.exports = handleAdminOrders;
