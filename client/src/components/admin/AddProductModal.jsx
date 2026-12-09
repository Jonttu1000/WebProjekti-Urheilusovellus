import { useState, useEffect, useRef } from "react";
import { getAdminData } from "../../services/adminDataApi.js";

const initialForm = {
  name: "",
  description: "",
  brandId: "",
  categoryId: "",
  sku: "",
  price: "",
  isActive: true,
};


const AddProductModal = ({ isOpen, onClose, onSubmit }) => {
  const dialogRef = useRef(null);

  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [optionsError, setOptionsError] = useState("");

  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(false);

  useEffect(() => {
    let cancelled = false;

    setLoadingOptions(true);
    
    Promise.all([
      getAdminData("brands"),
      getAdminData("categories")
    ]).then(([brandsData, categoriesData]) => {
      if (!cancelled) {
        setBrands(brandsData);
        setCategories(categoriesData.filter((category) => category.is_active));
        setOptionsError("");
      }
    }).catch((error) => {
      if (!cancelled) {
        setOptionsError(error.message);
      }
    }).finally(() => {
      if (!cancelled) {
        setLoadingOptions(false);
      }
    });

  }, [isOpen]);
  // Avataan tai suljetaan HTML-dialog tilan perusteella
  useEffect(() => {
    const dialog = dialogRef.current;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Käsitellään kaikkien tekstikenttien ja checkboxin muutokset
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (event) => {
    const selectedImage = event.target.files?.[0] ?? null;
    setImage(selectedImage);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const formElement = event.currentTarget;

    setSaving(true);
    setSaveError("");

    try {
      await onSubmit({ ...form, image });

      setForm(initialForm);
      setImage(null);
      formElement.reset();
    } catch (error) {
      setSaveError(error.message || "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog
      className="admin-modal"
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="add-product-title"
    >
      <header className="admin-modal__header">
        <h2 id="add-product-title">Add Product</h2>

        <button
          type="button"
          className="admin-modal__close"
          onClick={onClose}
          aria-label="Close dialog"
        >
          ×
        </button>
      </header>

      <form className="admin-form" onSubmit={handleSubmit}>
        {optionsError && <p role="alert">{optionsError}</p>}

        <div className="admin-form__group">
          <label htmlFor="product-name">Product Name</label>
          <input
            id="product-name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="admin-form__group">
          <label htmlFor="product-description">Description</label>
          <textarea
            id="product-description"
            name="description"
            value={form.description}
            onChange={handleChange}
            rows="4"
          />
        </div>

        <div className="admin-form__group">
          <label htmlFor="product-brand">Brand</label>
          <select
            id="product-brand"
            name="brandId"
            value={form.brandId}
            onChange={handleChange}
          >
            <option value="">Select brand</option>
            {brands.map((brand) => {
              return (<option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            )
            })}
          </select>
        </div>

        <div className="admin-form__group">
          <label htmlFor="product-category">Category</label>
          <select
            id="product-category"
            name="categoryId"
            value={form.categoryId}
            onChange={handleChange}
            required
          >
            <option value="">Select category</option>

            {categories.map((category) => {
              return (<option key={category.id} value={category.id}>
                {category.name}
              </option>
            )
            })}
          </select>
        </div>

        <div className="admin-form__group">
          <label htmlFor="product-sku">SKU</label>
          <input
            id="product-sku"
            name="sku"
            type="text"
            value={form.sku}
            onChange={handleChange}
            required
          />
        </div>

        <div className="admin-form__group">
          <label htmlFor="product-price">Price (€)</label>
          <input
            id="product-price"
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            required
          />
        </div>

        <div className="admin-form__group">
          <label htmlFor="product-image">Product Image</label>
          <input
            id="product-image"
            name="image"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleImageChange}
          />

          {image && <p>Selected: {image.name}</p>}
        </div>

        <div className="admin-form__group admin-form__checkbox">
          <label htmlFor="product-active">
            <input
              id="product-active"
              name="isActive"
              type="checkbox"
              checked={form.isActive}
              onChange={handleChange}
            />
            Active Product
          </label>
        </div>

        {saveError && <p role="alert">{saveError}</p>}

        <footer className="admin-modal__footer">
          <button
            type="button"
            className="admin-button admin-button--secondary"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="admin-button admin-button--primary"
            disabled={saving || loadingOptions || !brands.length || !categories.length}
          >
            {saving ? "Saving..." : "Save Product"}
          </button>
        </footer>
      </form>
    </dialog>
  );
};

export default AddProductModal;
