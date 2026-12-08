
const { db } = require("./config/db");
const crypto = require("crypto");
const { promisify } = require("util");
const readline = require("readline");

const scrypt = promisify(crypto.scrypt);

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function ask(question) {
    return new Promise(resolve => {
        rl.question(question, resolve);
    });
}

async function main() {
    try {
        const oldUsername = (await ask("Enter current admin username: ")).trim();
        const newUsername = (await ask("Enter new admin username: ")).trim();
        const newPassword = await ask("Enter new admin password: ");

        if (oldUsername.length < 3 ||
            newUsername.length < 3 ||
            newPassword.length < 12) {
            throw new Error(
                "Usernames need at least 3 characters and password needs at least 12."
            );
        }

        const salt = crypto.randomBytes(16).toString("hex");
        const key = await scrypt(newPassword, salt, 64);
        const passwordHash = salt + ":" + key.toString("hex");

        const [result] = await db.execute(
            "UPDATE admins SET username = ?, password_hash = ? WHERE username = ?",
            [newUsername, passwordHash, oldUsername]
        );

        if (result.affectedRows === 0) {
            console.log("Current admin username not found.");
        } else {
            console.log("Admin username and password updated successfully!");
        }

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        rl.close();
        await db.end();
    }
}

main();
