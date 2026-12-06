const BASE_URL = "/api/admin/products";

export const createProduct = async (product) => {
  const formData = new FormData();

  formData.append("name", product.name);
  formData.append("description", product.description);
  formData.append("brandId", product.brandId);
  formData.append("categoryId", product.categoryId);
  formData.append("sku", product.sku);
  formData.append("price", product.price);
  formData.append("isActive", String(product.isActive));

  if (product.image) {
    formData.append("image", product.image);
  }

    const response = await fetch(`${BASE_URL}`, {
        method: "POST",
        body: formData,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || "Failed to create product");
    }

    return data;
};

export const getProducts = async () => {
    const response = await fetch(`${BASE_URL}`);

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Failed to fetch products");
    }

    return data;
};

