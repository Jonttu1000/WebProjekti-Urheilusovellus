SELECT
    users.id,
    users.first_name,
    users.last_name,
    users.role,
    user_credentials.email,
    user_credentials.password_hash
FROM users
INNER JOIN user_credentials
    ON users.id = user_credentials.user_id
ORDER BY users.id DESC;