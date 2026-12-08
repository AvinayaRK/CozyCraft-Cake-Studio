
const { db } = require("../config/db");

function sendJSON(res, status, data) {
    res.writeHead(status, {
        "Content-Type": "application/json"
    });
    res.end(JSON.stringify(data));
}

function getBody(req) {
    return new Promise((resolve, reject) => {
        let body = "";

        req.on("data", chunk => {
            body += chunk;

            if (body.length > 1e6) {
                reject(new Error("Request body too large"));
                req.destroy();
            }
        });

        req.on("end", () => {
            try {
                resolve(JSON.parse(body));
            } catch {
                reject(new Error("Invalid JSON"));
            }
        });

        req.on("error", reject);
    });
}

function validProduct(product) {
    return (
        ["crochet", "cakes"].includes(product.store_type) &&
        typeof product.product_name === "string" &&
        product.product_name.trim().length > 0 &&
        Number.isFinite(Number(product.price)) &&
        Number(product.price) > 0 &&
        typeof product.description === "string" &&
        product.description.trim().length > 0 &&
        (product.image_url === undefined ||
         product.image_url === null ||
         typeof product.image_url === "string")
    );
}

async function handleAdminProducts(req, res, pathname) {
    const path = pathname || req.url.split("?")[0];

    // ADD PRODUCT
    if (path === "/api/admin/products" && req.method === "POST") {
        try {
            const product = await getBody(req);

            if (!validProduct(product)) {
                return sendJSON(res, 400, {
                    success: false,
                    message: "Please enter valid product details."
                });
            }

            const sql = `
                INSERT INTO products
                (store_type, product_name, price, description, image_url)
                VALUES (?, ?, ?, ?, ?)
            `;

            const [result] = await db.execute(sql, [
                product.store_type,
                product.product_name.trim(),
                Number(product.price),
                product.description.trim(),
                product.image_url || null
            ]);

            return sendJSON(res, 201, {
                success: true,
                message: "Product added successfully!",
                productId: result.insertId
            });

        } catch (error) {
            console.error(error);
            return sendJSON(res, 500, {
                success: false,
                message: "Unable to add product."
            });
        }
    }

    // GET SINGLE PRODUCT
    const match = path.match(/^\/api\/admin\/products\/(\d+)$/);

    if (!match) {
        return sendJSON(res, 404, {
            success: false,
            message: "Product route not found."
        });
    }

    const id = Number(match[1]);

    if (req.method === "GET") {
        try {
            const [products] = await db.execute(
                "SELECT * FROM products WHERE id = ?",
                [id]
            );

            if (products.length === 0) {
                return sendJSON(res, 404, {
                    success: false,
                    message: "Product not found."
                });
            }

            return sendJSON(res, 200, {
                success: true,
                product: products[0]
            });

        } catch (error) {
            console.error(error);
            return sendJSON(res, 500, {
                success: false,
                message: "Unable to load product."
            });
        }
    }

    // UPDATE PRODUCT
    if (req.method === "PUT") {
        try {
            const product = await getBody(req);

            if (!validProduct(product)) {
                return sendJSON(res, 400, {
                    success: false,
                    message: "Please enter valid product details."
                });
            }

            const [result] = await db.execute(`
                UPDATE products
                SET store_type = ?,
                    product_name = ?,
                    price = ?,
                    description = ?,
                    image_url = ?
                WHERE id = ?
            `, [
                product.store_type,
                product.product_name.trim(),
                Number(product.price),
                product.description.trim(),
                product.image_url || null,
                id
            ]);

            if (result.affectedRows === 0) {
                const [existing] = await db.execute(
                    "SELECT id FROM products WHERE id = ?",
                    [id]
                );

                if (existing.length === 0) {
                    return sendJSON(res, 404, {
                        success: false,
                        message: "Product not found."
                    });
                }
            }

            return sendJSON(res, 200, {
                success: true,
                message: "Product updated successfully!"
            });

        } catch (error) {
            console.error(error);
            return sendJSON(res, 500, {
                success: false,
                message: "Unable to update product."
            });
        }
    }

    // DELETE PRODUCT
    if (req.method === "DELETE") {
        try {
            const [result] = await db.execute(
                "DELETE FROM products WHERE id = ?",
                [id]
            );

            if (result.affectedRows === 0) {
                return sendJSON(res, 404, {
                    success: false,
                    message: "Product not found."
                });
            }

            return sendJSON(res, 200, {
                success: true,
                message: "Product deleted successfully!"
            });

        } catch (error) {
            console.error(error);
            return sendJSON(res, 500, {
                success: false,
                message: "Unable to delete product."
            });
        }
    }

    return sendJSON(res, 405, {
        success: false,
        message: "Method not allowed."
    });
}

module.exports = handleAdminProducts;
