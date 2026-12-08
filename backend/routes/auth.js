
const { db } = require("../config/db");
const crypto = require("crypto");
const { promisify } = require("util");

const scrypt = promisify(crypto.scrypt);

function send(res, status, data) {
    res.writeHead(status, {
        "Content-Type": "application/json"
    });
    res.end(JSON.stringify(data));
}

async function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    const derivedKey = await scrypt(password, salt, 64);

    return `${salt}:${derivedKey.toString("hex")}`;
}

async function verifyPassword(password, storedHash) {
    const parts = storedHash.split(":");

    if (parts.length !== 2) {
        return false;
    }

    const [salt, originalHash] = parts;

    const originalBuffer = Buffer.from(originalHash, "hex");
    const derivedKey = await scrypt(password, salt, 64);

    return originalBuffer.length === derivedKey.length &&
        crypto.timingSafeEqual(originalBuffer, derivedKey);
}

async function handleAuth(req, res, body) {
    try {
        const { store, email, password } = body;

        if (!["crochet", "cakes"].includes(store)) {
            return send(res, 400, {
                message: "Invalid store."
            });
        }

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            email.length > 150 ||
            password.length < 8 ||
            password.length > 128
        ) {
            return send(res, 400, {
                message: "Enter a valid email and password of 8–128 characters."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return send(res, 400, {
                message: "Enter a valid email address."
            });
        }

        // REGISTRATION
        if (req.url === "/api/auth/register") {
            const { name } = body;

            if (
                typeof name !== "string" ||
                !name.trim() ||
                name.trim().length > 100
            ) {
                return send(res, 400, {
                    message: "Enter a valid name."
                });
            }

            const [existing] = await db.execute(
                "SELECT id FROM users WHERE email = ? AND store_type = ?",
                [cleanEmail, store]
            );

            if (existing.length > 0) {
                return send(res, 409, {
                    message: "An account already exists. Please login."
                });
            }

            const passwordHash = await hashPassword(password);

            await db.execute(
                `INSERT INTO users
                (name, email, password_hash, store_type)
                VALUES (?, ?, ?, ?)`,
                [name.trim(), cleanEmail, passwordHash, store]
            );

            return send(res, 201, {
                message: "Registration successful! Please login."
            });
        }

        // LOGIN
        if (req.url === "/api/auth/login") {
            const [rows] = await db.execute(
                `SELECT id, name, email, password_hash, store_type
                 FROM users
                 WHERE email = ? AND store_type = ?`,
                [cleanEmail, store]
            );

            if (rows.length === 0) {
                return send(res, 401, {
                    message: "Invalid email or password."
                });
            }

            const user = rows[0];

            const validPassword = await verifyPassword(
                password,
                user.password_hash
            );

            if (!validPassword) {
                return send(res, 401, {
                    message: "Invalid email or password."
                });
            }

            return send(res, 200, {
                message: "Login successful!",
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    store: user.store_type
                }
            });
        }

        return send(res, 404, {
            message: "Authentication route not found."
        });

    } catch (error) {
        console.error("Authentication error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return send(res, 409, {
                message: "This account already exists."
            });
        }

        return send(res, 500, {
            message: "Server error. Please try again."
        });
    }
}

module.exports = handleAuth;
