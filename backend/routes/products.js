
const { db } = require("../config/db");

async function handleProducts(req, res) {

    if (req.method !== "GET") {
        res.writeHead(405, {
            "Content-Type": "application/json"
        });

        return res.end(JSON.stringify({
            success: false,
            message: "Method not allowed."
        }));
    }

    try {

        const url = new URL(req.url, "http://localhost:3000");
        const store = url.searchParams.get("store");

        let query = "SELECT * FROM products";
        let params = [];

        if (store === "crochet" || store === "cakes") {
            query += " WHERE store_type = ?";
            params.push(store);
        }

        query += " ORDER BY id DESC";

        const [products] = await db.execute(query, params);

        res.writeHead(200, {
            "Content-Type": "application/json"
        });

        return res.end(JSON.stringify({
            success: true,
            products
        }));

    } catch (error) {

        console.error("Customer Products Error:", error);

        res.writeHead(500, {
            "Content-Type": "application/json"
        });

        return res.end(JSON.stringify({
            success: false,
            message: "Unable to load products."
        }));
    }
}

module.exports = handleProducts;
