import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

import { findUserByEmail, createUser } from "../models/authModel.js";

// POST /api/auth/login
export const postLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Haetaan käyttäjä sähköpostin perusteella
    const user = await findUserByEmail(email.trim().toLowerCase());

    if (!user) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    // Verrataan annettua salasanaa tietokannan hash-arvoon
    const passwordMatch = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatch) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    // Käyttäjän tiedot ilman salasanaa
    const userWithoutPassword = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    };

    // Luodaan JWT-token
    const token = jwt.sign(userWithoutPassword, process.env.JWT_SECRET, {
      expiresIn: "24h",
    });

    res.json({
      user: userWithoutPassword,
      token,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
export const getMe = (req, res) => {
    const { id, firstName, lastName, email, role } = res.locals.user;

    res.json({
        id,
        firstName,
        lastName,
        email,
        role
    });
};

// POST /api/auth/register
export const postRegister = async (req, res, next) => {
    try {
        const { firstName, lastName, phone, email, password } = req.body;

        // salasanan hash-arvon luominen
        const passwordHash = await bcrypt.hash(password, 10);

        const newUser = await createUser({
            firstName,
            lastName,
            phone: phone || null,
            email: email.trim().toLowerCase(),
            passwordHash,
        });

        res.status(201).json({
            user: newUser,
            message: "User registered successfully",
        });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(400).json({ error: "Email must be unique." });
        }
        
        next(error);
    }
};