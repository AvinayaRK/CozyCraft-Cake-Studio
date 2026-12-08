
const http = require("http");
const { URL } = require("url");

require("dotenv").config();

const { db, testConnection } = require("./config/db");

const handleAuth = require("./routes/auth");
const handleProducts = require("./routes/products");

const handleOrders = require("./routes/orders");
const { getOrders } = require("./routes/orders");

const handleAdminOrders = require("./routes/admin");
const handleAdminProducts = require("./routes/adminProducts");

const {
    loginAdmin,
    logoutAdmin,
    getAdminSession
} = require("./routes/adminAuth");

const sessions = new Map();

const PORT = process.env.PORT || 3000;

// READ JSON REQUEST BODY
function readJSON(req) {
    return new Promise((resolve, reject) => {
        let body = "";

        req.on("data", chunk => {
            body += chunk;

            if (body.length > 1024 * 1024) {
                reject(new Error("Request body too large."));
                req.destroy();
            }
        });

        req.on("end", () => {
            try {
                resolve(body ? JSON.parse(body) : {});
            } catch {
                reject(new Error("Invalid JSON data."));
            }
        });

        req.on("error", reject);
    });
}

// SEND JSON RESPONSE
function sendJSON(res, status, data) {
    if (res.writableEnded) return;

    res.writeHead(status, {
        "Content-Type": "application/json"
    });

    return res.end(JSON.stringify(data));
}

// CHECK ADMIN SESSION
function checkAdmin(req, res) {
    const session = getAdminSession(req, sessions);

    if (!session) {
        sendJSON(res, 401, {
            success: false,
            message: "Please login as admin."
        });

        return false;
    }

    return true;
}

// CREATE SERVER
const server = http.createServer(async (req, res) => {

    // CORS
    const allowedOrigins = [
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ];

    const origin = req.headers.origin;

    if (allowedOrigins.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Access-Control-Allow-Credentials", "true");
        res.setHeader("Vary", "Origin");
    }

    res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, DELETE, OPTIONS"
    );

    res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type"
    );

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        return res.end();
    }

    const pathname = new URL(
        req.url,
        `http://localhost:${PORT}`
    ).pathname;

    try {

        // 1. CUSTOMER REGISTER AND LOGIN
        if (
            pathname === "/api/auth/register" ||
            pathname === "/api/auth/login"
        ) {
            if (req.method !== "POST") {
                return sendJSON(res, 405, {
                    success: false,
                    message: "Method not allowed."
                });
            }

            const data = await readJSON(req);

            return await handleAuth(req, res, data);
        }

        // 2. CUSTOMER PRODUCTS
        if (pathname === "/api/products") {
            return await handleProducts(req, res);
        }

        // 3. CUSTOMER ORDER HISTORY
        if (
            pathname === "/api/orders" &&
            req.method === "GET"
        ) {
            return await getOrders(req, res);
        }

        // 4. CUSTOMER PLACE ORDER
        if (
            pathname === "/api/orders" &&
            req.method === "POST"
        ) {
            const data = await readJSON(req);

            return await handleOrders(req, res, data);
        }

        // 5. ADMIN LOGIN
        if (
            pathname === "/api/admin/login" &&
            req.method === "POST"
        ) {
            const data = await readJSON(req);

            return await loginAdmin(
                req,
                res,
                data,
                sessions
            );
        }

        // 6. ADMIN LOGOUT
        if (
            pathname === "/api/admin/logout" &&
            req.method === "POST"
        ) {
            return await logoutAdmin(req, res, sessions);
        }

        // 7. ADMIN VIEW ORDERS
        if (pathname === "/api/admin/orders") {

            if (!checkAdmin(req, res)) return;

            if (req.method !== "GET") {
                return sendJSON(res, 405, {
                    success: false,
                    message: "Method not allowed."
                });
            }

            return await handleAdminOrders(req, res);
        }

        // 8. ADMIN PRODUCT ROUTES
        const isAdminProductRoute =
            pathname === "/api/admin/products" ||
            pathname.startsWith("/api/admin/products/");

        if (isAdminProductRoute) {

            if (!checkAdmin(req, res)) return;

            // GET ALL PRODUCTS
            if (
                pathname === "/api/admin/products" &&
                req.method === "GET"
            ) {
                const [products] = await db.execute(
                    "SELECT * FROM products ORDER BY id DESC"
                );

                return sendJSON(res, 200, {
                    success: true,
                    products
                });
            }

            // ADD PRODUCT
            if (
                pathname === "/api/admin/products" &&
                req.method === "POST"
            ) {
                return await handleAdminProducts(
                    req,
                    res,
                    pathname
                );
            }

            // GET ONE / EDIT / DELETE
            if (pathname.startsWith("/api/admin/products/")) {

                if (!/^\/api\/admin\/products\/\d+$/.test(pathname)) {
                    return sendJSON(res, 400, {
                        success: false,
                        message: "Invalid product ID."
                    });
                }

                if (!["GET", "PUT", "DELETE"].includes(req.method)) {
                    return sendJSON(res, 405, {
                        success: false,
                        message: "Method not allowed."
                    });
                }

                return await handleAdminProducts(
                    req,
                    res,
                    pathname
                );
            }

            return sendJSON(res, 405, {
                success: false,
                message: "Method not allowed."
            });
        }

        // 9. ADMIN DASHBOARD STATISTICS
        if (
            pathname === "/api/admin/stats" &&
            req.method === "GET"
        ) {
            if (!checkAdmin(req, res)) return;

            const [results] = await db.execute(`
                SELECT
                    (SELECT COUNT(*) FROM products) AS totalProducts,
                    (SELECT COUNT(*) FROM orders) AS totalOrders,
                    (SELECT COUNT(DISTINCT email) FROM orders) AS totalCustomers
            `);

            return sendJSON(res, 200, {
                success: true,
                ...results[0]
            });
        }

        // 10. UNKNOWN ROUTE
        return sendJSON(res, 404, {
            success: false,
            message: "API route not found."
        });

    } catch (error) {
        console.error("Server Error:", error.message);

        return sendJSON(res, 500, {
            success: false,
            message: "Server error. Please try again."
        });
    }
});

// START SERVER
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);

    testConnection();
});
