const BASE_URL = "/api/admin/products";

const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
};

export const createProduct = async (product) => {
    const formData = new FormData();

    formData.append("name", product.name);
    if (product.description !== undefined && product.description !== null) {
        formData.append("description", product.description);
    }
    if (product.brandId !== undefined && product.brandId !== null && product.brandId !== "") {
        formData.append("brandId", product.brandId);
    }
    formData.append("categoryId", product.categoryId);
    formData.append("sku", product.sku);
    formData.append("price", product.price);
    formData.append("isActive", String(product.isActive));

    if (product.image) {
        formData.append("image", product.image);
    }

    const response = await fetch(`${BASE_URL}`, {
        method: "POST",
        headers: {
            ...getAuthHeaders(),
        },
        body: formData,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || "Failed to create product");
    }

    return data;
};

export const getProducts = async () => {
    const response = await fetch(`${BASE_URL}`, {
        headers: {
            ...getAuthHeaders(),
        },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || "Failed to fetch products");
    }

    return data;
};

export const updateProductPrice = async (variantId, priceCents) => {
    const response = await fetch(
        `${BASE_URL}/variants/${variantId}/price`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                ...getAdminAuthHeaders(),
            },
            body: JSON.stringify({ priceCents }),
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Failed to update price");
    }

    return data;
};

export const updateProductActiveStatus = async (variantId, isActive) => {
    const response = await fetch(`${BASE_URL}/variants/${variantId}/active`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            ...getAdminAuthHeaders(),
        },
        body: JSON.stringify({ isActive }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Failed to update product variant active status");
    }

    return data;
};

export const deleteProduct = async (productId) => {
    const response = await fetch(`${BASE_URL}/${productId}`, {
        method: "DELETE",
        headers: getAdminAuthHeaders(),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Failed to delete product");
    }

    return data;
};
