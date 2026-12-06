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

export const createUser = async (userData) => {
    const { firstName, lastName, phone, email, passwordHash } = userData;

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Luodaan käyttäjä (Automaattisesti customer-rooli)
        const [result] = await connection.execute(`
            INSERT INTO users (first_name, last_name, phone, role)
            VALUES (?, ?, ?, 'CUSTOMER')`,
            [firstName, lastName, phone]
        );

        const userId = result.insertId;

        //Tallennetaan kirjautumistiedot

        await connection.execute(`
            INSERT INTO user_credentials (user_id, email, password_hash)
            VALUES (?, ?, ?)`,
            [userId, email, passwordHash]
        );

        await connection.commit();

        return {
            id: userId,
            firstName,
            lastName,
            phone,
            email,
            role: 'CUSTOMER'
        };

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

