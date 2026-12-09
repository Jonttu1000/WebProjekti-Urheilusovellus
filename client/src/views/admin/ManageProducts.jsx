import { useState } from "react";
import AddProductModal from "../../components/admin/AddProductModal.jsx";
import { useEffect } from "react";
import {
  createProduct,
  getProducts,
  updateProductPrice,
  updateProductActiveStatus,
  deleteProduct,
} from "../../services/productApi.js";
import ProductRow from "../../components/admin/ProductRow.jsx";

const ManageProducts = () => {
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Haetaan tuotteet, kun komponentti renderöidään ensimmäisen kerran
  useEffect(() => {
    let cancelled = false;

    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        if (!cancelled) {
          setProducts(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleAddProduct = async (productData) => {
    const createdProduct = await createProduct(productData);

    setMessage(`Product "${createdProduct.name}" created successfully!`);
    setIsModalOpen(false);

    try {
      const updatedProducts = await getProducts();
      setProducts(updatedProducts);
      setError("");
    } catch (err) {
      setError(`Product saved, but list refresh failed: ${err.message}`);
    }
  };

  const handleEditPrice = async (product) => {
    const newPrice = window.prompt(
      "Enter new price (€):",
      (Number(product.priceCents) / 100).toFixed(2),
    );

    if (newPrice === null) {
      return;
    }

    const normalizedPrice = newPrice.trim().replace(",", ".");

    if (!/^\d{1,6}(\.\d{1,2})?$/.test(normalizedPrice)) {
      setError("Invalid price");
      return;
    }

    const priceCents = Math.round(Number(normalizedPrice) * 100);

    try {
      setError("");
      setMessage("");

      await updateProductPrice(product.variantId, priceCents);

      const updatedProducts = await getProducts();
      setProducts(updatedProducts);

      setMessage("Price updated successfully");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleActiveChange = async (variantId, isActive) => {
    try {
      setError("");
      setMessage("");

      await updateProductActiveStatus(variantId, isActive);

      const updatedProducts = await getProducts();
      setProducts(updatedProducts);

      setMessage("Product variant active status updated successfully");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Delete "${product.name}" and all its variants?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const result = await deleteProduct(product.id);

      const updatedProducts = await getProducts();
      setProducts(updatedProducts);
      setPage(1);

      setMessage(result.message);
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredProducts = products.filter((product) => {
    const term = search.toLowerCase();

    return (
      product.name.toLowerCase().includes(term) ||
      product.sku.toLowerCase().includes(term)
    );
  });

  const pageSize = 10;

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));

  const maxButtons = 3;

  const startPage = Math.max(
    1,
    Math.min(page - 1, totalPages - maxButtons + 1),
  );
  const visiblePageCount = Math.min(maxButtons, totalPages);

  const visibleProducts = filteredProducts.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>Manage Products</h1>
          <p>Manage products in the catalog.</p>
        </div>

        <button
          type="button"
          className="admin-button admin-button--primary"
          onClick={() => setIsModalOpen(true)}
        >
          Add Product
        </button>
      </header>

      {message && (
        <p className="admin-page__status" role="status">
          {message}
        </p>
      )}

      {error && <p role="alert">{error}</p>}

      <section className="admin-data-list admin-content-card">
        <header className="admin-list-header">
          <h2>All Products</h2>
        </header>

        <div className="admin-search">
          <input
            className="admin-search__input"
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>

        {loading ? (
          <p>Loading products...</p>
        ) : (
          <>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Price</th>
                    <th>Active</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleProducts.map((product) => (
                    <ProductRow
                      key={product.variantId}
                      product={product}
                      onDelete={handleDeleteProduct}
                      onEdit={handleEditPrice}
                      onActiveChange={handleActiveChange}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {filteredProducts.length === 0 && (
              <p className="admin-empty">No products found.</p>
            )}

            <nav className="admin-pagination" aria-label="Product pagination">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </button>

              {Array.from(
                { length: visiblePageCount },
                (_, i) => startPage + i,
                      ).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  className={pageNum === page ? "page" : undefined}
                  onClick={() => setPage(pageNum)}
                >
                  {pageNum}
                        </button>
                      ))}

              <button
                type="button"
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </nav>
          </>
        )}
      </section>

      <AddProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddProduct}
      />
    </section>
  );
};

export default ManageProducts;
