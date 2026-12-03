import pool from "../config/database.js";

// Haetaan käyttäjä sähköpostiosoitteen perusteella
export const findUserByEmail = async (email) => {
  const [rows] = await pool.execute(
    `SELECT
      users.id,
      users.first_name AS firstName,
      users.last_name AS lastName,
      users.phone,
      users.role,
      user_credentials.email,
      user_credentials.password_hash AS passwordHash
    FROM users
    INNER JOIN user_credentials
      ON users.id = user_credentials.user_id
    WHERE user_credentials.email = ?
      AND users.is_active = 1
    LIMIT 1`,
    [email],
  );

  return rows[0] ?? null;
};
