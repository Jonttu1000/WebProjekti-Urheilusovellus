import "dotenv/config";
import express from "express";
import cors from "cors";
import adminDataRoutes from "./routes/adminDataRoutes.js";
import multer from "multer";
import productRoutes from "./routes/productRoutes.js";
import { uploadDir } from "./utils/imageStorage.js";
import authRoutes from "./routes/authRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import adminOrderRoutes from "./routes/adminOrderRoutes.js";

const app = express();

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/admin/data", adminDataRoutes);

app.use("/api/admin/products", productRoutes);
app.use("/uploads", express.static(uploadDir));

app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);

app.use("/api/admin/orders", adminOrderRoutes);

// Palvelimen terveystarkistus
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Urheilukaupan API toimii!",
  });
});

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(
      error.code === "LIMIT_FILE_SIZE" ? 413 : 400
    ).json({
      error: error.message,
    });
  }

  console.error(error);

  res.status(500).json({
    error: "Internal server error",
  });
});

export default app;
