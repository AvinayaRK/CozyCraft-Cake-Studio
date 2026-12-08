
const { db } = require("../config/db");

function sendJSON(res, statusCode, data) {
    res.writeHead(statusCode, {
        "Content-Type": "application/json"
    });
    return res.end(JSON.stringify(data));
}

// PLACE CUSTOMER ORDER
async function handleOrders(req, res, data) {
    let connection;

    try {
        const {
            customer_name,
            email,
            phone,
            address,
            store_type,
            items
        } = data || {};

        if (
            !customer_name?.trim() ||
            !email?.trim() ||
            !phone?.trim() ||
            !address?.trim() ||
            !["crochet", "cakes"].includes(store_type) ||
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return sendJSON(res, 400, {
                success: false,
                message: "Please provide all order details."
            });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        let totalAmount = 0;
        const verifiedItems = [];

        for (const item of items) {
            const productId = Number(item.product_id);
            const quantity = Number(item.quantity);

            if (
                !Number.isSafeInteger(productId) ||
                productId < 1 ||
                !Number.isSafeInteger(quantity) ||
                quantity < 1
            ) {
                throw new Error("Invalid product or quantity.");
            }

            const [products] = await connection.execute(
                `SELECT id, price
                 FROM products
                 WHERE id = ? AND store_type = ?`,
                [productId, store_type]
            );

            if (products.length === 0) {
                throw new Error("Product not found.");
            }

            const price = Number(products[0].price);

            if (!Number.isFinite(price) || price < 0) {
                throw new Error("Invalid product price.");
            }

            totalAmount += price * quantity;

            verifiedItems.push({
                product_id: productId,
                quantity,
                price
            });
        }

        totalAmount = Number(totalAmount.toFixed(2));

        const [orderResult] = await connection.execute(
            `INSERT INTO orders
            (customer_name, email, phone, address, store_type, total_amount)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                customer_name.trim(),
                email.trim(),
                phone.trim(),
                address.trim(),
                store_type,
                totalAmount
            ]
        );

        const orderId = orderResult.insertId;

        for (const item of verifiedItems) {
            await connection.execute(
                `INSERT INTO order_items
                (order_id, product_id, quantity, price)
                VALUES (?, ?, ?, ?)`,
                [
                    orderId,
                    item.product_id,
                    item.quantity,
                    item.price
                ]
            );
        }

        await connection.commit();

        return sendJSON(res, 201, {
            success: true,
            message: "Order placed successfully!",
            order_id: orderId,
            total_amount: totalAmount
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("Order Error:", error.message);

        const statusCode =
            error.message === "Invalid product or quantity." ||
            error.message === "Product not found." ||
            error.message === "Invalid product price."
                ? 400
                : 500;

        return sendJSON(res, statusCode, {
            success: false,
            message: statusCode === 400
                ? error.message
                : "Unable to place order."
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
}

// CUSTOMER ORDER HISTORY
async function getOrders(req, res) {
    try {
        const url = new URL(req.url, "http://localhost:3000");

        const email = url.searchParams.get("email");
        const store = url.searchParams.get("store");

        if (!email || !["crochet", "cakes"].includes(store)) {
            return sendJSON(res, 400, {
                success: false,
                message: "Email and store are required."
            });
        }

        const [orders] = await db.execute(
            `SELECT id, customer_name, email, phone, address,
                    store_type, total_amount, order_date
             FROM orders
             WHERE email = ? AND store_type = ?
             ORDER BY id DESC`,
            [email, store]
        );

        return sendJSON(res, 200, {
            success: true,
            orders
        });

    } catch (error) {
        console.error("Get Orders Error:", error.message);

        return sendJSON(res, 500, {
            success: false,
            message: "Unable to load orders."
        });
    }
}

module.exports = handleOrders;
module.exports.getOrders = getOrders;
