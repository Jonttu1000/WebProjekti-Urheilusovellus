# Authentication API

Base URL: `http://localhost:3000/api/auth`

## POST /register

Luo uuden käyttäjän. Rooliksi asetetaan automaattisesti `CUSTOMER`.

**Request**

```http
POST /api/auth/register
Content-Type: application/json
```

```json
{
  "firstName": "Testi",
  "lastName": "Kayttaja",
  "email": "test@example.com",
  "password": "TestSalasana123!",
  "phone": "0401234567"
}
```

`phone` on valinnainen.

**Response – 201 Created**

```json
{
  "user": {
    "id": 1,
    "firstName": "Testi",
    "lastName": "Kayttaja",
    "phone": "0401234567",
    "email": "test@example.com",
    "role": "CUSTOMER"
  },
  "message": "User registered successfully"
}
```

**Errors**

- `400` – Invalid input / Email already registered
- `500` – Internal server error

## POST /login

Kirjaa käyttäjän sisään ja palauttaa 24 tuntia voimassa olevan JWT-tokenin.

**Request**

```http
POST /api/auth/login
Content-Type: application/json
```

```json
{
  "email": "test@example.com",
  "password": "TestSalasana123!"
}
```

**Response – 200 OK**

```json
{
  "user": {
    "id": 1,
    "firstName": "Testi",
    "lastName": "Kayttaja",
    "email": "test@example.com",
    "role": "CUSTOMER"
  },
  "token": "<JWT_TOKEN>"
}
```

**Errors**

- `400` – Invalid input
- `401` – Invalid email or password
- `500` – Internal server error

## GET /me

Palauttaa kirjautuneen käyttäjän tiedot JWT-tokenin perusteella.

**Request**

```http
GET /api/auth/me
Authorization: Bearer <JWT_TOKEN>
```

**Response – 200 OK**

```json
{
  "id": 1,
  "firstName": "Testi",
  "lastName": "Kayttaja",
  "email": "test@example.com",
  "role": "CUSTOMER"
}
```

**Errors**

- `401` – Token not provided
- `403` – Invalid or expired token

## Testing

VS Code REST Client -esimerkkipyynnöt:

- `server/tests/authRegister.http` – Rekisteröinti ja kirjautuminen
- `server/tests/authLogin.http` – Kirjautuminen ja JWT-tarkistus

## Implementation

- `server/src/routes/authRoutes.js` – API-reitit
- `server/src/controllers/authController.js` – Rekisteröinti ja kirjautuminen
- `server/src/models/authModel.js` – Tietokantakyselyt
- `server/src/middlewares/authentication.js` – JWT-tarkistus
- `server/src/middlewares/validateLogin.js` – Kirjautumisen validointi
- `server/src/middlewares/validateRegister.js` – Rekisteröinnin validointi

**Environment:** `JWT_SECRET` määritellään `server/.env`-tiedostossa.