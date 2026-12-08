
const { db } = require("../config/db");
const crypto = require("crypto");
const { promisify } = require("util");

const scrypt = promisify(crypto.scrypt);

function sendJSON(res, status, data) {
    res.writeHead(status, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store"
    });
    res.end(JSON.stringify(data));
}

async function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    const key = await scrypt(password, salt, 64);

    return salt + ":" + key.toString("hex");
}

async function verifyPassword(password, storedHash) {
    const [salt, originalKey] = storedHash.split(":");

    if (!salt || !originalKey) return false;

    const key = await scrypt(password, salt, 64);
    const original = Buffer.from(originalKey, "hex");

    return original.length === key.length &&
        crypto.timingSafeEqual(original, key);
}

async function createAdmin(req, res, data) {
    try {
        const { username, password } = data;

        if (
            typeof username !== "string" ||
            typeof password !== "string" ||
            username.length < 3 ||
            password.length < 12
        ) {
            return sendJSON(res, 400, {
                success: false,
                message: "Use a username of at least 3 characters and a password of at least 12 characters."
            });
        }

        const [existing] = await db.execute(
            "SELECT id FROM admins WHERE username = ?",
            [username]
        );

        if (existing.length > 0) {
            return sendJSON(res, 409, {
                success: false,
                message: "Admin already exists."
            });
        }

        const passwordHash = await hashPassword(password);

        await db.execute(
            "INSERT INTO admins (username, password_hash) VALUES (?, ?)",
            [username, passwordHash]
        );

        return sendJSON(res, 201, {
            success: true,
            message: "Admin account created."
        });

    } catch (error) {
        console.log(error.message);

        return sendJSON(res, 500, {
            success: false,
            message: "Unable to create admin."
        });
    }
}

async function loginAdmin(req, res, data, sessions) {
    try {
        const { username, password } = data;

        if (
            typeof username !== "string" ||
            typeof password !== "string"
        ) {
            return sendJSON(res, 400, {
                success: false,
                message: "Enter your username and password."
            });
        }

        const [admins] = await db.execute(
            "SELECT id, username, password_hash FROM admins WHERE username = ?",
            [username]
        );

        if (
            admins.length !== 1 ||
            !(await verifyPassword(password, admins[0].password_hash))
        ) {
            return sendJSON(res, 401, {
                success: false,
                message: "Invalid login details."
            });
        }

        const sessionId = crypto.randomBytes(32).toString("hex");

        sessions.set(sessionId, {
            adminId: admins[0].id,
            expiresAt: Date.now() + 30 * 60 * 1000
        });

        res.writeHead(200, {
            "Content-Type": "application/json",
            "Cache-Control": "no-store",
            "Set-Cookie":
                `admin_session=${sessionId}; HttpOnly; SameSite=Strict; Path=/; Max-Age=1800`
        });

        res.end(JSON.stringify({
            success: true,
            message: "Admin login successful."
        }));

    } catch (error) {
        console.log(error.message);

        return sendJSON(res, 500, {
            success: false,
            message: "Login failed."
        });
    }
}

function logoutAdmin(req, res, sessions) {
    const cookieHeader = req.headers.cookie || "";
    const match = cookieHeader.match(/(?:^|;\s*)admin_session=([a-f0-9]+)/);

    if (match) sessions.delete(match[1]);

    res.writeHead(200, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "Set-Cookie":
            "admin_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0"
    });

    res.end(JSON.stringify({ success: true }));
}

function getAdminSession(req, sessions) {
    const cookieHeader = req.headers.cookie || "";
    const match = cookieHeader.match(/(?:^|;\s*)admin_session=([a-f0-9]+)/);

    if (!match) return null;

    const session = sessions.get(match[1]);

    if (!session || session.expiresAt < Date.now()) {
        sessions.delete(match[1]);
        return null;
    }

    return session;
}

module.exports = {
    createAdmin,
    loginAdmin,
    logoutAdmin,
    getAdminSession
};
