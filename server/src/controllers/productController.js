import {
  createProduct,
  getAllProducts,
  updateProductPrice,
  updateProductVariantActiveStatus,
  deleteProduct,
} from "../models/productModel.js";

import { saveProductImage, deleteProductImage } from "../utils/imageStorage.js";
import { getCategoryVariantOptions } from "../models/categoryVariantModel.js";

export const postProduct = async (req, res, next) => {
  let savedImage = null;

  try {
    const { name, description, brandId, categoryId, isActive, sku, price } =
      req.body;

    const [euros, decimals = ""] = price.split(".");

    const priceCents = Number(euros) * 100 + Number(decimals.padEnd(2, "0"));

    const variantOptions = await getCategoryVariantOptions(Number(categoryId));

    if (req.file) {
      savedImage = await saveProductImage(req.file);
    }

    const product = {
      name,
      description: description?.trim() || null,
      brandId: brandId ? Number(brandId) : null,
      categoryId: Number(categoryId),
      sku,
      priceCents,
      isActive: isActive === true || isActive === "true",
      imageUrl: savedImage?.imageUrl ?? null,
      variantConfig: variantOptions,
    };

    const createdProduct = await createProduct(product);

    res.status(201).json(createdProduct);
  } catch (error) {
    if (savedImage) {
      try {
        await deleteProductImage(savedImage.absolutePath);
      } catch (cleanupError) {
        console.error(
          "Error cleaning up image after failed product creation:",
          cleanupError,
        );
      }
    }

    if (error.status === 400) {
      return res.status(400).json({ error: error.message });
    }

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ error: "SKU must be unique." });
    }

    next(error);
  }
};

export const getProducts = async (req, res, next) => {
  try {
    const products = await getAllProducts();

    res.json(products);
  } catch (error) {
    next(error);
  }
};

export const patchProductPrice = async (req, res, next) => {
  try {
    const { variantId } = req.params;
    const { priceCents } = req.body;

    const updated = await updateProductPrice(variantId, priceCents);

    if (!updated) {
      return res.status(404).json({
        error: "Product variant not found",
      });
    }

    res.json({
      message: "Price updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const patchProductActiveStatus = async (req, res, next) => {
  try {
    const { variantId } = req.params;
    const { isActive } = req.body;

    const updated = await updateProductVariantActiveStatus(variantId, isActive);

    if (!updated) {
      return res.status(404).json({
        error: "Product variant not found",
      });
    }

    res.json({
      message: "Product variant active status updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const removeProduct = async (req, res, next) => {
    try {
        const { id } = req.params;

        const result = await deleteProduct(id);

        if (!result) {
            return res.status(404).json({
                error: "Product not found"
            });
        }

        res.json({
            message: result === "deleted"
                ? "Product deleted successfully"
                : "Product is referenced and was deactivated",
            action: result
        });

    } catch (error) {
        next(error);
    }
};