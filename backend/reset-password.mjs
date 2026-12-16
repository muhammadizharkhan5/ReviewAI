import bcrypt from "bcrypt";
import { query, pool } from "./src/db/pool.js";

try {
    const hash = await bcrypt.hash(process.env.REVIEWAI_PASSWORD, 12);

    const result = await query(
        "UPDATE users SET password_hash = $1 WHERE email = $2 RETURNING email",
        [hash, process.env.REVIEWAI_EMAIL]
    );

    console.log(
        result.rowCount === 1
            ? "Password successfully updated."
            : "No matching account found."
    );
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
} finally {
    await pool.end();
}
